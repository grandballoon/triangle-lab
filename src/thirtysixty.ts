// Trigonometry · Three — Folding the Equilateral: the 30°-60°-90° triangle.
//
// An equilateral triangle of side 2a with a resize knob on its apex, cut
// along its altitude into two matching halves: the half that stays, the
// 30-60-90 triangle, and the half that would fold onto it. Because the
// halves match (ASA), the foot is the midpoint, so the base splits into
// a + a, and the apex angle splits into 30° + 30°; both are marked, with
// the right angles at the foot. The hypotenuse is 2a, the short leg a, and
// the Pythagorean Theorem gives the long leg √((2a)² − a²) = a√3, live on
// the altitude. The key number is the ratio of the sides, 1 : √3 : 2, and
// the formula band below derives every ratio of 30° and of 60° with the
// cancellations shown (a/2a = 1/2).
//
// Self-contained on purpose, matching perimeter.ts / inequality.ts / etc. —
// only the webcam device, the page's formula band and key number, the
// small-screen helpers and this file's own little vector helpers are
// involved.

import { formulaBand, keyNumber } from "./chrome.ts";
import { grabRadius } from "./fit.ts";
import { capturePointer, releasePointer } from "./pointer.ts";
import { thirtySixtyKey, thirtySixtyReadouts } from "./readouts.ts";
import { startWebcam } from "./webcam.ts";

interface Vec {
  x: number;
  y: number;
}

const ACCENT = "#4ade80"; // the matching half
const CREASE = "#ffd43b"; // the altitude, and the split-angle arcs
const OK = "#38d9a9"; // the 30-60-90 triangle
const EDGE = "#eef4fb";
const TEXT = "rgba(233,240,247,0.85)";

const TWO_PI = Math.PI * 2;
const DEG = Math.PI / 180;
const SQRT3 = Math.sqrt(3);
const TOP_MARGIN = 64;
const GRAB_RADIUS = 26;
const U_MIN = 0.9;
const U_MAX = 1.8;
const MIN_UNIT = 24; // px per unit, however cramped the window
const PAD = 22; // px around the triangle, on top of its 0.6 units of room, for the side labels

// --- state -----------------------------------------------------------------

let half = 1.35; // a — HALF the equilateral's side; the side is 2a
let dragging = false;

const video = document.getElementById("cam") as HTMLVideoElement;
const canvas = document.getElementById("stage") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;

let W = 0;
let H = 0;
let unit = 1;
let center: Vec = { x: 0, y: 0 };
const showFormulas = formulaBand();
const showKey = keyNumber();

// --- helpers ---------------------------------------------------------------

const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);

function rgba(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// The equilateral in unit coords (y down), centroid at the origin:
// apex T on top, base corners L and R, altitude foot M — the cut is TM.
const height = (): number => half * SQRT3;
const ptT = (): Vec => ({ x: 0, y: (-2 * height()) / 3 });
const ptL = (): Vec => ({ x: -half, y: height() / 3 });
const ptR = (): Vec => ({ x: half, y: height() / 3 });
const ptM = (): Vec => ({ x: 0, y: height() / 3 });

const toScreen = (p: Vec): Vec => ({ x: center.x + p.x * unit, y: center.y + p.y * unit });

function layout(): void {
  const dpr = window.devicePixelRatio || 1;
  W = canvas.clientWidth;
  H = canvas.clientHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Sized for the largest triangle, so resizing never rescales the world.
  // Floored so a narrow window shrinks the figure rather than inverting it.
  const usableH = H - TOP_MARGIN;
  unit = Math.max(
    MIN_UNIT,
    Math.min((W - 2 * PAD) / (2 * U_MAX + 0.6), (usableH - 2 * PAD) / (U_MAX * SQRT3 + 0.6)),
  );
  // The centre is the centroid, a third of the way up: lower it by a sixth
  // of the largest height so that triangle sits in the middle.
  center = { x: W / 2, y: TOP_MARGIN + usableH / 2 + (U_MAX * SQRT3 * unit) / 6 };
}

// --- interaction -----------------------------------------------------------

function pointer(e: PointerEvent): Vec {
  const r = canvas.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

canvas.addEventListener("pointerdown", (e) => {
  const p = pointer(e);
  const knob = toScreen(ptT());
  if (Math.hypot(p.x - knob.x, p.y - knob.y) > grabRadius(e.pointerType, GRAB_RADIUS)) return;
  dragging = true;
  canvas.classList.add("grabbing");
  capturePointer(canvas, e);
  drive(p);
});

canvas.addEventListener("pointermove", (e) => {
  if (dragging) drive(pointer(e));
});

function endDrag(e: PointerEvent): void {
  if (!dragging) return;
  dragging = false;
  canvas.classList.remove("grabbing");
  releasePointer(canvas, e);
}
canvas.addEventListener("pointerup", endDrag);
canvas.addEventListener("pointercancel", endDrag);

function drive(p: Vec): void {
  // The apex sits 2h/3 above the centroid; pull it up or down to resize.
  const h = (Math.abs(p.y - center.y) * 3) / 2 / unit;
  half = clamp(h / SQRT3, U_MIN, U_MAX);
}

// --- rendering -------------------------------------------------------------

function render(): void {
  ctx.clearRect(0, 0, W, H);

  const sT = toScreen(ptT());
  const sL = toScreen(ptL());
  const sR = toScreen(ptR());
  const sM = toScreen(ptM());

  // The matching half, across the altitude.
  ctx.beginPath();
  ctx.moveTo(sT.x, sT.y);
  ctx.lineTo(sL.x, sL.y);
  ctx.lineTo(sM.x, sM.y);
  ctx.closePath();
  ctx.fillStyle = rgba(ACCENT, 0.12);
  ctx.fill();
  ctx.setLineDash([6, 6]);
  ctx.lineWidth = 2;
  ctx.strokeStyle = rgba(ACCENT, 0.8);
  ctx.stroke();
  ctx.setLineDash([]);

  // The half that stays: the 30-60-90 triangle.
  ctx.beginPath();
  ctx.moveTo(sT.x, sT.y);
  ctx.lineTo(sR.x, sR.y);
  ctx.lineTo(sM.x, sM.y);
  ctx.closePath();
  ctx.fillStyle = rgba(OK, 0.13);
  ctx.fill();
  ctx.lineJoin = "round";
  ctx.lineWidth = 4;
  ctx.strokeStyle = OK;
  ctx.stroke();

  // The altitude — the long leg.
  ctx.beginPath();
  ctx.moveTo(sT.x, sT.y);
  ctx.lineTo(sM.x, sM.y);
  ctx.lineWidth = 3;
  ctx.strokeStyle = CREASE;
  ctx.stroke();

  // The halves match: 60° at each base corner, the apex split 30° + 30°,
  // and a right angle either side of the foot.
  drawArc(sR, Math.PI, Math.PI + 60 * DEG, "60°", CREASE);
  drawArc(sL, -60 * DEG, 0, "60°", ACCENT);
  drawArc(sT, 60 * DEG, 90 * DEG, "30°", CREASE);
  drawArc(sT, 90 * DEG, 120 * DEG, "30°", ACCENT);
  rightAngle(sM, 1, EDGE);
  rightAngle(sM, -1, rgba(ACCENT, 0.8));

  // Side labels.
  ctx.font = "600 14px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = TEXT;
  ctx.fillText(`a = ${half.toFixed(2)}`, (sM.x + sR.x) / 2, sM.y + 22);
  ctx.fillStyle = ACCENT;
  ctx.fillText(`a = ${half.toFixed(2)}`, (sL.x + sM.x) / 2, sM.y + 22);
  ctx.save();
  ctx.translate((sT.x + sR.x) / 2, (sT.y + sR.y) / 2);
  ctx.rotate(Math.atan2(sR.y - sT.y, sR.x - sT.x));
  ctx.fillStyle = TEXT;
  ctx.fillText(`2a = ${(2 * half).toFixed(2)}`, 0, -12);
  ctx.restore();
  ctx.save();
  ctx.translate(sM.x + 14, (sT.y + sM.y) / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = CREASE;
  ctx.fillText(`a√3 = ${(half * SQRT3).toFixed(2)}`, 0, 0);
  ctx.restore();

  drawKnob(sT, dragging);
}

/** A square corner mark at the foot `v`, its arm along the base running `sx` (±1). */
function rightAngle(v: Vec, sx: number, color: string): void {
  const m = 14;
  ctx.beginPath();
  ctx.moveTo(v.x + sx * m, v.y);
  ctx.lineTo(v.x + sx * m, v.y - m);
  ctx.lineTo(v.x, v.y - m);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = color;
  ctx.stroke();
}

function drawArc(v: Vec, from: number, to: number, label: string, color: string): void {
  const r = 30;
  ctx.beginPath();
  ctx.arc(v.x, v.y, r, from, to);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = color;
  ctx.stroke();
  const mid = (from + to) / 2;
  ctx.font = "700 12px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(label, v.x + Math.cos(mid) * (r + 16), v.y + Math.sin(mid) * (r + 16));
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

function frame(): void {
  render();
  showFormulas(thirtySixtyReadouts(half));
  showKey(thirtySixtyKey(half));
  requestAnimationFrame(frame);
}

window.addEventListener("resize", layout);
layout();
startWebcam(video);
requestAnimationFrame(frame);
