// Sums that settle. The partial sums of a + ar + ar² + ⋯ are a(1 − rⁿ)/(1 − r).
// When −1 < r < 1, rⁿ shrinks to 0 and the sums close in on a/(1 − r), the
// dashed gold line: from below for positive r, from both sides in turn for
// negative r. When |r| ≥ 1 the terms do not shrink and the sums never settle.

import { C } from "../draw.ts";
import { fmt, type Vec } from "../geo.ts";
import { num } from "../kit/sequences.ts";
import { lesson, term, type Readout } from "../scene.ts";
import ballBounceTotalImage from "../../images/ball-bounce-total.svg";

const SUMS = C.cyan;
const GOLD = C.gold;
/** How many partial sums are plotted. */
const COUNT = 12;

export default lesson((s) => {
  const first = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 3.4, min: 0.5, max: 3, value: 1, step: 0.5, format: (v) => num(v, 1) });
  const ratio = s.slider({ label: "r =", at: { x: 1.6, y: -4.3 }, width: 3.4, min: -0.9, max: 1.1, value: 0.5, step: 0.1, format: (v) => num(v, 1) });

  const settles = (): boolean => Math.abs(ratio.value) < 1 - 1e-9;
  const partial = (k: number): number => {
    const [a, r] = [first.value, ratio.value];
    return Math.abs(1 - r) < 1e-9 ? a * k : (a * (1 - r ** k)) / (1 - r);
  };

  return {
    idea: {
      title: "Sums that settle",
      text: "The first $n$ terms of $a + ar + ar^2 + \\cdots$ add up to $\\frac{a(1 - r^n)}{1 - r}$. When $-1 < r < 1$, $r^n$ shrinks towards $0$, so these sums close in on $\\frac{a}{1 - r}$, the dashed gold line: from below when $r$ is positive, and from both sides in turn when it is negative. That limit is the sum of the infinite series. When $|r| \\ge 1$ the terms never shrink and the sums never settle, so the series has no sum.",
    },

    draw(g) {
      const [a, r] = [first.value, ratio.value];
      const sums = Array.from({ length: COUNT }, (_, k) => partial(k + 1));
      const limit = a / (1 - r);
      const vals = [0, ...sums, ...(settles() ? [limit] : [])];
      const [lo, hi] = [Math.min(...vals), Math.max(...vals)];
      const uy = 6 / Math.max(hi - lo, 1);
      const ux = 12.4 / COUNT;
      const at = (k: number, v: number): Vec => ({ x: -6.4 + k * ux, y: -2.8 + (v - lo) * uy });
      g.segment(at(0, 0), at(COUNT + 0.4, 0), { color: C.dim, width: 1.5 });
      g.segment(at(0, lo), at(0, hi), { color: C.dim, width: 1.5 });
      g.label(at(0, 0), "0", { color: C.dim, size: 12, dx: -10 });
      g.label(at(COUNT + 0.4, 0), "terms", { color: C.dim, size: 12, dy: -14, align: "right" });
      if (settles()) {
        g.segment(at(0, limit), at(COUNT + 0.4, limit), { color: GOLD, width: 2, dash: [6, 5], term: "limit" });
        g.label(at(COUNT + 0.4, limit), `a/(1 − r) = ${num(limit)}`, { color: GOLD, size: 14, bold: true, dy: 12, align: "right" });
      }
      sums.forEach((v, k) => {
        if (k > 0) g.segment(at(k, sums[k - 1]), at(k + 1, v), { color: SUMS, width: 1.5, alpha: 0.6 });
        g.point(at(k + 1, v), { color: SUMS, r: 5 });
      });
      g.label({ x: -6.2, y: 4.3 }, settles() ? `r = ${num(r, 1)}: the sums close in` : `r = ${num(r, 1)}: no sum, the terms do not shrink`, {
        color: settles() ? C.ink : C.red,
        size: 16,
        bold: true,
        align: "left",
      });
    },

    readout() {
      const rows: Readout[] = [
        { label: `First ${COUNT} terms`, tex: `S_{${COUNT}} = ${fmt(partial(COUNT), 4)}` },
        { label: "Ratio", tex: settles() ? `|r| = ${fmt(Math.abs(ratio.value))} < 1` : `|r| = ${fmt(Math.abs(ratio.value))} \\ge 1`, tone: settles() ? "good" : "warn" },
      ];
      return rows;
    },

    key() {
      const [a, r] = [first.value, ratio.value];
      if (!settles()) return { label: "Sum to infinity", tex: "\\text{none: the terms do not shrink}", tone: "warn" };
      return { label: "Sum to infinity", tex: `\\frac{a}{1 - r} = \\frac{${fmt(a)}}{1 - (${fmt(r)})} = ${term("limit", fmt(a / (1 - r), 4))}` };
    },

    likes: [
      {
        title: "Sharing a cake by quarters",
        text: "Cut a cake in quarters and give one each to three friends, keeping the fourth. Cut that in quarters and do it again, and again. Each friend ends up with a third of the cake: $\\frac{1}{4} + \\frac{1}{16} + \\cdots = \\frac{1/4}{1 - 1/4} = \\frac{1}{3}$.",
      },
    ],

    uses: [
      {
        title: "A bouncing ball",
        text: "A ball dropped from 2 m bounces back to three quarters of its height each time. It falls 2 m, then goes up and down $1.5 + 1.125 + \\cdots$ metres twice over, so it travels $2 + 2 \\cdot \\frac{1.5}{1 - 0.75} = 2 + 12 = 14$ m in all before it comes to rest, though it bounces forever in the sums.",
        tags: ["sport", "nature"],
        image: {
          src: ballBounceTotalImage,
          caption: "Dropped from 2 m and bouncing to three quarters of each height, a ball travels 2 + 2 × 1.5 ÷ (1 − 0.75) = 14 m in all.",
          alt: "The path of a ball bouncing to lower and lower heights, 2 m, 1.5 m, 1.125 m and less, with its first fall in gold, beside the line 2 + 2 × 1.5 ÷ 0.25 = 14 m.",
        },
      },
    ],
  };
});
