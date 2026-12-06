// Constraints · Two — The Pythagorean Theorem.
//
// One right triangle (right angle at C) with a knob on each acute vertex and
// a square built outward on every side, each labeled with its live area, and
// beside it (below it on a canvas taller than wide) the proof, finished:
// two boxes of side a + b, each holding the same four copies of the
// triangle. Packed one way they leave the two squares a² and b² uncovered;
// packed the other, the one tilted square c². Same box, same four
// triangles, so the leftovers are equal. The key number beside the figure
// keeps a² + b² = c² running with the real numbers, and the formula band
// below gives the legs and the hypotenuse.
//
// Self-contained on purpose, matching inequality.ts / congruence.ts / etc. —
// only the webcam device, the page's formula band and key number, the
// small-screen helpers and this file's own little vector helpers are
// involved.

import { formulaBand, keyNumber } from "./chrome.ts";
import { type Box, fillFitted, grabRadius, nearest, shareBox } from "./fit.ts";
import { capturePointer, releasePointer } from "./pointer.ts";
import { pythagorasKey, pythagorasReadouts } from "./readouts.ts";
import { startWebcam } from "./webcam.ts";

interface Vec {
  x: number;
  y: number;
}

const ACCENT = "#ffd43b"; // hypotenuse & its square
const A_COLOR = "#4dabf7"; // leg a and its square
const B_COLOR = "#38d9a9"; // leg b and its square
const EDGE = "#eef4fb";
const TEXT_DIM = "rgba(233,240,247,0.55)";

const TWO_PI = Math.PI * 2;
const TOP_MARGIN = 64;
const GRAB_RADIUS = 26;
const LEG_MIN = 1.2;
const LEG_MAX = 3.0;
const TRIANGLE_SHARE = 0.48; // of the canvas's longer side; the proof has the rest
// The proof's labels round its boxes, in screen px: "a" and "b" over them,
// and the caption under them.
const OVER_BOX = 18;
const CAPTION_GAP = 30;
const UNDER_BOXES = CAPTION_GAP + 28; // a caption wrapped onto two lines
const BOX_GAP = 0.9; // units between the two boxes, for the "=" between them
const SQUARE_LABEL_ROOM = 70; // a square drawn smaller than this, in px, shrinks its labels

// --- state -----------------------------------------------------------------

let legA = 1.5; // a = BC, the vertical leg
let legB = 2.0; // b = AC, the horizontal leg
let drag: "A" | "B" | null = null;

const video = document.getElementById("cam") as HTMLVideoElement;
const canvas = document.getElementById("stage") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;

let W = 0;
let H = 0;
const showFormulas = formulaBand();
const showKey = keyNumber();

// --- small helpers ---------------------------------------------------------

const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);

function rgba(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// --- layout ----------------------------------------------------------------
//
// Scales are pinned to the LARGEST the figures can grow (legs up to LEG_MAX),
// so dragging a knob never rescales the world under the pointer.
//
// The canvas splits along its longer side: the triangle on the left and the
// proof on the right when it is wider than tall, the triangle above and the
// proof below when it is taller than wide.

let unitL = 1; // px per unit, left figure
let originC: Vec = { x: 0, y: 0 }; // screen position of vertex C
let unitR = 1; // px per unit, the proof's boxes
let proofCenters: [Vec, Vec] = [{ x: 0, y: 0 }, { x: 0, y: 0 }]; // screen centres of the two boxes
let proofBand: Box = { x: 0, y: 0, w: 0, h: 0 };

/** Fit the triangle and its squares in `band`. Extents in units:
 *  x ∈ [−a, a+b] (left square … hyp square), y ∈ [−(a+b), b] — with both
 *  legs at LEG_MAX that's 3·max wide and tall. */
function placeTriangle(band: Box): void {
  unitL = Math.min(band.w / (3 * LEG_MAX + 0.9), band.h / (3 * LEG_MAX + 1.1));
  originC = {
    x: band.x + band.w / 2 - ((LEG_MAX + 2 * LEG_MAX) / 2 - LEG_MAX) * unitL,
    y: band.y + band.h / 2 + ((2 * LEG_MAX + LEG_MAX) / 2 - LEG_MAX) * unitL,
  };
}

/** The two proof boxes (side up to 2·LEG_MAX each) side by side in `band`,
 *  with the caption below, all kept inside it. */
function placeProof(band: Box): void {
  const across = 4 * LEG_MAX + BOX_GAP;
  unitR = Math.min(
    (band.w * 0.92) / across,
    (band.h * 0.74) / (2 * LEG_MAX),
    (band.h - OVER_BOX - UNDER_BOXES) / (2 * LEG_MAX),
  );
  const half = LEG_MAX * unitR;
  const cy = clamp(band.y + band.h * 0.44, band.y + OVER_BOX + half, band.y + band.h - UNDER_BOXES - half);
  const apart = (2 * LEG_MAX + BOX_GAP) * unitR;
  const cx = band.x + band.w / 2;
  proofCenters = [
    { x: cx - apart / 2, y: cy },
    { x: cx + apart / 2, y: cy },
  ];
  proofBand = band;
}

function layout(): void {
  const dpr = window.devicePixelRatio || 1;
  W = canvas.clientWidth;
  H = canvas.clientHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const area: Box = { x: 0, y: TOP_MARGIN, w: W, h: H - TOP_MARGIN };
  const [ownBand, proof] = shareBox(area, TRIANGLE_SHARE);
  placeTriangle(ownBand);
  placeProof(proof);
}

// --- the main triangle (unit coords, C at the origin, y down) --------------

const vertexA = (): Vec => ({ x: legB, y: 0 });
const vertexB = (): Vec => ({ x: 0, y: -legA });

const toScreenL = (p: Vec): Vec => ({
  x: originC.x + p.x * unitL,
  y: originC.y + p.y * unitL,
});

/** Square built on segment p→q, extruded along the outward normal n. */
function squareOn(p: Vec, q: Vec, n: Vec, side: number): Vec[] {
  return [p, q, { x: q.x + n.x * side, y: q.y + n.y * side }, { x: p.x + n.x * side, y: p.y + n.y * side }];
}

// --- the proof (unit coords, each box's top-left origin, y down) ----------
//
// The same four triangles, packed two ways in a box of side a + b. Hugging
// the corners, they leave the tilted c² square; slid by pure translations,
// they pair into two a×b rectangles and leave the squares a² and b².

type Tri = [Vec, Vec, Vec];

/** The four triangles hugging the corners, leaving the tilted square c². */
function cornerPacking(): Tri[] {
  const a = legA;
  const b = legB;
  const s = a + b;
  return [
    [{ x: 0, y: 0 }, { x: a, y: 0 }, { x: 0, y: b }],
    [{ x: s, y: 0 }, { x: s, y: a }, { x: a, y: 0 }],
    [{ x: s, y: s }, { x: b, y: s }, { x: s, y: a }],
    [{ x: 0, y: s }, { x: 0, y: b }, { x: b, y: s }],
  ];
}

/** The same four, each slid by a fixed offset into two a×b rectangles, leaving a² and b². */
function pairedPacking(): Tri[] {
  const a = legA;
  const b = legB;
  const slides: Vec[] = [
    { x: 0, y: a },
    { x: 0, y: 0 },
    { x: -b, y: 0 },
    { x: a, y: -b },
  ];
  return cornerPacking().map((tri, i) => tri.map((p) => ({ x: p.x + slides[i].x, y: p.y + slides[i].y })) as Tri);
}

/** A point of box `which` (0: a² + b², 1: c²) on screen. */
function toScreenR(which: 0 | 1, p: Vec): Vec {
  const s = legA + legB;
  const c = proofCenters[which];
  return { x: c.x + (p.x - s / 2) * unitR, y: c.y + (p.y - s / 2) * unitR };
}

// --- interaction -----------------------------------------------------------

function pointer(e: PointerEvent): Vec {
  const r = canvas.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

canvas.addEventListener("pointerdown", (e) => {
  const p = pointer(e);
  const candidates: { name: "A" | "B"; at: Vec }[] = [
    { name: "A", at: toScreenL(vertexA()) },
    { name: "B", at: toScreenL(vertexB()) },
  ];
  const hit = nearest(
    p,
    candidates.map((c) => c.at),
    grabRadius(e.pointerType, GRAB_RADIUS),
  );
  if (hit < 0) return;
  drag = candidates[hit].name;
  canvas.classList.add("grabbing");
  capturePointer(canvas, e);
  drive(p);
});

canvas.addEventListener("pointermove", (e) => {
  if (drag) drive(pointer(e));
});

function endDrag(e: PointerEvent): void {
  if (!drag) return;
  drag = null;
  canvas.classList.remove("grabbing");
  releasePointer(canvas, e);
}
canvas.addEventListener("pointerup", endDrag);
canvas.addEventListener("pointercancel", endDrag);

function drive(p: Vec): void {
  if (drag === "A") {
    legB = clamp((p.x - originC.x) / unitL, LEG_MIN, LEG_MAX);
  } else if (drag === "B") {
    legA = clamp((originC.y - p.y) / unitL, LEG_MIN, LEG_MAX);
  }
}

// --- rendering: the main triangle ------------------------------------------

function renderTriangle(): void {
  const A = vertexA();
  const B = vertexB();
  const C = { x: 0, y: 0 };
  const c = Math.hypot(legA, legB);

  // Outward normals: below the base, left of the vertical leg, and away
  // from C for the hypotenuse.
  const squares: { pts: Vec[]; color: string; label: string; side: number }[] = [
    { pts: squareOn(C, A, { x: 0, y: 1 }, legB), color: B_COLOR, label: "b²", side: legB },
    { pts: squareOn(B, C, { x: -1, y: 0 }, legA), color: A_COLOR, label: "a²", side: legA },
    { pts: squareOn(A, B, { x: legA / c, y: -legB / c }, c), color: ACCENT, label: "c²", side: c },
  ];

  for (const sq of squares) {
    const s = sq.pts.map(toScreenL);
    ctx.beginPath();
    ctx.moveTo(s[0].x, s[0].y);
    for (let i = 1; i < 4; i++) ctx.lineTo(s[i].x, s[i].y);
    ctx.closePath();
    ctx.fillStyle = rgba(sq.color, 0.14);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = rgba(sq.color, 0.85);
    ctx.stroke();

    const gx = (s[0].x + s[1].x + s[2].x + s[3].x) / 4;
    const gy = (s[0].y + s[1].y + s[2].y + s[3].y) / 4;
    // The labels shrink with a square drawn small, to stay inside it.
    const k = clamp((sq.side * unitL) / SQUARE_LABEL_ROOM, 0.6, 1);
    ctx.font = `700 ${Math.round(17 * k)}px ui-sans-serif, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = sq.color;
    ctx.fillText(sq.label, gx, gy - 11 * k);
    ctx.font = `600 ${Math.round(13 * k)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.fillStyle = rgba(sq.color, 0.9);
    ctx.fillText(`= ${(sq.side * sq.side).toFixed(2)}`, gx, gy + 10 * k);
  }

  // The triangle body on top of the squares.
  const sA = toScreenL(A);
  const sB = toScreenL(B);
  const sC = toScreenL(C);
  ctx.beginPath();
  ctx.moveTo(sA.x, sA.y);
  ctx.lineTo(sB.x, sB.y);
  ctx.lineTo(sC.x, sC.y);
  ctx.closePath();
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fill();
  ctx.lineJoin = "round";
  ctx.lineWidth = 4;
  ctx.strokeStyle = EDGE;
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 12;
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Right-angle marker at C.
  const m = 14;
  ctx.beginPath();
  ctx.moveTo(sC.x + m, sC.y);
  ctx.lineTo(sC.x + m, sC.y - m);
  ctx.lineTo(sC.x, sC.y - m);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = ACCENT;
  ctx.stroke();

  // Side labels ride their sides, tucked toward the triangle's interior.
  ctx.font = "600 14px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = B_COLOR;
  ctx.fillText(`b = ${legB.toFixed(2)}`, (sC.x + sA.x) / 2, sC.y - 14);
  ctx.save();
  ctx.translate(sC.x + 14, (sC.y + sB.y) / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = A_COLOR;
  ctx.fillText(`a = ${legA.toFixed(2)}`, 0, 0);
  ctx.restore();
  const hx = (sA.x + sB.x) / 2;
  const hy = (sA.y + sB.y) / 2;
  const cLen = Math.hypot(legA, legB);
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(Math.atan2(sB.y - sA.y, sB.x - sA.x) + Math.PI);
  ctx.fillStyle = ACCENT;
  ctx.fillText(`c = ${cLen.toFixed(2)}`, 0, 14);
  ctx.restore();

  // Vertex labels.
  ctx.font = "700 13px ui-sans-serif, system-ui, sans-serif";
  ctx.fillStyle = "rgba(233,240,247,0.6)";
  ctx.fillText("A", sA.x + 16, sA.y + 14);
  ctx.fillText("B", sB.x - 12, sB.y - 12);
  ctx.fillText("C", sC.x - 12, sC.y + 14);

  drawKnob(sA, drag === "A");
  drawKnob(sB, drag === "B");
}

// --- rendering: the proof --------------------------------------------------

function renderProof(): void {
  const a = legA;
  const b = legB;
  const s = a + b;

  drawBox(0);
  tintQuad(0, [{ x: 0, y: 0 }, { x: a, y: 0 }, { x: a, y: a }, { x: 0, y: a }], A_COLOR);
  tintQuad(0, [{ x: a, y: a }, { x: s, y: a }, { x: s, y: s }, { x: a, y: s }], B_COLOR);
  drawTriangles(0, pairedPacking());
  labelAt(0, { x: a / 2, y: a / 2 }, "a²", A_COLOR);
  labelAt(0, { x: (a + s) / 2, y: (a + s) / 2 }, "b²", B_COLOR);

  drawBox(1);
  tintQuad(1, [{ x: a, y: 0 }, { x: s, y: a }, { x: b, y: s }, { x: 0, y: b }], ACCENT);
  drawTriangles(1, cornerPacking());
  labelAt(1, { x: s / 2, y: s / 2 }, "c²", ACCENT);
  // One side of the tilted square is a hypotenuse — say so.
  const m1 = toScreenR(1, { x: a / 2, y: b / 2 });
  ctx.save();
  ctx.translate(m1.x - 10, m1.y - 10);
  ctx.rotate(Math.atan2(-b, a));
  ctx.font = "600 13px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.textAlign = "center";
  ctx.fillStyle = ACCENT;
  ctx.fillText("c", 0, -4);
  ctx.restore();

  // "=" between the two boxes.
  ctx.font = "700 22px ui-sans-serif, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = TEXT_DIM;
  ctx.fillText("=", (proofCenters[0].x + proofCenters[1].x) / 2, proofCenters[0].y);

  // Caption under both boxes.
  const bottom = proofCenters[0].y + LEG_MAX * unitR;
  ctx.fillStyle = ACCENT;
  fillFitted(ctx, "the same four triangles in the same box: a² + b² = c²", proofBand.x + proofBand.w / 2, bottom + CAPTION_GAP, proofBand.w - 16, {
    font: (px) => `500 ${px}px ui-sans-serif, system-ui, sans-serif`,
    size: 13,
    min: 11,
  });
}

/** Box `which`, with the a | b split ticked along its top edge. */
function drawBox(which: 0 | 1): void {
  const s = legA + legB;
  const tl = toScreenR(which, { x: 0, y: 0 });
  const br = toScreenR(which, { x: s, y: s });
  ctx.beginPath();
  ctx.rect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
  ctx.fillStyle = "rgba(6,10,16,0.35)";
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "rgba(233,240,247,0.7)";
  ctx.stroke();

  const split = toScreenR(which, { x: legA, y: 0 });
  ctx.beginPath();
  ctx.moveTo(split.x, split.y - 6);
  ctx.lineTo(split.x, split.y + 6);
  ctx.lineWidth = 2;
  ctx.strokeStyle = TEXT_DIM;
  ctx.stroke();
  ctx.font = "600 13px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = A_COLOR;
  ctx.fillText("a", (tl.x + split.x) / 2, tl.y - 8);
  ctx.fillStyle = B_COLOR;
  ctx.fillText("b", (split.x + br.x) / 2, tl.y - 8);
}

function drawTriangles(which: 0 | 1, tris: Tri[]): void {
  for (const tri of tris) {
    const pts = tri.map((p) => toScreenR(which, p));
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    ctx.lineTo(pts[1].x, pts[1].y);
    ctx.lineTo(pts[2].x, pts[2].y);
    ctx.closePath();
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fill();
    ctx.lineJoin = "round";
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = EDGE;
    ctx.stroke();
  }
}

function tintQuad(which: 0 | 1, pts: Vec[], color: string): void {
  const s = pts.map((p) => toScreenR(which, p));
  ctx.beginPath();
  ctx.moveTo(s[0].x, s[0].y);
  for (let i = 1; i < s.length; i++) ctx.lineTo(s[i].x, s[i].y);
  ctx.closePath();
  ctx.fillStyle = rgba(color, 0.3);
  ctx.fill();
}

function labelAt(which: 0 | 1, p: Vec, text: string, color: string): void {
  const at = toScreenR(which, p);
  ctx.font = "700 19px ui-sans-serif, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(text, at.x, at.y);
}

// --- chrome ----------------------------------------------------------------

function drawKnob(v: Vec, active: boolean): void {
  ctx.beginPath();
  ctx.arc(v.x, v.y, active ? 15 : 11, 0, TWO_PI);
  ctx.fillStyle = "rgba(233,240,247,0.95)";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(10,15,22,0.85)";
  ctx.stroke();
}

// --- loop ------------------------------------------------------------------

function render(): void {
  ctx.clearRect(0, 0, W, H);
  renderTriangle();
  renderProof();
}

function frame(): void {
  render();
  showFormulas(pythagorasReadouts(legA, legB));
  showKey(pythagorasKey(legA, legB));
  requestAnimationFrame(frame);
}

window.addEventListener("resize", layout);
layout();
startWebcam(video);
requestAnimationFrame(frame);
