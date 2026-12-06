// Squaring a difference, as an area. The finished figure is a square of side
// a with a strip b wide along its top and another along its side; what is
// left in the corner is (a − b)². The strips overlap in a b × b corner that
// two strips both take away, so it is added back once.

import { C, tint } from "../draw.ts";
import type { Vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import squaringNearRoundImage from "../../images/squaring-near-round.svg";
import measurementErrorSquaredImage from "../../images/measurement-error-squared.svg";

const A2 = C.cyan;
const AB = C.violet;
const B2 = C.gold;
const O: Vec = { x: -6.8, y: -2.8 };
/** The longest side, in stage units, the figure may take. */
const ROOM = 6.4;

export default lesson((s) => {
  const a = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 3, max: 8, value: 5, step: 1 });
  const b = s.slider({ label: "b =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 1, max: 2, value: 2, step: 1 });

  return {
    idea: {
      title: "The square of a difference",
      text: "Take a strip $b$ wide off the top of a square of side $a$, and another off its side: the cyan square left in the corner is $(a - b)^2$. Each violet strip is $a$ by $b$, and they overlap in the gold $b \\times b$ corner, which both strips take away, so it is added back once: $(a - b)^2 = a^2 - 2ab + b^2$. It is the square of a sum with $-b$ in place of $b$.",
    },

    draw(g) {
      const [x, y] = [a.value, b.value];
      const u = ROOM / x;
      const at = (p: number, q: number): Vec => ({ x: O.x + p * u, y: O.y + q * u });
      const rect = (p0: number, q0: number, p1: number, q1: number): Vec[] => [at(p0, q0), at(p1, q0), at(p1, q1), at(p0, q1)];
      const side = (p0: number, p1: number, text: string): void => {
        g.label(at((p0 + p1) / 2, 0), text, { color: C.dim, size: 14, bold: true, dy: -18 });
      };

      g.polygon(rect(0, 0, x - y, x - y), { color: A2, fill: tint(A2, 0.3), width: 2, term: "left", feature: "area" });
      g.polygon(rect(0, x - y, x, x), { color: AB, fill: tint(AB, 0.2), width: 2 });
      g.polygon(rect(x - y, 0, x, x), { color: AB, fill: tint(AB, 0.2), width: 2 });
      g.polygon(rect(x - y, x - y, x, x), { color: B2, fill: tint(B2, 0.45), width: 2, term: "corner", feature: "area" });
      g.polygon(rect(0, 0, x, x), { color: C.ink, width: 2.5 });
      g.label(at((x - y) / 2, (x - y) / 2), "(a − b)²", { color: A2, size: 16, bold: true });
      g.label(at((x - y) / 2, x - y / 2), "ab", { color: AB, size: 15, bold: true });
      g.label(at(x - y / 2, (x - y) / 2), "ab", { color: AB, size: 15, bold: true });
      g.label(at(x - y / 2, x - y / 2), "b²", { color: B2, size: 14, bold: true });
      side(0, x - y, "a − b");
      side(x - y, x, "b");
      g.label(at(0, x / 2), "a", { color: C.dim, size: 14, bold: true, dx: -10, align: "right" });
      g.label({ x: 1.2, y: 1.2 }, "(a − b)² = a² − 2ab + b²", { color: C.ink, size: 19, bold: true, align: "left" });
      g.label({ x: 1.2, y: 0.3 }, "the corner b² is taken off twice", { color: B2, size: 14, bold: true, align: "left" });
    },

    readout() {
      const [x, y] = [a.value, b.value];
      return [
        { label: "The big square", tex: `a^2 = ${x}^2 = ${x * x}` },
        { label: "Two strips off", tex: `2ab = 2 \\cdot ${x} \\cdot ${y} = ${2 * x * y}` },
        { label: "Corner back", tex: `b^2 = ${term("corner", String(y * y))}` },
      ];
    },

    key() {
      const [x, y] = [a.value, b.value];
      return { label: "Square of the difference", tex: `(${x} - ${y})^2 = ${x * x} - ${2 * x * y} + ${y * y} = ${term("left", String((x - y) ** 2))}`, tone: "good" };
    },

    likes: [
      {
        title: "Trimming a lawn",
        text: "Cut a 1 m strip off two sides of a 6 m square lawn and 25 m² is left, not $36 - 6 - 6 = 24$. The two strips share a 1 m square corner, and taking both off removes that corner twice, so 1 m² goes back.",
      },
    ],

    uses: [
      {
        title: "Squaring in your head",
        text: "Round up to an easy number and take the difference: $49^2 = (50 - 1)^2 = 2500 - 100 + 1 = 2401$, and $98^2 = (100 - 2)^2 = 10\\,000 - 400 + 4 = 9604$. Market traders and quiz players square numbers near a round one this way.",
        tags: ["trade-tricks"],
        image: {
          src: squaringNearRoundImage,
          caption: "A 50 by 50 square loses two strips of 50 to leave 49 squared, and the corner they share was taken twice, so 2500 − 100 + 1 = 2401.",
          alt: "A square of side 50 with a 49² square inside it, two thin gold dashed strips along the top and right and their shared corner in stronger gold, beside the sum 2500 − 100 + 1 = 2401.",
        },
      },
      {
        title: "How far off a measurement is",
        text: "Quality inspectors score a part by the square of its error, $(m - t)^2$ for a measurement $m$ and a target $t$. Expanding it as $m^2 - 2mt + t^2$ lets a machine add up the scores of thousands of parts from running totals of $m$ and $m^2$ alone.",
        tags: ["machines"],
        image: {
          src: measurementErrorSquaredImage,
          caption: "A rod measured at m overshoots its target t, and its score is the area of the square built on that overshoot, (m − t)².",
          alt: "A grey rod lying on a ruler, a green line at the target t and a dashed line at the rod's end m, with a gold dashed square labelled (m − t)² standing on the gap between them.",
        },
      },
    ],
  };
});
