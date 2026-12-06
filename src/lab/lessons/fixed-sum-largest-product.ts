// With a fixed sum, the product is largest when the two numbers are equal.
// The finished figure fits four x × y rectangles round a square hole of side
// |x − y| inside a square of side x + y, so (x + y)² = 4xy + (x − y)²: for a
// given sum the rectangles fill the most when the hole closes.

import { C, tint } from "../draw.ts";
import { fmt, type Vec } from "../geo.ts";
import { num } from "../kit/inequalities.ts";
import { lesson, term } from "../scene.ts";
import penFenceSquareImage from "../../images/pen-fence-square.svg";

const XC = C.cyan;
const YC = C.pink;
const WHOLE = C.gold;
const HOLE = C.red;
/** The sum is fixed; x moves within it. */
const SUM = 10;

export default lesson((s) => {
  const x = s.slider({ label: "x =", at: { x: -7.6, y: -4.3 }, width: 6, min: 0.5, max: 9.5, value: 2, step: 0.5, format: (v) => num(v) });

  return {
    idea: {
      title: "A fixed sum gives the largest product when shared evenly",
      text: "Four $x$ by $y$ rectangles fit inside a square of side $x + y$, leaving a red square hole of side $|x - y|$ in the middle. So $(x + y)^2 = 4xy + (x - y)^2$, and with the sum held at $10$ the rectangles fill the most, and $xy$ is largest, when the hole closes at $x = y = 5$. Of all rectangles with a given perimeter, the square has the largest area: $xy \\le \\left(\\frac{x + y}{2}\\right)^2$.",
    },

    draw(g) {
      const X = x.value;
      const Y = SUM - X;
      const [p, q] = [Math.max(X, Y), Math.min(X, Y)];
      const u = 6.8 / SUM;
      const O: Vec = { x: -6.2, y: -2.6 };
      const at = (i: number, j: number): Vec => ({ x: O.x + i * u, y: O.y + j * u });
      const rect = (o: Vec, w: number, h: number, color: string): void => {
        g.polygon([o, { x: o.x + w, y: o.y }, { x: o.x + w, y: o.y + h }, { x: o.x, y: o.y + h }], { color, fill: tint(color, 0.25), width: 2, term: "product", feature: "area" });
      };
      g.polygon([at(0, 0), at(SUM, 0), at(SUM, SUM), at(0, SUM)], { color: WHOLE, width: 3 });
      const pieces: [number, number, number, number][] = [
        [0, 0, p, q],
        [p, 0, q, p],
        [q, p, p, q],
        [0, q, q, p],
      ];
      pieces.forEach(([i, j, w, h], n) => {
        rect(at(i, j), w * u, h * u, n % 2 ? YC : XC);
        if (Math.min(w, h) * u > 0.5) g.label(at(i + w / 2, j + h / 2), "xy", { color: C.ink, size: 14, bold: true });
      });
      if (p > q) {
        g.polygon([at(q, q), at(p, q), at(p, p), at(q, p)], { color: HOLE, fill: tint(HOLE, 0.2), width: 2, dash: [5, 4] });
        if ((p - q) * u > 0.7) g.label(at(SUM / 2, SUM / 2), "hole", { color: HOLE, size: 13, bold: true });
      }
      const R = 2.4;
      g.label({ x: R, y: 3.4 }, `(x + y)² = ${num(SUM * SUM)}`, { color: WHOLE, size: 17, bold: true, align: "left" });
      g.label({ x: R, y: 2.5 }, `4xy = ${num(4 * X * Y, 2)}`, { color: C.ink, size: 17, bold: true, align: "left" });
      g.label({ x: R, y: 1.6 }, `hole (x − y)² = ${num((X - Y) ** 2, 2)}`, { color: HOLE, size: 17, bold: true, align: "left" });
      g.label({ x: R, y: 0.4 }, `y = ${num(SUM)} − x = ${num(Y)}`, { color: YC, size: 15, bold: true, align: "left" });
    },

    readout() {
      const X = x.value;
      const Y = SUM - X;
      return [
        { label: "Four rectangles and a hole", tex: `(x + y)^2 = 4xy + (x - y)^2 = ${fmt(4 * X * Y, 2)} + ${fmt((X - Y) ** 2, 2)}` },
        { label: "Largest possible", tex: `\\left(\\frac{x + y}{2}\\right)^2 = ${fmt((SUM / 2) ** 2)}` },
      ];
    },

    key() {
      const X = x.value;
      return { label: "Product", tex: `xy = ${fmt(X)} \\cdot ${fmt(SUM - X)} = ${term("product", fmt(X * (SUM - X), 2))}` };
    },

    likes: [
      {
        title: "Sharing a field fairly",
        text: "Two neighbours own strips of 2 and 8 rows. Swapping to 5 rows each keeps the total the same but makes the product of their shares grow from 16 to 25. Evening out two numbers with a fixed sum always raises their product.",
      },
    ],

    uses: [
      {
        title: "Fencing the biggest pen",
        text: "A farmer with 40 m of fence for a rectangular pen has sides adding to 20 m. The area $xy$ is largest when the sides are equal, a 10 m square of 100 m², while a 5 by 15 m pen holds only 75 m². Builders use the same fact to get the most floor from a given length of wall.",
        tags: ["gardening", "building"],
        image: {
          src: penFenceSquareImage,
          caption: "The same 40 m of fence makes a 5 by 15 m pen of 75 m² or a 10 m square of 100 m², largest when the sides are equal.",
          alt: "Two fenced green pens, a long 15 m by 5 m one marked 75 m² and a square 10 m one shaded gold and marked 100 m².",
        },
      },
    ],
  };
});
