// The Fibonacci numbers. A rule may reach two terms back: F₁ = F₂ = 1 and
// Fₙ₊₁ = Fₙ + Fₙ₋₁. The finished figure lays the first n numbers out on
// cards, and under each the ratio to the one before, which closes in on the
// golden ratio φ = (1 + √5)/2 ≈ 1.618, the positive root of x² = x + 1.

import { C, tint } from "../draw.ts";
import { fmt } from "../geo.ts";
import { num, sub } from "../kit/sequences.ts";
import { lesson, term, type Readout } from "../scene.ts";
import stairClimbWaysImage from "../../images/stair-climb-ways.svg";

const CARD = C.cyan;
const GOLD = C.gold;
const PHI = (1 + Math.sqrt(5)) / 2;

/** The first n Fibonacci numbers. */
const fibonacci = (n: number): number[] => {
  const out = [1, 1];
  while (out.length < n) out.push(out[out.length - 1] + out[out.length - 2]);
  return out.slice(0, n);
};

export default lesson((s) => {
  const count = s.slider({ label: "n =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 3, max: 12, value: 10, step: 1 });

  return {
    idea: {
      title: "Each the sum of the two before",
      text: "The Fibonacci numbers start $F_1 = F_2 = 1$ and go on by $F_{n+1} = F_n + F_{n-1}$: $1, 1, 2, 3, 5, 8, 13, 21, \\ldots$, each card the sum of the two before it. Under each card is its ratio to the one before, $\\frac{F_{n+1}}{F_n}$, and these ratios close in on the golden ratio $\\varphi = \\frac{1 + \\sqrt{5}}{2} \\approx 1.618$, the positive root of $x^2 = x + 1$: the rule $F_{n+1} = F_n + F_{n-1}$, divided through by $F_n$, says the ratio is $1$ plus its own reciprocal.",
    },

    draw(g) {
      const fib = fibonacci(count.value);
      const w = 14.4 / 12;
      const h = w * 0.4;
      fib.forEach((v, i) => {
        const p = { x: -7.2 + w * (i + 0.5), y: 1.6 };
        g.polygon([{ x: p.x - h, y: p.y - h }, { x: p.x + h, y: p.y - h }, { x: p.x + h, y: p.y + h }, { x: p.x - h, y: p.y + h }], { color: CARD, fill: tint(CARD, 0.22), width: 2 });
        g.label(p, String(v), { color: C.ink, size: 15, bold: true });
        g.label({ x: p.x, y: p.y + h }, `F${sub(i + 1)}`, { color: C.dim, size: 12, bold: true, dy: 11 });
        if (i >= 1) {
          const q = v / fib[i - 1];
          const last = i === fib.length - 1;
          g.label({ x: p.x, y: -0.6 }, num(q, 3), { color: Math.abs(q - PHI) < 0.01 ? GOLD : C.ink, size: 13, bold: true, term: last ? "ratio" : undefined });
        }
      });
      g.label({ x: -7.2, y: -0.6 }, "÷", { color: C.dim, size: 16, bold: true, align: "left" });
      g.label({ x: -7.2, y: 4.3 }, "Fₙ₊₁ = Fₙ + Fₙ₋₁", { color: C.ink, size: 17, bold: true, align: "left" });
      g.label({ x: -7.2, y: -2.2 }, "ratios → φ = (1 + √5)/2 ≈ 1.618", { color: GOLD, size: 17, bold: true, align: "left" });
    },

    readout() {
      const fib = fibonacci(count.value);
      const n = fib.length;
      const rows: Readout[] = [
        { label: "Last card", tex: `F_{${n}} = F_{${n - 1}} + F_{${n - 2}} = ${fib[n - 2]} + ${fib[n - 3] ?? 0} = ${fib[n - 1]}` },
        { label: "Golden ratio", tex: "\\varphi = \\frac{1 + \\sqrt{5}}{2} \\approx 1.618" },
      ];
      return rows;
    },

    key() {
      const fib = fibonacci(count.value);
      const n = fib.length;
      return { label: "Ratio of the last two", tex: `\\frac{F_{${n}}}{F_{${n - 1}}} = \\frac{${fib[n - 1]}}{${fib[n - 2]}} = ${term("ratio", fmt(fib[n - 1] / fib[n - 2], 3))}` };
    },

    likes: [
      {
        title: "Rabbits that breed from their second month",
        text: "Fibonacci's own puzzle: a pair of rabbits breeds a new pair every month from its second month on. The pairs alive next month are all of this month's, plus a newborn pair for every pair that was already alive last month, so each month's count is the sum of the two before.",
      },
    ],

    uses: [
      {
        title: "Climbing stairs",
        text: "Going up stairs one or two at a time, the last move onto stair $n$ is from stair $n - 1$ or stair $n - 2$. So the ways $w_n$ to climb $n$ stairs satisfy $w_n = w_{n-1} + w_{n-2}$, from $w_1 = 1$ and $w_2 = 2$: $1, 2, 3, 5, 8, \\ldots$, and a flight of 10 stairs can be climbed 89 ways.",
        tags: ["building", "home"],
        image: {
          src: stairClimbWaysImage,
          caption: "Climbing 1 or 2 steps at a time, the ways up follow 1, 2, 3, 5, 8, 13, 21, 34, 55, 89: each the sum of the two before.",
          alt: "A flight of ten stairs with the number of ways to reach each step written on it, 1, 2, 3, 5, 8, 13, 21, 34, 55 and 89 in gold on the top step.",
        },
      },
    ],
  };
});
