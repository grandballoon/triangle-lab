// Matching · One — Congruent Triangles: which measurements pin a triangle down?
//
// Four cells — SSS, SAS, ASA, and SSA — each with the same fixed base AB,
// drawn finished. The given measurements are dashed loci: a given side is a
// dashed circle around its endpoint, a given angle a dashed ray out of its
// vertex. C sits where the loci cross, with the triangle it makes. SSS / SAS
// / ASA cross at ONE spot above the base (SSS also shows the mirror across
// AB — the same triangle, flipped): the data force one triangle. SSA is the
// warning: its ray and circle cross TWICE, and both triangles are drawn —
// same givens, different triangles. The formula band below lists each
// cell's givens and what they settle.
//
// The four always share the canvas, in the grid that draws them largest;
// their labels shrink, and wrap, to stay inside their cells on a phone.
//
// Self-contained on purpose, matching altitudes.ts / inequality.ts / etc. —
// only the webcam device, the shared grid layout, the page's formula band,
// the small-screen helpers and this file's own little vector helpers are
// involved.

import { formulaBand } from "./chrome.ts";
import { fillFitted } from "./fit.ts";
import { grid, type Cell as Band } from "./grid.ts";
import type { Readout } from "./lab/scene.ts";
import { congruenceReadout } from "./readouts.ts";
import { startWebcam } from "./webcam.ts";

interface Vec {
  x: number;
  y: number;
}

type VertexName = "A" | "B";

/** One given measurement: a side out of a vertex, or an angle at a vertex. */
interface Given {
  kind: "side" | "angle";
  at: VertexName;
  value: number; // units for sides, degrees for angles
  label: string; // as LaTeX
}

interface Cell {
  key: "SSS" | "SAS" | "ASA" | "SSA";
  givens: Given[];
  solutions: Vec[]; // where every given checks out
  twoTriangles: boolean; // SSA: the two spots are genuinely different triangles
  allowBelow: boolean; // SSS shows the mirror half-plane too
  extent: { x0: number; x1: number; y0: number; y1: number };
  /** Where the cell is drawn: its tile in the grid. */
  band: Band;
  unitPx: number;
}

const ACCENT = "#f97316"; // selected accents
const OK = "#38d9a9"; // a satisfied given / a pinned triangle
const DANGER = "#ff6b6b"; // the SSA verdict
const LOCUS = "#fbbf24"; // dashed loci of the givens
const EDGE = "#eef4fb";

const TWO_PI = Math.PI * 2;
const DEG = Math.PI / 180;
const TOP_MARGIN = 64;
// The largest extent of any cell, and the room every cell keeps around it:
// the key over the figure, and the labels round A, B and C.
const EXTENT = { w: 6.8, h: 6.0 };
const ROOM = { units: 0.3, px: 12 };

// The shared base: every cell pins A and B (so side AB is a given everywhere).
const A: Vec = { x: -2, y: 1.4 };
const B: Vec = { x: 2, y: 1.4 };

const video = document.getElementById("cam") as HTMLVideoElement;
const canvas = document.getElementById("stage") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;

let W = 0;
let H = 0;
const showFormulas = formulaBand();

// --- vector helpers --------------------------------------------------------

const dist = (p: Vec, q: Vec): number => Math.hypot(p.x - q.x, p.y - q.y);

function rgba(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Interior angle at `v` of triangle v-p-q, in degrees. */
function angleAt(v: Vec, p: Vec, q: Vec): number {
  const a1 = Math.atan2(p.y - v.y, p.x - v.x);
  const a2 = Math.atan2(q.y - v.y, q.x - v.x);
  let d = Math.abs(a1 - a2);
  if (d > Math.PI) d = TWO_PI - d;
  return d / DEG;
}

const vertex = (name: VertexName): Vec => (name === "A" ? A : B);

/** Direction of the dashed angle-ray out of a vertex (interior, above AB). */
function rayDir(at: VertexName, degrees: number): Vec {
  const t = degrees * DEG;
  return at === "A" ? { x: Math.cos(t), y: -Math.sin(t) } : { x: -Math.cos(t), y: -Math.sin(t) };
}

// --- the four cells --------------------------------------------------------

// Shared target triangle for SSS / SAS / ASA: ∠A = 40°, AC = 3 off the same
// base, so the three cells pin the very same triangle three different ways.
const ALPHA = 40;
const SIDE_B = 3; // AC
const TARGET: Vec = {
  x: A.x + SIDE_B * Math.cos(ALPHA * DEG),
  y: A.y - SIDE_B * Math.sin(ALPHA * DEG),
};
const SIDE_A = dist(B, TARGET); // BC ≈ 2.57
const BETA = angleAt(B, A, TARGET); // ≈ 48.6°

// SSA's own numbers, chosen so the circle crosses the ray twice, cleanly.
const SSA_ALPHA = 35;
const SSA_SIDE_A = 3; // BC, the side NOT touching the given angle
function ssaSolutions(): Vec[] {
  const along = 4 * Math.cos(SSA_ALPHA * DEG); // |AB| = 4
  const drop = 4 * Math.sin(SSA_ALPHA * DEG);
  const spread = Math.sqrt(SSA_SIDE_A * SSA_SIDE_A - drop * drop);
  const dir = rayDir("A", SSA_ALPHA);
  return [along - spread, along + spread].map((d) => ({
    x: A.x + dir.x * d,
    y: A.y + dir.y * d,
  }));
}

const cells: Cell[] = [
  {
    key: "SSS",
    givens: [
      { kind: "side", at: "A", value: SIDE_B, label: "AC" },
      { kind: "side", at: "B", value: SIDE_A, label: "BC" },
    ],
    solutions: [TARGET, { x: TARGET.x, y: 2 * A.y - TARGET.y }],
    twoTriangles: false,
    allowBelow: true,
    extent: { x0: -3.4, x1: 3.4, y0: -1.6, y1: 4.4 },
    band: { cx: 0, cy: 0, w: 0, h: 0 },
    unitPx: 1,
  },
  {
    key: "SAS",
    givens: [
      { kind: "angle", at: "A", value: ALPHA, label: "\\angle A" },
      { kind: "side", at: "A", value: SIDE_B, label: "AC" },
    ],
    solutions: [TARGET],
    twoTriangles: false,
    allowBelow: false,
    extent: { x0: -3.4, x1: 3.4, y0: -2.6, y1: 2.2 },
    band: { cx: 0, cy: 0, w: 0, h: 0 },
    unitPx: 1,
  },
  {
    key: "ASA",
    givens: [
      { kind: "angle", at: "A", value: ALPHA, label: "\\angle A" },
      { kind: "angle", at: "B", value: BETA, label: "\\angle B" },
    ],
    solutions: [TARGET],
    twoTriangles: false,
    allowBelow: false,
    extent: { x0: -3.4, x1: 3.4, y0: -2.6, y1: 2.2 },
    band: { cx: 0, cy: 0, w: 0, h: 0 },
    unitPx: 1,
  },
  {
    key: "SSA",
    givens: [
      { kind: "angle", at: "A", value: SSA_ALPHA, label: "\\angle A" },
      { kind: "side", at: "B", value: SSA_SIDE_A, label: "BC" },
    ],
    solutions: ssaSolutions(),
    twoTriangles: true,
    allowBelow: false,
    extent: { x0: -3.4, x1: 3.4, y0: -2.6, y1: 2.2 },
    band: { cx: 0, cy: 0, w: 0, h: 0 },
    unitPx: 1,
  },
];

// --- layout ----------------------------------------------------------------

function layout(): void {
  const dpr = window.devicePixelRatio || 1;
  W = canvas.clientWidth;
  H = canvas.clientHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const area = { x: 0, y: TOP_MARGIN, w: W, h: H - TOP_MARGIN };
  grid(cells.length, area, EXTENT, ROOM).cells.forEach((band, i) => {
    const cell = cells[i];
    const ex = cell.extent;
    cell.band = band;
    cell.unitPx = Math.max(
      1,
      Math.min(
        (band.w * 0.92) / (ex.x1 - ex.x0),
        (band.h * 0.86) / (ex.y1 - ex.y0),
        (band.w - 2 * ROOM.px) / (ex.x1 - ex.x0),
        (band.h - 2 * ROOM.px) / (ex.y1 - ex.y0),
      ),
    );
  });
}

function toScreen(cell: Cell, p: Vec): Vec {
  const ex = cell.extent;
  return {
    x: cell.band.cx + (p.x - (ex.x0 + ex.x1) / 2) * cell.unitPx,
    y: cell.band.cy + (p.y - (ex.y0 + ex.y1) / 2) * cell.unitPx,
  };
}

// --- rendering -------------------------------------------------------------

function render(): void {
  ctx.clearRect(0, 0, W, H);
  for (const cell of cells) renderCell(cell);
}

function renderCell(cell: Cell): void {
  const sA = toScreen(cell, A);
  const sB = toScreen(cell, B);
  const verdictColor = cell.twoTriangles ? DANGER : OK;

  // Dashed loci of the givens, under everything.
  for (const g of cell.givens) {
    const v = vertex(g.at);
    if (g.kind === "side") {
      dashCircle(toScreen(cell, v), g.value * cell.unitPx, rgba(LOCUS, 0.5));
    } else {
      const d = rayDir(g.at, g.value);
      const far = toScreen(cell, { x: v.x + d.x * 8, y: v.y + d.y * 8 });
      dashLine(toScreen(cell, v), far, rgba(LOCUS, 0.5));
      drawAngleArc(cell, v, g.value);
    }
  }

  // The mirror (SSS) as a ghost; SSA's second triangle is drawn in full below.
  if (!cell.twoTriangles && cell.solutions.length > 1) {
    const sO = toScreen(cell, cell.solutions[1]);
    ctx.setLineDash([5, 6]);
    strokeSegment(sA, sO, rgba(EDGE, 0.55), 2);
    strokeSegment(sO, sB, rgba(EDGE, 0.55), 2);
    ctx.setLineDash([]);
    ctx.textBaseline = "middle";
    ctx.fillStyle = rgba(EDGE, 0.7);
    fillFitted(ctx, "the mirror — same triangle, flipped", sO.x, sO.y + 16, cell.band.w - 16, {
      font: (px) => `500 ${px}px ui-sans-serif, system-ui, sans-serif`,
      size: 11,
      min: 9,
    });
  }

  // The base AB (always given), and each triangle the givens allow.
  strokeSegment(sA, sB, EDGE, 4);
  const triangles = cell.twoTriangles ? cell.solutions : cell.solutions.slice(0, 1);
  triangles.forEach((sol, i) => {
    const sC = toScreen(cell, sol);
    ctx.beginPath();
    ctx.moveTo(sA.x, sA.y);
    ctx.lineTo(sB.x, sB.y);
    ctx.lineTo(sC.x, sC.y);
    ctx.closePath();
    ctx.fillStyle = rgba(verdictColor, i === 0 ? 0.16 : 0.08);
    ctx.fill();
    strokeSegment(sA, sC, verdictColor, 4);
    strokeSegment(sB, sC, verdictColor, 4);
    ctx.beginPath();
    ctx.arc(sC.x, sC.y, 6, 0, TWO_PI);
    ctx.fillStyle = verdictColor;
    ctx.fill();
  });

  // Vertex labels; SSA names its two spots C and C'.
  ctx.font = "700 12px ui-sans-serif, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(233,240,247,0.6)";
  ctx.fillText("A", sA.x - 14, sA.y + 12);
  ctx.fillText("B", sB.x + 14, sB.y + 12);
  triangles.forEach((sol, i) => {
    const sC = toScreen(cell, sol);
    ctx.fillText(i === 0 ? "C" : "C′", sC.x + (i === 0 ? -16 : 16), sC.y - 12);
  });

  drawKey(cell);
}

/** The cell's name in its top-left corner. */
function drawKey(cell: Cell): void {
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = "700 14px ui-sans-serif, system-ui, sans-serif";
  ctx.fillStyle = cell.twoTriangles ? DANGER : ACCENT;
  ctx.fillText(cell.key, cell.band.cx - cell.band.w / 2 + 14, cell.band.cy - cell.band.h / 2 + 24);
}

// --- formulas ----------------------------------------------------------------

/** Each cell's givens, and what they settle. */
function readouts(): Readout[] {
  return cells.map((cell) =>
    congruenceReadout({
      key: cell.key,
      givens: cell.givens.map((g) => ({ name: g.label, kind: g.kind, value: g.value })),
      twoTriangles: cell.twoTriangles,
    }),
  );
}

/** Small arc + label showing a given angle at its vertex. */
function drawAngleArc(cell: Cell, v: Vec, degrees: number): void {
  const s = toScreen(cell, v);
  const r = 0.62 * cell.unitPx;
  // Interior sweep, in canvas angles (y down): at A the angle opens from the
  // base (0) up to −θ; at B from the base (π) on to π + θ.
  const atA = v.x === A.x;
  const start = atA ? -degrees * DEG : Math.PI;
  const end = atA ? 0 : Math.PI + degrees * DEG;
  ctx.beginPath();
  ctx.arc(s.x, s.y, r, start, end);
  ctx.lineWidth = 2;
  ctx.strokeStyle = rgba(LOCUS, 0.8);
  ctx.stroke();
  const mid = (start + end) / 2;
  ctx.font = "600 11px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = LOCUS;
  ctx.fillText(`${degrees.toFixed(0)}°`, s.x + Math.cos(mid) * (r + 16), s.y + Math.sin(mid) * (r + 12));
}

// --- shared strokes & chrome ----------------------------------------------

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

function dashCircle(c: Vec, r: number, color: string): void {
  ctx.beginPath();
  ctx.arc(c.x, c.y, r, 0, TWO_PI);
  ctx.setLineDash([4, 6]);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.setLineDash([]);
}

function dashLine(p: Vec, q: Vec, color: string): void {
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
  ctx.lineTo(q.x, q.y);
  ctx.setLineDash([4, 6]);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.setLineDash([]);
}

// --- loop ------------------------------------------------------------------

function frame(): void {
  render();
  showFormulas(readouts());
  requestAnimationFrame(frame);
}

window.addEventListener("resize", layout);
layout();
startWebcam(video);
requestAnimationFrame(frame);
