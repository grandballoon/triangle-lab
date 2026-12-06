// Parts · Six — Altitudes.
//
// Fifteen static triangles — from the three basic classifications through the
// classic right triangles (45-45-90, 30-60-90), a knife-edge 89°/91° pair,
// the classic extend-BC-to-D figure and a 100°-to-140° obtuse progression
// over one base — living in a world taller than the screen: scroll the wheel
// (or drag the canvas) to pan vertically. The webcam stays fixed behind
// everything and the triangles keep the same size; only the geometry pans.
//
// Each triangle is drawn finished: all three altitudes, each meeting the
// line through the opposite side at a right angle, marked at its foot and
// labelled h with its vertex subscript. Where a foot falls outside its side
// (the obtuse triangles), the side carries a gold dashed extension, named
// for the side it extends, so the perpendicular has somewhere to land, and
// dashed continuations carry the altitude lines on to where they meet. The
// orthocenter H is lit on every triangle, and the caption says where it
// landed: inside the acute, equilateral and isosceles triangles (coinciding
// with the centroid on the equilateral, riding the symmetry axis on the
// isosceles), exactly on the right-angle vertex of the right ones, and
// outside the obtuse ones — the flatter the triangle, the farther H flies.
//
// The page also carries an HTML "Notes & solutions" drawer (see altitudes.html)
// with the concept write-up and the Example 11-1 / Exercise 11-1..3 proofs.
//
// Self-contained on purpose, matching inequality.ts / congruence.ts / etc. — only
// the webcam device and this file's own little vector helpers are involved.

import { fillFitted } from "./fit.ts";
import { capturePointer, releasePointer } from "./pointer.ts";
import { startWebcam } from "./webcam.ts";

interface Vec {
  x: number;
  y: number;
}

interface Band {
  cx: number;
  cy: number;
  w: number;
  h: number;
}

interface Lesson {
  shape: [Vec, Vec, Vec]; // normalized vertices, y down, roughly within ±1.5
  caption: string; // shown under the triangle, says where H landed
  verts: [Vec, Vec, Vec];
  band: Band;
}

const DONE = "#38d9a9"; // the altitudes and the orthocenter
const EXTEND = "#fbbf24"; // a side extended past its end to meet an altitude's foot
const BASE_LINE = "rgba(233,240,247,0.5)"; // triangle sides, quieter than the altitudes
const H_TEXT = "rgba(233,240,247,0.85)";

const TWO_PI = Math.PI * 2;
const TOP_MARGIN = 64; // room for the top bar above the three bands

const EXTENSION_OVERHANG = 16; // dashed side extension runs this far past the foot
const MARKER = 11; // side length of the right-angle marker at a foot
const SHAPE_SCALE = 0.3; // normalized units → fraction of min(band.w, band.h)
const MIN_BAND_W = 400; // a band is never narrower than this, unless the canvas is

// Vertex 0 is A, 1 is B, 2 is C on every triangle.
const VERTEX_NAMES = ["A", "B", "C"] as const;
const H_SUBSCRIPTS = ["a", "b", "c"] as const;

const video = document.getElementById("cam") as HTMLVideoElement;
const canvas = document.getElementById("stage") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;

let W = 0;
let H = 0;
// Vertical pan through the world of triangle rows; the camera (webcam,
// top fade, hints) never moves — only this does.
let scrollY = 0;
let maxScroll = 0;
// Live pan drag, as the pointer's last clientY.
let panFrom: number | null = null;

// Each shape is centered so its whole figure — vertices, feet, and H — sits
// around the band center. The right triangle is built from two exactly
// perpendicular legs meeting at C, so its orthocenter IS vertex C; the first
// obtuse one is kept mildly obtuse (~112° at C) so H lands just outside, while
// the very flat one (~130° at C) sends H a full triangle-height away.
function makeLesson(shape: [Vec, Vec, Vec], caption: string): Lesson {
  return {
    shape,
    caption,
    verts: [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ],
    band: { cx: 0, cy: 0, w: 0, h: 0 },
  };
}

const lessons: Lesson[] = [
  // The three basic classifications.
  makeLesson(
    [
      { x: -1.05, y: 0.85 },
      { x: 1.1, y: 0.6 },
      { x: 0.05, y: -1.0 },
    ],
    "acute — H lands inside",
  ),
  makeLesson(
    [
      { x: 1.1025, y: 0.3169 },
      { x: -1.1025, y: -0.6649 },
      { x: -0.8676, y: 0.6649 },
    ],
    "right — H sits on the right-angle vertex C",
  ),
  makeLesson(
    [
      { x: -1.25, y: 0.95 },
      { x: 1.25, y: 0.7 },
      { x: 0.5, y: 0.05 },
    ],
    "obtuse — H falls outside the triangle",
  ),
  // Symmetry, and how far H can stray.
  makeLesson(
    [
      { x: -0.87, y: 0.75 },
      { x: 0.87, y: 0.75 },
      { x: 0, y: -0.757 },
    ],
    "equilateral — H doubles as the centroid G",
  ),
  makeLesson(
    [
      { x: -0.8, y: 0.75 },
      { x: 0.8, y: 0.75 },
      { x: 0, y: -0.85 },
    ],
    "isosceles — H rides the axis of symmetry",
  ),
  makeLesson(
    [
      { x: -1.25, y: 1.415 },
      { x: 1.3, y: 1.215 },
      { x: 0.15, y: 0.715 },
    ],
    "very obtuse — the flatter it gets, the farther H flies",
  ),
  // The classic right triangles, whose legs double as altitudes, and an
  // obtuse corner at A, where the other two sides get extended.
  makeLesson(
    [
      { x: -1.0607, y: -0.5303 },
      { x: 1.0607, y: -0.5303 },
      { x: 0, y: 0.5303 },
    ],
    "45-45-90 — H on C, whose altitude bisects the hypotenuse",
  ),
  makeLesson(
    [
      { x: -0.9, y: 0.5196 },
      { x: 0.9, y: -0.5196 },
      { x: 0.9, y: 0.5196 },
    ],
    "30-60-90 — the legs are altitudes, so H is at C",
  ),
  makeLesson(
    [
      { x: -0.4653, y: -0.334 },
      { x: 1.5347, y: 0.016 },
      { x: -1.0153, y: -1.484 },
    ],
    "obtuse at A — now the other sides get extended",
  ),
  // The knife-edge pair around 90°, where H crosses straight through the
  // vertex, and the classic extend-BC-to-D figure.
  makeLesson(
    [
      { x: -1.1, y: 0.5389 },
      { x: 1.1, y: 0.5389 },
      { x: 0.3, y: -0.5389 },
    ],
    "89° — just acute, so H squeaks inside near C",
  ),
  makeLesson(
    [
      { x: -1.1, y: 0.5388 },
      { x: 1.1, y: 0.5388 },
      { x: 0.3, y: -0.5005 },
    ],
    "91° — just obtuse, so H slips outside past C",
  ),
  makeLesson(
    [
      { x: 1.125, y: -1.2922 },
      { x: -1.125, y: 0.3078 },
      { x: 0.425, y: 0.3078 },
    ],
    "BC extended to D, where altitude AD lands",
  ),
  // An obtuse progression over one base: as C flattens from 100° to 140°,
  // the feet run up the extensions and H marches away.
  makeLesson(
    [
      { x: -1, y: 0.5859 },
      { x: 1, y: 0.5859 },
      { x: 0.2, y: -0.2333 },
    ],
    "100° — H steps just outside",
  ),
  makeLesson(
    [
      { x: -1, y: 0.8573 },
      { x: 1, y: 0.8573 },
      { x: 0.2, y: 0.2974 },
    ],
    "120° — farther still",
  ),
  makeLesson(
    [
      { x: -1, y: 1.3673 },
      { x: 1, y: 1.3673 },
      { x: 0.2, y: 1.0162 },
    ],
    "140° — H lands almost seven heights away",
  ),
];

// --- geometry ------------------------------------------------------------

const dist = (p: Vec, q: Vec): number => Math.hypot(p.x - q.x, p.y - q.y);
const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
const sub = (p: Vec, q: Vec): Vec => ({ x: p.x - q.x, y: p.y - q.y });
const add = (p: Vec, q: Vec): Vec => ({ x: p.x + q.x, y: p.y + q.y });
const scale = (p: Vec, s: number): Vec => ({ x: p.x * s, y: p.y * s });
const dot = (p: Vec, q: Vec): number => p.x * q.x + p.y * q.y;
const mid = (p: Vec, q: Vec): Vec => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });

function unit(p: Vec): Vec {
  const l = Math.hypot(p.x, p.y);
  return l < 1e-9 ? { x: 0, y: 0 } : { x: p.x / l, y: p.y / l };
}

function centroid(v: [Vec, Vec, Vec]): Vec {
  return { x: (v[0].x + v[1].x + v[2].x) / 3, y: (v[0].y + v[1].y + v[2].y) / 3 };
}

/** The side opposite vertex `k`, as its two endpoints. */
function oppositeSide(v: [Vec, Vec, Vec], k: number): [Vec, Vec] {
  return [v[(k + 1) % 3], v[(k + 2) % 3]];
}

/** Foot of the perpendicular from `p` onto the LINE through `a` and `b`.
 *  `t` is the position along the side: outside [0, 1] means the foot missed
 *  the segment and landed on the side's extension. */
function perpendicularFoot(p: Vec, a: Vec, b: Vec): { point: Vec; t: number } {
  const ab = sub(b, a);
  const t = dot(sub(p, a), ab) / dot(ab, ab);
  return { point: add(a, scale(ab, t)), t };
}

/** The foot of the altitude from vertex `k`. */
function altitudeFoot(v: [Vec, Vec, Vec], k: number): { point: Vec; t: number } {
  const [a, b] = oppositeSide(v, k);
  return perpendicularFoot(v[k], a, b);
}

/** Orthocenter: where the (infinite) altitude lines cross. Intersects the
 *  altitude lines from vertices 0 and 1. */
function orthocenter(v: [Vec, Vec, Vec]): Vec {
  const d0 = sub(altitudeFoot(v, 0).point, v[0]);
  const d1 = sub(altitudeFoot(v, 1).point, v[1]);
  const denom = d0.x * d1.y - d0.y * d1.x;
  const dp = sub(v[1], v[0]);
  const t = (dp.x * d1.y - dp.y * d1.x) / denom;
  return add(v[0], scale(d0, t));
}

// --- layout ----------------------------------------------------------------

// As many columns as fit bands at least MIN_BAND_W wide, up to three; each
// band is square unless the screen is too short for that. The world is as
// many rows tall as that takes, and scrollY pans through it.
function layout(): void {
  const dpr = window.devicePixelRatio || 1;
  W = canvas.clientWidth;
  H = canvas.clientHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const usableH = H - TOP_MARGIN;
  const cols = clamp(Math.floor(W / MIN_BAND_W), 1, 3);
  const bandW = W / cols;
  const bandH = Math.min(bandW, usableH);

  for (let i = 0; i < lessons.length; i++) {
    const lesson = lessons[i];
    const band: Band = {
      cx: bandW * ((i % cols) + 0.5),
      cy: TOP_MARGIN + bandH * (Math.floor(i / cols) + 0.5),
      w: bandW,
      h: bandH,
    };
    const s = Math.min(band.w, band.h) * SHAPE_SCALE;
    lesson.band = band;
    lesson.verts = lesson.shape.map((o) => ({
      x: band.cx + o.x * s,
      y: band.cy + o.y * s,
    })) as [Vec, Vec, Vec];
  }

  const worldH = TOP_MARGIN + bandH * Math.ceil(lessons.length / cols);
  maxScroll = Math.max(0, worldH - H);
  scrollY = clamp(scrollY, 0, maxScroll);
}

// --- interaction -------------------------------------------------------------

canvas.addEventListener("pointerdown", (e) => {
  canvas.classList.add("grabbing");
  capturePointer(canvas, e);
  panFrom = e.clientY;
});

canvas.addEventListener("pointermove", (e) => {
  if (panFrom === null) return;
  scrollY = clamp(scrollY - (e.clientY - panFrom), 0, maxScroll);
  panFrom = e.clientY;
});

function endDrag(e: PointerEvent): void {
  panFrom = null;
  canvas.classList.remove("grabbing");
  releasePointer(canvas, e);
}
canvas.addEventListener("pointerup", endDrag);
canvas.addEventListener("pointercancel", endDrag);

canvas.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    scrollY = clamp(scrollY + e.deltaY, 0, maxScroll);
  },
  { passive: false },
);

// --- rendering ---------------------------------------------------------------

function render(): void {
  ctx.clearRect(0, 0, W, H);
  // World pass: everything geometric pans with the scroll…
  ctx.save();
  ctx.translate(0, -scrollY);
  for (const lesson of lessons) {
    // Skip bands entirely outside the current view.
    const top = lesson.band.cy - lesson.band.h / 2;
    if (top > scrollY + H || top + lesson.band.h < scrollY) continue;
    renderLesson(lesson);
  }
  ctx.restore();
  // …chrome pass: the top fade, scroll hint, and scrollbar stay put.
  drawTopFade();
  drawScrollbar();
  drawScrollHint();
}

function renderLesson(lesson: Lesson): void {
  const v = lesson.verts;

  drawBody(v);
  for (let s = 0; s < 3; s++) {
    drawSide(v[s], v[(s + 1) % 3]);
  }
  // Dashed side extensions wherever a foot misses its side, like the classic
  // extension of BC to D.
  for (let k = 0; k < 3; k++) drawExtension(v, k);

  drawOrthocenterLines(v);
  for (let k = 0; k < 3; k++) drawAltitude(v, k);
  drawVertexLabels(v);
  drawOrthocenter(v);
  drawCaption(lesson);
}

function drawBody(v: [Vec, Vec, Vec]): void {
  ctx.beginPath();
  ctx.moveTo(v[0].x, v[0].y);
  ctx.lineTo(v[1].x, v[1].y);
  ctx.lineTo(v[2].x, v[2].y);
  ctx.closePath();
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  ctx.fill();

  ctx.lineJoin = "round";
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(0,0,0,0.001)";
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 12;
  ctx.stroke();
  ctx.shadowBlur = 0;
}

function drawSide(a: Vec, b: Vec): void {
  strokeSegment(a, b, BASE_LINE, 3);
}

/** Whether a foot at position `t` along its side misses the side itself.
 *  The epsilon keeps float noise from sprouting a phantom extension when a
 *  foot sits exactly on a side endpoint (the right triangle's legs). */
function offSide(t: number): boolean {
  return t < -0.01 || t > 1.01;
}

/** Gold dashed extension of the side opposite vertex `k`, drawn only when
 *  its altitude's foot lands outside the segment (the obtuse triangle's
 *  case) and named for the side it extends. */
function drawExtension(v: [Vec, Vec, Vec], k: number): void {
  const [a, b] = oppositeSide(v, k);
  const { point, t } = altitudeFoot(v, k);
  if (!offSide(t)) return;
  const from = t < 0 ? a : b;
  const dir = unit(sub(point, from));
  const to = add(point, scale(dir, EXTENSION_OVERHANG));
  strokeDashed(from, to, rgba(EXTEND, 0.95), 3);

  // The side's name along the extension, on the side away from the triangle.
  const m = mid(from, point);
  let n = { x: -dir.y, y: dir.x };
  if (dot(n, sub(m, centroid(v))) < 0) n = scale(n, -1);
  const at = add(m, scale(n, 13));
  let angle = Math.atan2(dir.y, dir.x);
  if (angle > Math.PI / 2) angle -= Math.PI;
  else if (angle < -Math.PI / 2) angle += Math.PI;
  const name = `${VERTEX_NAMES[(k + 1) % 3]}${VERTEX_NAMES[(k + 2) % 3]}`;
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.rotate(angle);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "600 12px ui-sans-serif, system-ui, sans-serif";
  ctx.fillStyle = rgba(EXTEND, 0.95);
  ctx.fillText(`${name} extended`, 0, 0);
  ctx.restore();
}

/** The altitude from vertex `k`, with its right-angle marker, the dot at
 *  its foot and its h-label. */
function drawAltitude(v: [Vec, Vec, Vec], k: number): void {
  const foot = altitudeFoot(v, k).point;
  strokeSegment(v[k], foot, DONE, 4);
  drawRightAngleMarker(v, k);
  drawAltitudeLabel(v, k);
  ctx.beginPath();
  ctx.arc(foot.x, foot.y, 4, 0, TWO_PI);
  ctx.fillStyle = DONE;
  ctx.fill();
}

/** The little square at a foot, tucked between the side and the
 *  altitude — the visual certificate that the segment really is perpendicular. */
function drawRightAngleMarker(v: [Vec, Vec, Vec], k: number): void {
  const [a, b] = oppositeSide(v, k);
  const foot = altitudeFoot(v, k).point;
  const up = unit(sub(v[k], foot)); // along the altitude, toward the vertex
  const sideMid = mid(a, b);
  const along =
    dist(foot, sideMid) < 1e-6 ? unit(sub(b, a)) : unit(sub(sideMid, foot)); // back toward the side

  const p1 = add(foot, scale(up, MARKER));
  const corner = add(p1, scale(along, MARKER));
  const p2 = add(foot, scale(along, MARKER));
  ctx.beginPath();
  ctx.moveTo(p1.x, p1.y);
  ctx.lineTo(corner.x, corner.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineWidth = 2;
  ctx.strokeStyle = rgba(DONE, 0.8);
  ctx.stroke();
}

/** "h" with its vertex subscript, beside the midpoint of an altitude,
 *  offset perpendicular to it on the side away from the triangle's middle. */
function drawAltitudeLabel(v: [Vec, Vec, Vec], k: number): void {
  const foot = altitudeFoot(v, k).point;
  const m = mid(v[k], foot);
  const along = unit(sub(foot, v[k]));
  let n = { x: -along.y, y: along.x };
  if (dot(n, sub(m, centroid(v))) < 0) n = scale(n, -1);
  const at = add(m, scale(n, 14));

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "italic 600 14px ui-sans-serif, system-ui, sans-serif";
  ctx.fillStyle = rgba(DONE, 0.9);
  ctx.fillText("h", at.x - 3, at.y);
  ctx.font = "italic 600 10px ui-sans-serif, system-ui, sans-serif";
  ctx.fillText(H_SUBSCRIPTS[k], at.x + 5, at.y + 4);
}

/** A, B, C beside their vertices, pointing away from the middle, swung
 *  clear of the altitude where it leaves the vertex going outward (an
 *  obtuse triangle's altitude lines run on past its corners). */
function drawVertexLabels(v: [Vec, Vec, Vec]): void {
  const g = centroid(v);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "italic 600 13px ui-sans-serif, system-ui, sans-serif";
  ctx.fillStyle = "rgba(233,240,247,0.65)";
  for (let k = 0; k < 3; k++) {
    let d = unit(sub(v[k], g));
    const s = unit(sub(v[k], altitudeFoot(v, k).point));
    // If the label direction hugs the altitude's line, swing it 55° to the clearer side.
    if (dot(d, s) > Math.cos((45 * Math.PI) / 180)) {
      const sign = s.x * d.y - s.y * d.x >= 0 ? 1 : -1;
      const ang = (55 * Math.PI) / 180 * sign;
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      d = { x: s.x * cos - s.y * sin, y: s.x * sin + s.y * cos };
    }
    const at = add(v[k], scale(d, 20));
    ctx.fillText(VERTEX_NAMES[k], at.x, at.y);
  }
}

/** Dashed continuations of the altitude LINES to H, for any altitude whose
 *  segment doesn't already pass through it — how the obtuse triangle shows
 *  that only the lines, not the segments, are concurrent. */
function drawOrthocenterLines(v: [Vec, Vec, Vec]): void {
  const h = orthocenter(v);
  for (let k = 0; k < 3; k++) {
    const vert = v[k];
    const foot = altitudeFoot(v, k).point;
    const along = sub(foot, vert);
    const tH = dot(sub(h, vert), along) / dot(along, along);
    if (tH > 1.02) strokeDashed(foot, h, rgba(DONE, 0.55), 2);
    else if (tH < -0.02) strokeDashed(vert, h, rgba(DONE, 0.55), 2);
  }
}

/** The orthocenter H, where the three altitudes meet: an enlarged dot with its label. */
function drawOrthocenter(v: [Vec, Vec, Vec]): void {
  const h = orthocenter(v);
  ctx.beginPath();
  ctx.arc(h.x, h.y, 8, 0, TWO_PI);
  ctx.fillStyle = rgba(DONE, 0.98);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(10,15,22,0.85)";
  ctx.stroke();

  ctx.font = "700 15px ui-sans-serif, system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = H_TEXT;
  ctx.fillText("H", h.x + 13, h.y - 12);
}

/** Where H landed, at the bottom of the triangle's band. */
function drawCaption(lesson: Lesson): void {
  const { band } = lesson;
  const maxY = Math.max(...lesson.shape.map((o) => o.y));
  const s = Math.min(band.w, band.h) * SHAPE_SCALE;
  const y = Math.min(band.cy + maxY * s + 63, band.cy + band.h / 2 - 16);

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = rgba(DONE, 0.85);
  fillFitted(ctx, lesson.caption, band.cx, y, band.w - 24, {
    font: (px) => `500 ${px}px ui-sans-serif, system-ui, sans-serif`,
    size: 13,
    min: 11,
  });
}

function strokeSegment(p: Vec, q: Vec, color: string, width: number): void {
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
  ctx.lineTo(q.x, q.y);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

function strokeDashed(p: Vec, q: Vec, color: string, width: number): void {
  ctx.setLineDash([5, 6]);
  strokeSegment(p, q, color, width);
  ctx.setLineDash([]);
}

/** A soft backdrop so scrolled triangles pass under the top bar, not through it. */
function drawTopFade(): void {
  const fade = ctx.createLinearGradient(0, 0, 0, TOP_MARGIN);
  fade.addColorStop(0, "rgba(11,15,20,0.85)");
  fade.addColorStop(1, "rgba(11,15,20,0)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, W, TOP_MARGIN);
}

/** A slim thumb along the right edge showing where the pan sits in the world. */
function drawScrollbar(): void {
  if (maxScroll <= 0) return;
  const trackTop = TOP_MARGIN + 8;
  const trackH = H - trackTop - 16;
  const thumbH = Math.max(36, trackH * (H / (H + maxScroll)));
  const thumbY = trackTop + (trackH - thumbH) * (scrollY / maxScroll);
  ctx.beginPath();
  ctx.roundRect(W - 7, thumbY, 4, thumbH, 2);
  ctx.fillStyle = "rgba(233,240,247,0.22)";
  ctx.fill();
}

/** "scroll for more" at the bottom edge, fading out as soon as panning starts.
 *  It sits on its own soft gradient (the top fade's mirror image) so band
 *  captions slide under it instead of colliding with it. */
function drawScrollHint(): void {
  if (maxScroll <= 0) return;
  const alpha = clamp(1 - scrollY / 80, 0, 1);
  if (alpha <= 0) return;

  const fade = ctx.createLinearGradient(0, H - 48, 0, H);
  fade.addColorStop(0, "rgba(11,15,20,0)");
  fade.addColorStop(1, `rgba(11,15,20,${0.85 * alpha})`);
  ctx.fillStyle = fade;
  ctx.fillRect(0, H - 48, W, 48);

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = "500 13px ui-sans-serif, system-ui, sans-serif";
  ctx.fillStyle = `rgba(233,240,247,${0.55 * alpha})`;
  ctx.fillText("scroll for more triangles ↓", W / 2, H - 14);
}

// --- small helpers -------------------------------------------------------

function rgba(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const bl = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${bl}, ${alpha})`;
}

// --- notes drawer ------------------------------------------------------------

const notesToggle = document.getElementById("notes-toggle") as HTMLButtonElement;
const notesClose = document.getElementById("notes-close") as HTMLButtonElement;
notesToggle.addEventListener("click", () => document.body.classList.toggle("notes-open"));
notesClose.addEventListener("click", () => document.body.classList.remove("notes-open"));
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") document.body.classList.remove("notes-open");
});

// --- loop ------------------------------------------------------------------

function frame(): void {
  render();
  requestAnimationFrame(frame);
}

window.addEventListener("resize", layout);
layout();
startWebcam(video);
requestAnimationFrame(frame);
