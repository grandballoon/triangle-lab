// Splitting a Σ. Because adding can be done in any order, a sum splits term
// by term and constants come out: Σ(c·aₖ + d) = c·Σaₖ + d·n. The finished
// figure writes each term c·aₖ + d as two cards, one above the other: the
// top row adds up to c times Σaₖ, the bottom row of d's to d times the
// number of terms, and the two totals make the whole sum.

import { C, tint, type Draw } from "../draw.ts";
import type { Vec } from "../geo.ts";
import { num } from "../kit/sequences.ts";
import { lesson, term as mark, type Readout } from "../scene.ts";
import dailyWageAllowanceImage from "../../images/daily-wage-allowance.svg";

const TOP = C.orange;
const BOTTOM = C.violet;
const GOLD = C.gold;

const TERMS = ["k", "k²"] as const;
type Term = (typeof TERMS)[number];
const value = (t: Term, k: number): number => (t === "k" ? k : k * k);
const tex = (t: Term): string => (t === "k" ? "k" : "k^2");

function card(g: Draw, c: Vec, size: number, text: string, color: string): void {
  const h = size / 2;
  g.polygon([{ x: c.x - h, y: c.y - h }, { x: c.x + h, y: c.y - h }, { x: c.x + h, y: c.y + h }, { x: c.x - h, y: c.y + h }], { color, fill: tint(color, 0.22), width: 2 });
  g.label(c, text, { color: C.ink, size: 15, bold: true });
}

export default lesson((s) => {
  const term = s.choice("aₖ =", TERMS, "k");
  const times = s.slider({ label: "c =", at: { x: -7.6, y: -4.3 }, width: 2.8, min: 1, max: 4, value: 3, step: 1 });
  const plus = s.slider({ label: "d =", at: { x: -3.8, y: -4.3 }, width: 2.8, min: 0, max: 5, value: 2, step: 1 });
  const count = s.slider({ label: "n =", at: { x: 0, y: -4.3 }, width: 2.8, min: 1, max: 8, value: 4, step: 1 });

  const parts = (): { c: number; d: number; n: number; base: number; whole: number } => {
    const [c, d, n] = [times.value, plus.value, count.value];
    let base = 0;
    for (let k = 1; k <= n; k++) base += value(term.value, k);
    return { c, d, n, base, whole: c * base + d * n };
  };

  return {
    idea: {
      title: "A sum splits term by term",
      text: "Adding can be done in any order, so a sum splits term by term and a constant factor comes out: $\\sum (a_k + b_k) = \\sum a_k + \\sum b_k$ and $\\sum c\\,a_k = c \\sum a_k$. Adding the same $d$ once for each of $n$ terms gives $dn$. So each term $c\\,a_k + d$ is two cards, and $\\sum_{k=1}^{n} (c\\,a_k + d) = c \\sum_{k=1}^{n} a_k + dn$: the top row's total plus the bottom row's.",
    },

    draw(g) {
      const { c, d, n, base, whole } = parts();
      const w = Math.min(1.5, 11 / n);
      const size = w * 0.8;
      const x0 = -7.2 + w / 2;
      const [yTop, yBottom] = [2.2, 0.4];
      for (let k = 1; k <= n; k++) {
        const x = x0 + (k - 1) * w;
        card(g, { x, y: yTop }, size, num(c * value(term.value, k)), TOP);
        card(g, { x, y: yBottom }, size, num(d), BOTTOM);
        g.label({ x, y: yTop + size / 2 }, `k=${k}`, { color: C.dim, size: 12, bold: true, dy: 11 });
      }
      const right = x0 + (n - 0.5) * w + 0.3;
      g.label({ x: right, y: yTop }, `→ ${c} × ${num(base)} = ${num(c * base)}`, { color: TOP, size: 16, bold: true, align: "left" });
      g.label({ x: right, y: yBottom }, `→ ${n} × ${d} = ${num(d * n)}`, { color: BOTTOM, size: 16, bold: true, align: "left" });
      g.label({ x: -7.2, y: -1.4 }, `whole sum: ${num(c * base)} + ${num(d * n)} = ${num(whole)}`, { color: GOLD, size: 18, bold: true, align: "left", term: "whole" });
    },

    readout() {
      const { c, d, n, base } = parts();
      const t = tex(term.value);
      const rows: Readout[] = [
        { label: "Top row", tex: `\\sum_{k=1}^{${n}} ${c}${t} = ${c} \\cdot ${base} = ${c * base}` },
        { label: "Bottom row", tex: `\\sum_{k=1}^{${n}} ${d} = ${n} \\cdot ${d} = ${n * d}` },
      ];
      return rows;
    },

    key() {
      const { c, d, n, whole } = parts();
      return { label: "The whole sum", tex: `\\sum_{k=1}^{${n}} (${c}${tex(term.value)} + ${d}) = ${mark("whole", String(whole))}` };
    },

    likes: [
      {
        title: "A round of drinks with a tip",
        text: "Each of five friends orders a drink and adds a 1 tip. The bill is the drinks' prices added up, plus 5 in tips: the tips can be counted on their own, one for each friend, however the drinks are priced.",
      },
    ],

    uses: [
      {
        title: "Wages with a daily allowance",
        text: "A worker paid 15 an hour plus a 10 travel allowance each day earns $\\sum (15h_k + 10) = 15 \\sum h_k + 10n$ over $n$ days with $h_k$ hours on day $k$. The payroll adds up the hours once and multiplies, rather than working out each day's pay.",
        tags: ["money"],
        image: {
          src: dailyWageAllowanceImage,
          caption: "Each day's pay is hours times 15 plus 10, so the week's pay splits into 15 times all 34 hours plus 5 allowances of 10.",
          alt: "Five columns of hour blocks for 8, 6, 7, 8 and 5 hours, each topped by a gold allowance block of 10, beside 5 × 10 + 15 × 34 h.",
        },
      },
    ],
  };
});
