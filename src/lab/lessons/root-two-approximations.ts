// Closing in on √2. No fraction equals √2, but the fractions 1/1, 3/2, 7/5,
// 17/12, …, each p/q followed by (p + 2q)/(p + q), miss it by the least
// whole numbers allow: p² − 2q² = ±1, landing on alternate sides. The
// finished figure marks the first few on a number line round √2 and lists
// them all with their misses, the picked one ringed in gold.

import { C } from "../draw.ts";
import { fmt } from "../geo.ts";
import { sup } from "../kit/powers.ts";
import { lesson, term } from "../scene.ts";
import diagonalBraceRulerImage from "../../images/diagonal-brace-ruler.svg";
import fireAltarDiagonalImage from "../../images/fire-altar-diagonal.svg";

const ABOVE = C.violet;
const BELOW = C.cyan;
const PICK = C.gold;
const ROOT2 = Math.SQRT2;

/** The fractions 1/1, 3/2, 7/5, …, each p/q followed by (p + 2q)/(p + q). */
const PELL: [number, number][] = [[1, 1]];
while (PELL.length < 7) {
  const [a, b] = PELL[PELL.length - 1];
  PELL.push([a + 2 * b, a + b]);
}

/** How far a/b misses √2, as text such as 2.5 × 10⁻³. */
const off = (a: number, b: number): string => {
  const [mantissa, power] = Math.abs(a / b - ROOT2).toExponential(1).split("e-");
  return `${mantissa} × 10⁻${sup(Number(power))}`;
};

export default lesson((s) => {
  const k = s.slider({
    label: "fraction:",
    at: { x: -7.6, y: -4.3 },
    width: 3.6,
    min: 1,
    max: PELL.length,
    value: 3,
    step: 1,
    format: (v) => PELL[Math.round(v) - 1].join("/"),
  });

  const picked = () => {
    const [p, q] = PELL[k.value - 1];
    return { p, q, miss: p * p - 2 * q * q };
  };

  return {
    idea: {
      title: "Fractions closing in on √2",
      text: "No fraction equals $\\sqrt{2}$, but some come very close. Each fraction $\\frac{p}{q}$ here leads to the next, $\\frac{p + 2q}{p + q}$: $\\frac{1}{1}, \\frac{3}{2}, \\frac{7}{5}, \\frac{17}{12}, \\frac{41}{29}, \\ldots$, landing on alternate sides of $\\sqrt{2}$, each about six times closer than the last. Their squares miss twice the square of the denominator by just $p^2 - 2q^2 = \\pm 1$, the least whole numbers allow, since the miss is never 0.",
    },

    draw(g) {
      const { p } = picked();

      // The first few fractions on a line from 1 to 1.5, round √2.
      const lo = 0.95;
      const hi = 1.55;
      const L = { x0: -7.2, x1: 7.2, y: 3.4 };
      const X = (v: number): number => L.x0 + ((v - lo) / (hi - lo)) * (L.x1 - L.x0);
      g.segment({ x: L.x0, y: L.y }, { x: L.x1, y: L.y }, { color: C.dim, width: 1.5 });
      for (const v of [1, 1.1, 1.2, 1.3, 1.4, 1.5]) {
        g.segment({ x: X(v), y: L.y - 0.1 }, { x: X(v), y: L.y + 0.1 }, { color: C.dim, width: 1.5 });
        g.label({ x: X(v), y: L.y }, fmt(v, 1), { color: C.dim, size: 11, dy: -16 });
      }
      g.segment({ x: X(ROOT2), y: L.y - 0.4 }, { x: X(ROOT2), y: L.y + 0.5 }, { color: PICK, width: 2 });
      g.label({ x: X(ROOT2), y: L.y + 0.5 }, "√2", { color: PICK, size: 14, bold: true, dy: 14 });

      PELL.forEach(([a, b], i) => {
        const color = a * a - 2 * b * b > 0 ? ABOVE : BELOW;
        const lit = a === p;
        if (i < 4) {
          g.point({ x: X(a / b), y: L.y }, { color: lit ? PICK : color, r: lit ? 8 : 6 });
          g.label({ x: X(a / b), y: L.y }, `${a}/${b}`, { color, size: 12, bold: true, dy: i % 2 ? 26 : -32 });
        }
        const y = 1.6 - i * 0.62;
        const miss = a * a - 2 * b * b;
        g.label({ x: -7.2, y }, `${a}/${b}`, { color, size: 15, bold: true, align: "left" });
        g.label({ x: -4.6, y }, fmt(a / b, 8), { color: C.ink, size: 15, bold: true, align: "left" });
        g.label({ x: -0.8, y }, `${a}² − 2·${b}² = ${miss > 0 ? "+" : "−"}1`, { color: lit ? PICK : C.dim, size: 14, bold: true, align: "left", term: lit ? "miss" : undefined });
        g.label({ x: 4.0, y }, `off by ${off(a, b)}`, { color: C.dim, size: 13, align: "left" });
        if (lit) g.polygon([{ x: -7.4, y: y - 0.28 }, { x: 7.4, y: y - 0.28 }, { x: 7.4, y: y + 0.28 }, { x: -7.4, y: y + 0.28 }], { color: PICK, width: 2 });
      });
    },

    readout() {
      const { p, q } = picked();
      return [
        { label: "Fraction and root", tex: `\\frac{${p}}{${q}} \\approx ${fmt(p / q, 8)},\\quad \\sqrt{2} \\approx 1.41421356`, tone: "dim" },
        { label: "Next", tex: `\\frac{${p} + 2 \\cdot ${q}}{${p} + ${q}} = \\frac{${p + 2 * q}}{${p + q}}` },
      ];
    },

    key() {
      const { p, q, miss } = picked();
      return { label: "The miss", tex: `${p}^2 - 2 \\cdot ${q}^2 = ${term("miss", String(miss))}`, tone: "good" };
    },

    likes: [
      {
        title: "Paper sizes",
        text: "A sheet of A4 paper is about 210 by 297 mm, and $\\frac{297}{210} \\approx 1.414$: the A sizes are cut so that halving a sheet keeps its shape, which needs a ratio of $\\sqrt{2}$. Whole millimetres can only come near it, just as whole numbers $p$ and $q$ can.",
      },
      {
        title: "Tuning by ear",
        text: "A tuner who nudges a string higher, then lower, then higher again, each time by less, homes in on the note without ever landing on it exactly. The fractions here do the same round $\\sqrt{2}$, overshooting and undershooting by less each time.",
      },
    ],

    uses: [
      {
        title: "Cutting a diagonal brace",
        text: "A brace across a square frame is $\\sqrt{2}$ times its side. A woodworker with a ruler in whole units can use $\\frac{7}{5}$: a 5-unit square takes a 7-unit brace, about 1% short. With $\\frac{17}{12}$, a 12-inch square takes a 17-inch brace, off by about a thirtieth of an inch, close enough for most joints.",
        tags: ["carpentry"],
        image: {
          src: diagonalBraceRulerImage,
          caption: "A 5 by 5 square frame takes a brace of about 7, because 7/5 = 1.4 is close to √2; 17/12 is closer still.",
          alt: "A square wooden frame with sides ruled 5 and a gold diagonal brace marked 7, beside 7/5 = 1.4, 17/12 ≈ 1.417 and √2 ≈ 1.414.",
        },
      },
      {
        title: "Building altars to measure",
        text: "The Sulba Sutras, rule books for building fire altars in ancient India, give the diagonal of a square as its side times $1 + \\frac{1}{3} + \\frac{1}{3 \\cdot 4} - \\frac{1}{3 \\cdot 4 \\cdot 34} = \\frac{577}{408}$. That fraction is the next one after the last in this list, and $577^2 - 2 \\cdot 408^2 = 1$: it misses $\\sqrt{2}$ by about two millionths.",
        tags: ["building"],
        image: {
          src: fireAltarDiagonalImage,
          caption: "A cord pegged across a square brick altar measures its diagonal, which the Sulba Sutras give as the side times 577/408, a fraction with 577² − 2 · 408² = 1.",
          alt: "A square altar of bricks seen from above with a small fire and a gold cord pegged corner to corner, next to the text diagonal = side × 577/408 and 577² − 2 · 408² = 1.",
        },
      },
    ],
  };
});
