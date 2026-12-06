// The worked example the set-operation lessons share: U = {1, …, 12}, A the
// even numbers and B the multiples of 3, drawn on the two-circle Venn diagram
// with every number in its region, and any choice of regions shaded gold.

import { C, tint, type Draw } from "../draw.ts";
import type { Vec } from "../geo.ts";
import { patterns, region, VENN2 } from "./venn.ts";

export const A_COL = C.cyan;
export const B_COL = C.pink;
const GOLD = C.gold;

/** Which regions a set keeps: in A or not, in B or not. */
export type Keeps = (a: boolean, b: boolean) => boolean;

export const U = Array.from({ length: 12 }, (_, i) => i + 1);
export const inA = (x: number): boolean => x % 2 === 0;
export const inB = (x: number): boolean => x % 3 === 0;

/** The numbers of U in the regions `keeps` picks. */
export const kept = (keeps: Keeps): number[] => U.filter((x) => keeps(inA(x), inB(x)));

/** A list in braces, or ∅. */
export const braces = (xs: readonly number[]): string => (xs.length ? `{${xs.join(", ")}}` : "∅");

/** The same list in TeX. */
export const texBraces = (xs: readonly number[]): string => (xs.length ? `\\{${xs.join(", ")}\\}` : "\\emptyset");

// The diagram at full size; a smaller copy is the same picture scaled about the origin.
const { box: BOX, discs: DISCS } = VENN2;

/** Where each number sits: four regions, a few spots each. */
const SPOTS: Record<string, Vec[]> = {
  "10": [{ x: -5.9, y: 1.75 }, { x: -6.1, y: 0.85 }, { x: -6.1, y: -0.05 }, { x: -5.9, y: -0.95 }],
  "11": [{ x: -3.35, y: 0.95 }, { x: -3.35, y: -0.15 }],
  "01": [{ x: -0.8, y: 0.95 }, { x: -0.8, y: -0.15 }],
  "00": [{ x: -7.15, y: 3.25 }, { x: 0.45, y: 3.25 }, { x: -7.15, y: -2.3 }, { x: 0.45, y: -2.3 }],
};
const spotKey = (a: boolean, b: boolean): string => `${a ? 1 : 0}${b ? 1 : 0}`;

export interface VennOptions {
  /** Where the diagram's origin goes, and its scale. */
  at?: Vec;
  k?: number;
  /** The shading colour. */
  color?: string;
  /** Print the numbers of U in their regions. */
  numbers?: boolean;
  /** The formula term the shaded regions show. */
  term?: string;
}

/** The Venn diagram of A and B in U, with the regions `keeps` picks shaded. */
export function vennNumbers(g: Draw, keeps: Keeps, o: VennOptions = {}): void {
  const at = o.at ?? { x: 0, y: 0 };
  const k = o.k ?? 1;
  const color = o.color ?? GOLD;
  const map = (p: Vec): Vec => ({ x: at.x + p.x * k, y: at.y + p.y * k });
  for (const m of patterns(2)) {
    if (!keeps(m[0], m[1])) continue;
    g.polygon(region(DISCS, m, BOX).map(map), { color, fill: tint(color, 0.3), stroke: null, term: o.term });
  }
  const box = [
    { x: BOX.x0, y: BOX.y0 },
    { x: BOX.x1, y: BOX.y0 },
    { x: BOX.x1, y: BOX.y1 },
    { x: BOX.x0, y: BOX.y1 },
  ].map(map);
  g.polygon(box, { color: C.dim, width: 1.5 });
  g.circle(map(DISCS[0].c), DISCS[0].r * k, { color: A_COL, width: 2.5 });
  g.circle(map(DISCS[1].c), DISCS[1].r * k, { color: B_COL, width: 2.5 });
  const size = Math.round(18 * Math.sqrt(k));
  g.label(map({ x: -6.3, y: 3.0 }), "A", { color: A_COL, size, bold: true });
  g.label(map({ x: -0.4, y: 3.0 }), "B", { color: B_COL, size, bold: true });
  g.label(map({ x: BOX.x0, y: BOX.y1 }), "U", { color: C.dim, size: size - 2, bold: true, dx: 4, dy: 14, align: "left" });
  if (!o.numbers) return;
  const used: Record<string, number> = {};
  for (const x of U) {
    const id = spotKey(inA(x), inB(x));
    const spot = SPOTS[id][(used[id] = (used[id] ?? -1) + 1)];
    const lit = keeps(inA(x), inB(x));
    g.label(map(spot), String(x), { color: lit ? color : C.ink, size: 17, bold: true });
  }
}
