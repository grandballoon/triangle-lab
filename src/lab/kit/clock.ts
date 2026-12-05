// The clock of m hours the modular-arithmetic lessons share: its face, a
// walk of n steps drawn as a spiral so each lap shows, and the powers of a
// number round it up to their first repeat.

import { C, type Draw } from "../draw.ts";
import { TAU, type Vec } from "../geo.ts";
import { mod } from "./integers.ts";

export const CENTRE = { x: -3.6, y: 0.5 };
export const R = 3.1;

const angle = (k: number, m: number): number => Math.PI / 2 - (k * TAU) / m;

/** Where hour k of a clock of m hours sits, at radius r. */
export const spot = (k: number, m: number, r = R): Vec => ({ x: CENTRE.x + r * Math.cos(angle(k, m)), y: CENTRE.y + r * Math.sin(angle(k, m)) });

/** The clock face of m hours, numbered from 0. */
export function clockFace(g: Draw, m: number): void {
  g.circle(CENTRE, R, { color: C.dim, width: 2 });
  for (let k = 0; k < m; k++) {
    g.point(spot(k, m), { color: C.dim, r: 4 });
    g.label(spot(k, m, R + 0.5), String(k), { color: C.ink, size: 15, bold: true });
  }
}

/** A walk of n steps from hour `from` round a clock of m hours, drawn as a spiral so each lap shows. */
export function walk(g: Draw, m: number, from: number, n: number, color: string, r0: number, term?: string): void {
  if (n === 0) return;
  const pts: Vec[] = [];
  const laps = Math.max(1, n / m);
  const steps = Math.max(24, Math.ceil(n * 8));
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * n;
    const r = r0 - (0.55 * (t / m)) / Math.max(1, laps / 3);
    pts.push(spot(from + t, m, r));
  }
  g.path(pts, { color, width: 2.5, term });
  g.arrow(pts[pts.length - 2], pts[pts.length - 1], { color, width: 2.5 });
}

/** The powers a¹, a², … mod m, up to the first repeat, and where the cycle starts. */
export function cycle(a: number, m: number): { seq: number[]; start: number } {
  const seq: number[] = [];
  let v = mod(a, m);
  while (!seq.includes(v)) {
    seq.push(v);
    v = mod(v * a, m);
  }
  return { seq, start: seq.indexOf(v) };
}
