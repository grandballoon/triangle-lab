// The binomial theorem. Multiplying out (x + y)^n takes an x or a y from each
// of the n brackets; the products with y taken from k of them are x^(n−k) y^k,
// and there are n choose k of them, so the coefficients of (x + y)^n are row
// n of Pascal's triangle. The finished figure shows the n brackets with one
// such choice lit, and the expansion with the term it makes boxed in gold.

import { C, tint } from "../draw.ts";
import { choose, subsets } from "../kit/counting.ts";
import { sup } from "../kit/powers.ts";
import { lesson, term } from "../scene.ts";
import interestBinomialImage from "../../images/interest-binomial.svg";

const GOLD = C.gold;
const X = C.cyan;
const Y = C.pink;

/** The term C x^a y^b of (x + y)^n, as TeX. */
function texTerm(coefficient: number, a: number, b: number): string {
  const power = (v: string, e: number): string => (e === 0 ? "" : e === 1 ? v : `${v}^{${e}}`);
  const body = power("x", a) + power("y", b);
  if (body === "") return String(coefficient);
  return coefficient === 1 ? body : `${coefficient}${body}`;
}

/** The same term as plain text for the figure. */
function plainTerm(coefficient: number, a: number, b: number): string {
  const power = (v: string, e: number): string => (e === 0 ? "" : e === 1 ? v : `${v}${sup(e)}`);
  const body = power("x", a) + power("y", b);
  if (body === "") return String(coefficient);
  return coefficient === 1 ? body : `${coefficient}${body}`;
}

export default lesson((s) => {
  const n = s.slider({ label: "power n =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 1, max: 6, value: 4, step: 1 });
  const k = s.slider({ label: "y taken k =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 0, max: 6, value: 2, step: 1 });
  const nk = (): [number, number] => [n.value, Math.min(k.value, n.value)];

  return {
    idea: {
      title: "The binomial theorem",
      text: "Multiplying out $(x + y)^n$ takes an $x$ or a $y$ from each of the $n$ brackets, as lit above. The products with $y$ taken from $k$ brackets are all $x^{n-k}y^k$, and there are $\\binom{n}{k}$ ways to choose those brackets, so that is the coefficient of the gold term. So $(x + y)^n = \\sum_{k=0}^{n} \\binom{n}{k} x^{n-k} y^k$, with row $n$ of Pascal's triangle as its coefficients.",
    },

    draw(g, f) {
      // The slider can reach past n; bring it back so it shows the k drawn.
      if (k.value > n.value) k.value = n.value;
      const [N, K] = nk();
      const ways = subsets(
        Array.from({ length: N }, (_, i) => i),
        K,
      );
      // One of the ways to take y from k brackets at a time, changing every few seconds.
      const pick = ways[Math.floor(f.time / 1.4) % ways.length];

      // The n brackets, each with the letter taken from it lit.
      const width = 1.9;
      const x0 = (-(N - 1) * width) / 2;
      for (let i = 0; i < N; i++) {
        const c = { x: x0 + i * width, y: 2.9 };
        const y = pick.includes(i);
        g.label({ x: c.x - 0.8, y: c.y }, "(", { color: C.dim, size: 26 });
        g.label({ x: c.x + 0.8, y: c.y }, ")", { color: C.dim, size: 26 });
        g.label({ x: c.x, y: c.y }, "+", { color: C.dim, size: 18 });
        for (const [dx, letter, color, lit] of [
          [-0.45, "x", X, !y],
          [0.45, "y", Y, y],
        ] as const) {
          const p = { x: c.x + dx, y: c.y };
          if (lit) g.circle(p, 0.3, { color, fill: tint(color, 0.25), width: 2 });
          g.label(p, letter, { color: lit ? color : C.dim, size: 20, bold: true, alpha: lit ? 1 : 0.5 });
        }
      }
      g.label({ x: 0, y: 1.6 }, `y from ${K} of ${N} brackets: C(${N}, ${K}) = ${choose(N, K)} ways`, {
        color: GOLD,
        size: 16,
        bold: true,
        term: "ways",
      });

      // The expansion, with the term those choices make boxed.
      const terms = Array.from({ length: N + 1 }, (_, j) => plainTerm(choose(N, j), N - j, j));
      const pitch = Math.min(2.2, 15 / (N + 1));
      const left = (-N * pitch) / 2;
      terms.forEach((t, j) => {
        const p = { x: left + j * pitch, y: -0.4 };
        if (j === K) {
          g.polygon(
            [
              { x: p.x - pitch * 0.45, y: p.y + 0.45 },
              { x: p.x + pitch * 0.45, y: p.y + 0.45 },
              { x: p.x + pitch * 0.45, y: p.y - 0.45 },
              { x: p.x - pitch * 0.45, y: p.y - 0.45 },
            ],
            { color: GOLD, fill: tint(GOLD, 0.14), width: 2, term: "ways" },
          );
        }
        g.label(p, t, { color: j === K ? GOLD : C.ink, size: 16, bold: true });
        if (j > 0) g.label({ x: p.x - pitch / 2, y: p.y }, "+", { color: C.dim, size: 15 });
      });
      g.label({ x: 0, y: -1.6 }, `(x + y)${sup(N)}: coefficients from row ${N} of Pascal's triangle`, { color: C.dim, size: 14, bold: true });
    },

    readout() {
      const [N] = nk();
      const terms = Array.from({ length: N + 1 }, (_, j) => texTerm(choose(N, j), N - j, j));
      return [{ label: "Expansion", tex: `(x + y)^{${N}} = ${terms.join(" + ")}` }];
    },

    key() {
      const [N, K] = nk();
      return { label: "Coefficient", tex: `\\binom{${N}}{${K}} = ${term("ways", `${choose(N, K)}`)}` };
    },

    likes: [
      {
        title: "Filling a lunch box",
        text: "Packing four lunch boxes, each with either a sandwich or a wrap, the boxes with exactly two wraps are counted by choosing which two boxes get them: six ways. Writing every packing out and grouping the alike ones is all that multiplying out $(s + w)^4$ does.",
      },
      {
        title: "Tossing coins",
        text: "Toss four coins and the 16 ways they can land split by the number of heads as 1, 4, 6, 4, 1. Those are the coefficients of $(t + h)^4$, one bracket per coin, with $h$ taken from the coins that land heads.",
      },
    ],

    uses: [
      {
        title: "Estimating compound interest",
        text: "Money growing 5% a year for 10 years is multiplied by $(1 + 0.05)^{10}$. The binomial theorem gives $1 + 10(0.05) + 45(0.05)^2 + 120(0.05)^3 + \\cdots \\approx 1 + 0.5 + 0.1125 + 0.015 = 1.6275$, close to the true 1.6289, and the first two terms alone are simple interest.",
        tags: ["money"],
        image: {
          src: interestBinomialImage,
          caption: "(1 + 0.05)¹⁰ ≈ 1 + 0.5 + 0.1125 + 0.015 = 1.6275 from the first four terms; the true value is 1.6289.",
          alt: "A bar of 1 plus three gold pieces 0.5, 0.1125 and 0.015 adding to 1.6275, beside the coefficients 1, 10, 45, 120 from row 10 of Pascal's triangle.",
        },
      },
    ],
  };
});
