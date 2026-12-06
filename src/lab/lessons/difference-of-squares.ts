// The difference of squares. Cut a b × b corner out of an a × a square and
// the L that is left rearranges into an (a + b) × (a − b) rectangle. The
// finished figure shows the cut square and, beside it, the rectangle its two
// pieces make.

import { C, tint } from "../draw.ts";
import type { Vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import pictureFrameMatImage from "../../images/picture-frame-mat.svg";
import pipeWallCrossSectionImage from "../../images/pipe-wall-cross-section.svg";

const KEEP = C.cyan;
const MOVE = C.violet;
const GONE = C.red;
const GOLD = C.gold;

export default lesson((s) => {
  const a = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 2, max: 7, value: 5, step: 1 });
  const b = s.slider({ label: "b =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 1, max: 6, value: 2, step: 1 });

  return {
    idea: {
      title: "The difference of squares",
      text: "Cut a square of side $b$ from the corner of a square of side $a$, and the L left over has area $a^2 - b^2$. Cut along the dashed line, the L is a cyan piece $a$ by $a - b$ and a violet piece $a - b$ by $b$; turned and stood at the cyan piece's end, the violet piece completes a rectangle $a + b$ long and $a - b$ tall. So $a^2 - b^2 = (a + b)(a - b)$, and $x^2 - 9 = (x + 3)(x - 3)$.",
    },

    draw(g) {
      const [x, y0] = [a.value, b.value];
      const y = Math.min(y0, x - 1);
      const h = x - y;
      const GAP = 1.2;
      const u = Math.min(4.6 / x, 13.6 / (2 * x + y + GAP));
      const left: Vec = { x: -7.4, y: -2.6 };
      const right: Vec = { x: left.x + (x + GAP) * u, y: left.y };
      const at = (o: Vec, p: number, q: number): Vec => ({ x: o.x + p * u, y: o.y + q * u });
      const rect = (o: Vec, p0: number, q0: number, p1: number, q1: number): Vec[] => [at(o, p0, q0), at(o, p1, q0), at(o, p1, q1), at(o, p0, q1)];

      // The square with its corner cut away, and where the L is cut in two.
      g.polygon(rect(left, 0, 0, x, h), { color: KEEP, fill: tint(KEEP, 0.25), width: 2 });
      g.polygon(rect(left, 0, h, h, x), { color: MOVE, fill: tint(MOVE, 0.25), width: 2 });
      g.polygon(rect(left, h, h, x, x), { color: GONE, width: 2, dash: [6, 5] });
      g.label(at(left, h + y / 2, h + y / 2), "b²", { color: GONE, size: 16, bold: true });
      g.segment(at(left, 0, h), at(left, h, h), { color: C.ink, width: 2, dash: [5, 5] });
      g.label(at(left, x / 2, 0), "a", { color: C.dim, size: 15, bold: true, dy: -18 });
      g.label(at(left, 0, x / 2), "a", { color: C.dim, size: 15, bold: true, dx: -12, align: "right" });
      g.label(at(left, h + y / 2, x), "b", { color: GONE, size: 15, bold: true, dy: 12 });

      // The same two pieces as one rectangle.
      g.arrow(at(left, x + 0.2 * GAP, h / 2), at(left, x + 0.8 * GAP, h / 2), { color: C.dim, width: 2 });
      g.polygon(rect(right, 0, 0, x, h), { color: KEEP, fill: tint(KEEP, 0.25), width: 2 });
      g.polygon(rect(right, x, 0, x + y, h), { color: MOVE, fill: tint(MOVE, 0.25), width: 2 });
      g.polygon(rect(right, 0, 0, x + y, h), { color: GOLD, width: 3, term: "rectangle", feature: "area" });
      g.label(at(right, (x + y) / 2, 0), "a + b", { color: GOLD, size: 15, bold: true, dy: -18 });
      g.label(at(right, x + y, h / 2), "a − b", { color: GOLD, size: 15, bold: true, dx: 12, align: "left" });

      g.label({ x: -7.4, y: 3.8 }, "a² − b² = (a + b)(a − b)", { color: C.ink, size: 19, bold: true, align: "left" });
      if (y0 >= x) g.label({ x: -7.4, y: 3 }, `b must be less than a: using b = ${y}`, { color: C.red, size: 14, bold: true, align: "left" });
    },

    readout() {
      const x = a.value;
      const y = Math.min(b.value, x - 1);
      return [
        { label: "The L", tex: `${x}^2 - ${y}^2 = ${x * x} - ${y * y}` },
        { label: "The rectangle's sides", tex: `${x} + ${y} = ${x + y},\\quad ${x} - ${y} = ${x - y}` },
      ];
    },

    key() {
      const x = a.value;
      const y = Math.min(b.value, x - 1);
      return { label: "Difference of squares", tex: `${x}^2 - ${y}^2 = ${x + y} \\cdot ${x - y} = ${term("rectangle", String(x * x - y * y))}`, tone: "good" };
    },

    likes: [
      {
        title: "Trading a square for a rectangle",
        text: "A square field 50 m on a side and a rectangle 53 m by 47 m have the same perimeter, but the rectangle is 9 m² smaller, $50^2 - 3^2$. Of all rectangles with a given perimeter, the square holds the most.",
      },
      {
        title: "A hollow square of soldiers",
        text: "A marching band stands in a 12 by 12 square with an 8 by 8 space empty in the middle. Rather than count the edge, take $144 - 64 = (12 + 8)(12 - 8) = 80$ players.",
      },
    ],

    uses: [
      {
        title: "The area of a frame",
        text: "A square frame 30 cm across with a 24 cm opening uses $30^2 - 24^2$ square centimetres of wood. Factoring makes it easy: $(30 + 24)(30 - 24) = 54 \\cdot 6 = 324$ cm², the same as one long strip 54 cm by 6 cm, which is how a framer might cut it.",
        tags: ["carpentry", "art"],
        image: {
          src: pictureFrameMatImage,
          caption: "A frame 30 cm square with a 24 cm opening has area 30² − 24² = (30 + 24)(30 − 24) = 54 × 6 = 324 cm².",
          alt: "A square gold picture frame, outer side 30 cm, around a 24 cm opening holding a picture of hills and a moon, beside the lines 30² − 24² = (30 + 24)(30 − 24) = 54 × 6 = 324 cm².",
        },
      },
      {
        title: "The wall of a pipe",
        text: "The metal in a pipe's cross-section is a ring, the outer circle less the inner: $\\pi R^2 - \\pi r^2 = \\pi(R + r)(R - r)$. For radii 5 cm and 4 cm that is $\\pi \\cdot 9 \\cdot 1 = 9\\pi \\approx 28.3$ cm², the wall thickness times the sum of the radii.",
        tags: ["plumbing"],
        image: {
          src: pipeWallCrossSectionImage,
          caption: "A pipe of outer radius 5 cm and inner radius 4 cm has a wall of area π(5² − 4²) = π(5 + 4)(5 − 4) = 9π ≈ 28.3 cm².",
          alt: "The cross-section of a pipe, a gold ring with radii 5 cm to the outer edge and 4 cm to the inner, beside the lines π(5² − 4²) = π(5 + 4)(5 − 4) = 9π ≈ 28.3 cm².",
        },
      },
    ],
  };
});
