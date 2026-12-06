// Power sums from a sum and a product. Knowing s = x + y and p = xy, every
// xⁿ + yⁿ follows from the two before it: eₙ = s·eₙ₋₁ − p·eₙ₋₂, starting from
// e₀ = 2 and e₁ = s. The finished figure is the whole ladder of power sums,
// each rung worked out from the two above it.

import { C } from "../draw.ts";
import { fmt } from "../geo.ts";
import { sup } from "../kit/powers.ts";
import { lesson, term } from "../scene.ts";
import goldenPowersWholeImage from "../../images/golden-powers-whole.svg";
import toneChipRecurrenceImage from "../../images/tone-chip-recurrence.svg";

const GOLD = C.gold;
const RUNGS = 9;

/** xⁿ + yⁿ for n = 0 … count − 1, from e₀ = 2, e₁ = s and eₙ = s·eₙ₋₁ − p·eₙ₋₂. */
export function powerSums(s: number, p: number, count: number): number[] {
  const e = [2, s];
  while (e.length < count) e.push(s * e[e.length - 1] - p * e[e.length - 2]);
  return e.slice(0, count);
}

export default lesson((sc) => {
  const s = sc.slider({ label: "x + y =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: -4, max: 6, value: 1, step: 0.5, format: (v) => fmt(v) });
  const p = sc.slider({ label: "xy =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: -4, max: 9, value: -1, step: 0.5, format: (v) => fmt(v) });

  return {
    idea: {
      title: "Power sums from a sum and a product",
      text: "Multiplying $x^{n-1} + y^{n-1}$ by $x + y$ gives $x^n + y^n$ plus the cross terms $xy(x^{n-2} + y^{n-2})$. So each power sum is $s$ times the one before minus $p$ times the one before that: $x^n + y^n = s(x^{n-1} + y^{n-1}) - p(x^{n-2} + y^{n-2})$, starting from $x^0 + y^0 = 2$ and $x + y = s$. Every rung of the ladder comes from the two above it, without ever finding $x$ and $y$.",
    },

    draw(g) {
      const [S, Q] = [s.value, p.value];
      const e = powerSums(S, Q, RUNGS);
      e.forEach((v, n) => {
        const col = n < 5 ? 0 : 1;
        const row = n < 5 ? n : n - 5;
        const how = n === 0 ? "start" : n === 1 ? "= s" : `= ${fmt(S)}·${fmt(e[n - 1], 2)} − ${fmt(Q)}·${fmt(e[n - 2], 2)}`;
        const at = { x: -7.2 + col * 7.6, y: 3.9 - row * 1.1 };
        g.label(at, `x${sup(n)} + y${sup(n)} = ${fmt(v, 2)}`, {
          color: n === RUNGS - 1 ? GOLD : C.ink,
          size: 16,
          bold: true,
          align: "left",
          term: n === RUNGS - 1 ? "last" : undefined,
        });
        g.label(at, how, { color: C.dim, size: 12, dy: -16, align: "left" });
      });
    },

    readout() {
      const [S, Q] = [s.value, p.value];
      return [
        { label: "Squares", tex: `x^2 + y^2 = s^2 - 2p = ${fmt(S * S - 2 * Q, 2)}` },
        { label: "Cubes", tex: `x^3 + y^3 = s^3 - 3ps = ${fmt(S ** 3 - 3 * Q * S, 2)}` },
        Q === 0
          ? { label: "Reciprocals", tex: "xy = 0: \\text{undefined}", tone: "warn" }
          : { label: "Reciprocals", tex: `\\frac{1}{x} + \\frac{1}{y} = \\frac{s}{p} = ${fmt(S / Q, 3)}` },
      ];
    },

    key() {
      const [S, Q] = [s.value, p.value];
      const n = RUNGS - 1;
      return { label: "The last rung", tex: `x^{${n}} + y^{${n}} = ${term("last", fmt(powerSums(S, Q, RUNGS)[n], 2))}` };
    },

    likes: [
      {
        title: "Rabbits from the generation before",
        text: "In the old puzzle, each month's count of rabbit pairs is the last month's plus the month before's. Nobody needs to follow each rabbit: two earlier counts are enough to give the next. Power sums climb the same way, each from the two before it.",
      },
    ],

    uses: [
      {
        title: "Powers of the golden ratio",
        text: "The golden ratio $\\varphi = \\frac{1 + \\sqrt{5}}{2}$ and its partner $\\frac{1 - \\sqrt{5}}{2}$ add to 1 and multiply to $-1$. Their power sums go $2, 1, 3, 4, 7, 11, \\ldots$, each the sum of the two before, so they are always whole numbers. The partner's powers shrink fast, which is why $\\varphi^{10} \\approx 122.99$ is so close to 123.",
        tags: ["art"],
        image: {
          src: goldenPowersWholeImage,
          caption: "The golden ratio φ ≈ 1.618 and its partner −1/φ add to 1 and multiply to −1, so φ¹⁰ + (−1/φ)¹⁰ is the whole number 123, and φ¹⁰ ≈ 122.99.",
          alt: "A golden rectangle cut into a spiral of squares with a gold spiral through them, beside φ ≈ 1.618 and φ¹⁰ ≈ 122.99, and the numbers 2, 1, 3, 4, 7, 11, 18, 29, 47, 76, 123 with the line φ¹⁰ + (−1/φ)¹⁰ = 123.",
        },
      },
      {
        title: "Running totals in a computer",
        text: "Signal-processing chips compute repeated powers of a pair of numbers by keeping only the last two results and applying $e_n = s\\,e_{n-1} - p\\,e_{n-2}$. It is how a cheap chip generates a steady tone: one multiplication and one subtraction per sample, with no powers worked out from scratch.",
        tags: ["computing", "music"],
        image: {
          src: toneChipRecurrenceImage,
          caption: "A chip keeps only the last two samples of a tone in memory and makes each new one from them by the rule shown, one sample after another, out to a speaker.",
          alt: "A chip with two memory slots outlined in gold, a wave drawn as sample dots with the last two boxed and an arrow to the next, a speaker, and the rule eₙ = s·eₙ₋₁ − p·eₙ₋₂.",
        },
      },
    ],
  };
});
