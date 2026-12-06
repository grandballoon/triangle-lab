// Completing the rectangle. xy + ax + by is a rectangle with two strips
// along it, one corner short of the rectangle (x + b)(y + a). Adding the
// corner ab to both sides turns xy + ax + by = c into a product equal to a
// number, and the whole-number solutions come from its factor pairs. The
// finished figure is the completed rectangle beside its solutions.

import { C, tint } from "../draw.ts";
import type { Vec } from "../geo.ts";
import { divisors } from "../kit/integers.ts";
import { lesson, term } from "../scene.ts";
import lensWholeDistancesImage from "../../images/lens-whole-distances.svg";
import parallelResistorsImage from "../../images/parallel-resistors.svg";

const XY = C.cyan;
const AX = C.violet;
const BY = C.pink;
const CORNER = C.gold;
/** The lengths x and y are drawn, in stage units. */
const [X, Y] = [4.4, 2.8];
/** Stage units per unit of a and b. */
const PER = 0.6;

/** The whole-number solutions x, y ≥ 1 of (x + b)(y + a) = n. */
function solutions(a: number, b: number, n: number): [number, number][] {
  return divisors(n)
    .map((d): [number, number] => [d - b, n / d - a])
    .filter(([x, y]) => x >= 1 && y >= 1);
}

export default lesson((s) => {
  const a = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 2.8, min: 1, max: 5, value: 2, step: 1 });
  const b = s.slider({ label: "b =", at: { x: -3.8, y: -4.3 }, width: 2.8, min: 1, max: 5, value: 3, step: 1 });
  const c = s.slider({ label: "c =", at: { x: 0, y: -4.3 }, width: 2.8, min: 1, max: 40, value: 30, step: 1 });

  return {
    idea: {
      title: "Completing the rectangle",
      text: "Drawn as areas, $xy + ax + by$ is a rectangle $x$ by $y$ with a strip $a$ tall along its top and a strip $b$ wide down its side: a larger rectangle one corner short. The gold corner $ab$ completes it, so $xy + ax + by + ab = (x + b)(y + a)$, and $xy + ax + by = c$ becomes $(x + b)(y + a) = c + ab$. When $x$ and $y$ are whole numbers, each factor pair of $c + ab$ gives a solution, listed beside the figure.",
    },

    draw(g) {
      const [A, B, N] = [a.value, b.value, c.value + a.value * b.value];
      const O: Vec = { x: -6.6, y: -2.3 };
      const [ha, wb] = [A * PER, B * PER];
      const rect = (x0: number, y0: number, x1: number, y1: number): Vec[] => [
        { x: O.x + x0, y: O.y + y0 },
        { x: O.x + x1, y: O.y + y0 },
        { x: O.x + x1, y: O.y + y1 },
        { x: O.x + x0, y: O.y + y1 },
      ];
      const mid = (x0: number, y0: number, x1: number, y1: number): Vec => ({ x: O.x + (x0 + x1) / 2, y: O.y + (y0 + y1) / 2 });
      g.polygon(rect(0, 0, X, Y), { color: XY, fill: tint(XY, 0.22), width: 2 });
      g.polygon(rect(0, Y, X, Y + ha), { color: AX, fill: tint(AX, 0.25), width: 2 });
      g.polygon(rect(X, 0, X + wb, Y), { color: BY, fill: tint(BY, 0.25), width: 2 });
      g.polygon(rect(X, Y, X + wb, Y + ha), { color: CORNER, fill: tint(CORNER, 0.4), width: 2, term: "corner", feature: "area" });
      g.polygon(rect(0, 0, X + wb, Y + ha), { color: C.ink, width: 2.5, term: "whole", feature: "area" });
      g.label(mid(0, 0, X, Y), "xy", { color: XY, size: 18, bold: true });
      g.label(mid(0, Y, X, Y + ha), "ax", { color: AX, size: 16, bold: true });
      g.label(mid(X, 0, X + wb, Y), "by", { color: BY, size: 16, bold: true });
      g.label(mid(X, Y, X + wb, Y + ha), "ab", { color: CORNER, size: 15, bold: true });
      g.label({ x: O.x + X / 2, y: O.y }, "x", { color: C.dim, size: 15, bold: true, dy: -18 });
      g.label({ x: O.x + X + wb / 2, y: O.y }, "b", { color: C.dim, size: 15, bold: true, dy: -18 });
      g.label({ x: O.x, y: O.y + Y / 2 }, "y", { color: C.dim, size: 15, bold: true, dx: -12, align: "right" });
      g.label({ x: O.x, y: O.y + Y + ha / 2 }, "a", { color: C.dim, size: 15, bold: true, dx: -12, align: "right" });
      g.segment({ x: O.x, y: O.y + Y + ha + 0.25 }, { x: O.x + X + wb, y: O.y + Y + ha + 0.25 }, { color: CORNER, width: 2 });
      g.label({ x: O.x + (X + wb) / 2, y: O.y + Y + ha + 0.25 }, "x + b", { color: CORNER, size: 14, bold: true, dy: 12 });

      // The completed equation, and the solutions its factor pairs give.
      const right = 1.0;
      g.label({ x: right, y: 3.4 }, `xy + ${A}x + ${B}y = ${c.value}`, { color: C.ink, size: 17, bold: true, align: "left" });
      g.label({ x: right, y: 2.6 }, `(x + ${B})(y + ${A}) = ${N}`, { color: CORNER, size: 17, bold: true, align: "left" });
      const sols = solutions(A, B, N);
      g.label({ x: right, y: 1.7 }, sols.length ? "whole-number solutions:" : "no whole-number solutions", {
        color: sols.length ? C.dim : C.red,
        size: 14,
        bold: true,
        align: "left",
      });
      sols.slice(0, 7).forEach(([x, y], i) =>
        g.label({ x: right, y: 1.05 - i * 0.55 }, `${x + B} × ${y + A}  →  (${x}, ${y})`, { color: C.ink, size: 14, align: "left" }),
      );
    },

    readout() {
      const [A, B] = [a.value, b.value];
      const sols = solutions(A, B, c.value + A * B);
      return [
        { label: "The corner", tex: `ab = ${A} \\cdot ${B} = ${term("corner", String(A * B))}` },
        { label: "Solutions", tex: sols.length ? sols.map(([x, y]) => `(${x}, ${y})`).join(",\\ ") : "\\text{none}", tone: sols.length ? "good" : "warn" },
      ];
    },

    key() {
      const [A, B, N] = [a.value, b.value, c.value + a.value * b.value];
      return { label: "The whole rectangle", tex: `(x + ${B})(y + ${A}) = ${c.value} + ${A * B} = ${term("whole", String(N))}` };
    },

    likes: [
      {
        title: "Adding a border",
        text: "A photo $x$ by $y$ with a 2 cm border on every side needs a mount $(x + 4)(y + 4)$. Asking which whole-centimetre photos fit a mount of a set area is asking for factor pairs, just as here.",
      },
      {
        title: "Factoring by grouping",
        text: "The same move factors expressions like $pq + 3p + 5q + 15$: group as $p(q + 3) + 5(q + 3) = (p + 5)(q + 3)$. When the constant is missing, add it, and add it to the other side too.",
      },
    ],

    uses: [
      {
        title: "Lens distances",
        text: "A lens of focal length $f$ makes a sharp image at distance $v$ of an object at distance $u$ when $\\frac{1}{u} + \\frac{1}{v} = \\frac{1}{f}$. Clearing fractions gives $uv - fu - fv = 0$, and completing the rectangle gives Newton's form, $(u - f)(v - f) = f^2$. With $f = 6$ cm, the object 10 cm away gives $4(v - 6) = 36$, so the image is 15 cm behind.",
        tags: ["light"],
        image: {
          src: lensWholeDistancesImage,
          caption: "For a lens of focal length 6 cm, 1/u + 1/v = 1/6 becomes (u − 6)(v − 6) = 36; an object 10 cm away gives a sharp image 15 cm behind.",
          alt: "A convex lens with a candle 10 cm in front and its upside-down image 15 cm behind, gold rays between them, focal points marked 6 cm either side, and the lines 1/10 + 1/15 = 1/6 and (10 − 6)(15 − 6) = 36.",
        },
      },
      {
        title: "Resistors in parallel",
        text: "Two resistors side by side act as one of resistance $R$ with $\\frac{1}{R_1} + \\frac{1}{R_2} = \\frac{1}{R}$, the same shape as the lens equation, so $(R_1 - R)(R_2 - R) = R^2$. To make 4 ohms from two whole-ohm resistors, factor 16: 5 and 20 ohms, 6 and 12, or 8 and 8.",
        tags: ["electrical"],
        image: {
          src: parallelResistorsImage,
          caption: "Two resistors in parallel make 4 ohms when (R₁ − 4)(R₂ − 4) = 16: 6 and 12 ohms work, as do 5 and 20, and 8 and 8.",
          alt: "A circuit with resistors of 6 Ω and 12 Ω on parallel branches equal to a single gold 4 Ω resistor, with the line (6 − 4)(12 − 4) = 16 and a note that 5 and 20, or 8 and 8, also work.",
        },
      },
    ],
  };
});
