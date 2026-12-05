// Trigonometry · Two — Folding the Square: the 45°-45°-90° triangle.
//
// A square of side a with a resize knob on one corner, cut along its
// diagonal into two matching halves: the half that stays, the 45-45-90
// triangle, and the half that would fold onto it. Because the halves match,
// the diagonal bisects the right angles at its ends, and all four 45° arcs
// are marked. The legs are a and a, and the Pythagorean Theorem gives the
// hypotenuse √(a² + a²) = a√2, with live numbers on the sides. The key
// number is the ratio of the sides, 1 : 1 : √2, and the formula band below
// builds all six ratios and shows the a's cancel: sin 45° = a/(a√2) = √2/2.
// Resize the square and every decimal changes while every ratio holds still.
//
// Self-contained on purpose, matching altitudes.ts / inequality.ts / etc. —
// only the webcam device, the page's formula band and key number, the
// small-screen helpers and this file's own little vector helpers are
// involved.

import { formulaBand, keyNumber } from "./chrome.ts";
import { grabRadius } from "./fit.ts";
import { capturePointer, releasePointer } from "./pointer.ts";
import { fortyFiveKey, fortyFiveReadouts } from "./readouts.ts";
import { startWebcam } from "./webcam.ts";

interface Vec {
  x: number;
  y: number;
}

const ACCENT = "#e879f9"; // the matching half
const CREASE = "#ffd43b"; // the diagonal, and the 45° arcs it creates
const OK = "#38d9a9"; // the 45-45-90 triangle
const EDGE = "#eef4fb";
const TEXT = "rgba(233,240,247,0.85)";

const TWO_PI = Math.PI * 2;
const TOP_MARGIN = 64;
const GRAB_RADIUS = 26;
const A_MIN = 1.6;
const A_MAX = 3.4;
const MIN_UNIT = 24; // px per unit, however cramped the window
const PAD = 22; // px around the square, on top of its 0.7 units of room, for the side labels

// --- state -----------------------------------------------------------------

let side = 2.6; // a — the square's side, in units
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

// Square corners in unit coords (y down), centered on the origin.
const p1 = (): Vec => ({ x: -side / 2, y: -side / 2 }); // top-left — the matching half's corner
const p2 = (): Vec => ({ x: side / 2, y: -side / 2 }); // top-right — crease end
const p3 = (): Vec => ({ x: side / 2, y: side / 2 }); // bottom-right — the right angle
const p4 = (): Vec => ({ x: -side / 2, y: side / 2 }); // bottom-left — crease end

const toScreen = (p: Vec): Vec => ({ x: center.x + p.x * unit, y: center.y + p.y * unit });

function layout(): void {
  const dpr = window.devicePixelRatio || 1;
  W = canvas.clientWidth;
  H = canvas.clientHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Sized for the largest square, so resizing never rescales the world.
  // Floored so a narrow window shrinks the figure rather than inverting it.
  const usableH = H - TOP_MARGIN;
  unit = Math.max(MIN_UNIT, Math.min((W - 2 * PAD) / (A_MAX + 0.7), (usableH - 2 * PAD) / (A_MAX + 0.7)));
  center = { x: W / 2, y: TOP_MARGIN + usableH / 2 };
}

// --- interaction -----------------------------------------------------------

function pointer(e: PointerEvent): Vec {
  const r = canvas.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

canvas.addEventListener("pointerdown", (e) => {
  const p = pointer(e);
  const knob = toScreen(p2());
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
  const dx = Math.abs(p.x - center.x) / unit;
  const dy = Math.abs(p.y - center.y) / unit;
  side = clamp(Math.max(dx, dy) * 2, A_MIN, A_MAX);
}

// --- rendering -------------------------------------------------------------

function render(): void {
  ctx.clearRect(0, 0, W, H);

  const s1 = toScreen(p1());
  const s2 = toScreen(p2());
  const s3 = toScreen(p3());
  const s4 = toScreen(p4());

  // The matching half, across the diagonal.
  ctx.beginPath();
  ctx.moveTo(s4.x, s4.y);
  ctx.lineTo(s1.x, s1.y);
  ctx.lineTo(s2.x, s2.y);
  ctx.closePath();
  ctx.fillStyle = rgba(ACCENT, 0.12);
  ctx.fill();
  ctx.setLineDash([6, 6]);
  ctx.lineWidth = 2;
  ctx.strokeStyle = rgba(ACCENT, 0.8);
  ctx.stroke();
  ctx.setLineDash([]);

  // The half that stays: the 45-45-90 triangle.
  ctx.beginPath();
  ctx.moveTo(s4.x, s4.y);
  ctx.lineTo(s3.x, s3.y);
  ctx.lineTo(s2.x, s2.y);
  ctx.closePath();
  ctx.fillStyle = rgba(OK, 0.13);
  ctx.fill();
  ctx.lineJoin = "round";
  ctx.lineWidth = 4;
  ctx.strokeStyle = OK;
  ctx.stroke();

  // The diagonal — the hypotenuse.
  ctx.beginPath();
  ctx.moveTo(s4.x, s4.y);
  ctx.lineTo(s2.x, s2.y);
  ctx.lineWidth = 3;
  ctx.strokeStyle = CREASE;
  ctx.stroke();

  // Right-angle markers at the two square corners.
  rightAngle(s3, -1, -1, EDGE);
  rightAngle(s1, 1, 1, rgba(ACCENT, 0.8));

  // Side labels: the two legs and the diagonal.
  ctx.font = "600 14px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = TEXT;
  ctx.fillText(`a = ${side.toFixed(2)}`, (s4.x + s3.x) / 2, s3.y + 22);
  ctx.save();
  ctx.translate(s3.x + 22, (s2.y + s3.y) / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(`a = ${side.toFixed(2)}`, 0, 0);
  ctx.restore();
  ctx.save();
  ctx.translate((s4.x + s2.x) / 2, (s4.y + s2.y) / 2);
  ctx.rotate(Math.atan2(s2.y - s4.y, s2.x - s4.x));
  ctx.fillStyle = CREASE;
  ctx.fillText(`a√2 = ${(side * Math.SQRT2).toFixed(2)}`, 0, -12);
  ctx.restore();

  // The diagonal bisects the right angles at its ends: 45° on each side.
  drawHalfAngle(s4, -Math.PI / 4, 0, CREASE);
  drawHalfAngle(s4, -Math.PI / 2, -Math.PI / 4, ACCENT);
  drawHalfAngle(s2, Math.PI / 2, Math.PI * 0.75, CREASE);
  drawHalfAngle(s2, Math.PI * 0.75, Math.PI, ACCENT);

  drawKnob(s2, dragging);
}

/** A square corner mark at `v`, its arms running `sx`, `sy` (±1) along the sides. */
function rightAngle(v: Vec, sx: number, sy: number, color: string): void {
  const m = 15;
  ctx.beginPath();
  ctx.moveTo(v.x + sx * m, v.y);
  ctx.lineTo(v.x + sx * m, v.y + sy * m);
  ctx.lineTo(v.x, v.y + sy * m);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = color;
  ctx.stroke();
}

/** A 45° arc + label at a crease end, spanning [from, to] in canvas angles. */
function drawHalfAngle(v: Vec, from: number, to: number, color: string): void {
  const r = 34;
  ctx.beginPath();
  ctx.arc(v.x, v.y, r, from, to);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = color;
  ctx.stroke();
  const mid = (from + to) / 2;
  ctx.font = "700 13px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText("45°", v.x + Math.cos(mid) * (r + 17), v.y + Math.sin(mid) * (r + 17));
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
  showFormulas(fortyFiveReadouts(side));
  showKey(fortyFiveKey(side));
  requestAnimationFrame(frame);
}

window.addEventListener("resize", layout);
layout();
startWebcam(video);
requestAnimationFrame(frame);
