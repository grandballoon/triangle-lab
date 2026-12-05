// Rectangles and squares through their diagonals. A rectangle's diagonals are
// equal (each is the hypotenuse over the same two legs) and bisect each other;
// a square is the rectangle that is also a rhombus, so its diagonals are
// perpendicular too. The finished figure tints the two right triangles that
// share a leg and ticks the four equal half-diagonals.

import { C, tint } from "../draw.ts";
import { clamp, dist, fmt, vec, type Vec } from "../geo.ts";
import { GLASS, same } from "../kit/quadrilaterals.ts";
import { lesson, term } from "../scene.ts";
import deckDiagonalsCheckImage from "../../images/deck-diagonals-check.svg";
import tvDiagonalImage from "../../images/tv-diagonal.svg";

const O = vec(0, -0.1);
const MIN_HALF = 1.2;
const MAX_HALF_WIDTH = 6.6;
const MAX_HALF_HEIGHT = 3.9;
// How nearly equal the sides must be before the rectangle clicks into a square.
const SNAP = 0.15;

const D1 = C.gold;
const D2 = C.blue;

export default lesson((s) => {
  const Cc = s.point(O.x + 4.8, O.y + 2.6, {
    label: "C",
    constrain: (p) => {
      const a = clamp(p.x - O.x, MIN_HALF, MAX_HALF_WIDTH);
      const b = clamp(p.y - O.y, MIN_HALF, MAX_HALF_HEIGHT);
      if (Math.abs(a - b) >= SNAP) return vec(O.x + a, O.y + b);
      const half = clamp((a + b) / 2, MIN_HALF, MAX_HALF_HEIGHT);
      return vec(O.x + half, O.y + half);
    },
  });

  const measure = () => {
    const a = Cc.x - O.x;
    const b = Cc.y - O.y;
    const A = vec(O.x - a, O.y - b);
    const B = vec(O.x + a, O.y - b);
    const D = vec(O.x - a, O.y + b);
    return { A, B, D, l: 2 * a, w: 2 * b };
  };

  return {
    idea: {
      title: "Equal diagonals",
      text: "The diagonals of a rectangle are equal and cut each other in half. A rectangle is a parallelogram, so its diagonals bisect each other at the centre, and the tinted right triangles $ABC$ and $BAD$ share the leg $AB$ and have equal second legs $BC = AD$, so their hypotenuses match: $AC = BD = \\sqrt{l^2 + w^2}$. When $l = w = s$ the rectangle is a square, which is a rhombus as well, so its equal diagonals also cross at right angles, each $s\\sqrt2$ long.",
    },

    likes: [
      {
        title: "Crossing a rectangular park",
        text: "A rectangular park with two diagonal footpaths: whichever corner you set off from, the path across is the same length. Each path is the hypotenuse of a right triangle with the park's length and width as legs, so both are $\\sqrt{l^2 + w^2}$.",
      },
    ],

    uses: [
      {
        title: "Squaring a deck by its diagonals",
        text: "Builders laying out a deck or a concrete form check it is square by measuring both diagonals. Once opposite sides are equal, it is a parallelogram, and equal diagonals make it a rectangle: for a $3$ m by $4$ m deck, both should be $\\sqrt{9 + 16} = 5$ m. If one is longer, they push that pair of corners together until the two agree.",
        tags: ["carpentry", "building", "trade-tricks"],
        image: {
          src: deckDiagonalsCheckImage,
          caption: "Squaring a deck: once both diagonals of a 3 m by 4 m frame measure 5 m, the corners are right angles.",
          alt: "A timber deck seen from above, with a tape measure at one corner and both diagonals marked equal and labelled 5.",
        },
      },
      {
        title: "Screen sizes",
        text: "Televisions and monitors are sold by their diagonal. A $55$-inch screen in the usual $16:9$ shape has sides $16k$ and $9k$ with $\\sqrt{(16k)^2 + (9k)^2} = 55$, so $k \\approx 3$ and the screen is about $48$ inches wide and $27$ inches tall.",
        tags: ["light", "home"],
        image: {
          src: tvDiagonalImage,
          caption: "A 55-inch television: the size is the screen's diagonal, so a 16:9 screen works out about 48 inches wide and 27 inches tall.",
          alt: "A widescreen television on a stand, with the right triangle formed by its width, height and diagonal, which is labelled 55.",
        },
      },
    ],

    draw(g) {
      const { A, B, D, l, w } = measure();
      const corners: Vec[] = [A, B, Cc, D];
      const isSquare = same(l, w);

      g.polygon(corners, { fill: GLASS, stroke: null });
      g.polygon([A, B, Cc], { fill: tint(D1, 0.16), stroke: null });
      g.polygon([B, A, D], { fill: tint(D2, 0.16), stroke: null });

      g.segment(A, Cc, { color: D1, width: 3, term: "diagonal" });
      g.segment(B, D, { color: D2, width: 3, term: "diagonal" });
      g.ticks(A, O, 2, { color: D1 });
      g.ticks(O, Cc, 2, { color: D1 });
      g.ticks(B, O, 2, { color: D2 });
      g.ticks(O, D, 2, { color: D2 });
      if (isSquare) g.angle(B, O, Cc, { r: 16, width: 2 });

      g.polygon(corners, { color: g.accent, width: 4 });
      for (const [p, q, r] of [[D, A, B], [A, B, Cc], [B, Cc, D], [Cc, D, A]] as const) {
        g.angle(p, q, r, { color: g.accent, r: 13, width: 2 });
      }
      if (isSquare) corners.forEach((p, i) => g.ticks(p, corners[(i + 1) % 4], 1, { color: g.accent }));
      g.along(A, B, isSquare ? "s" : "l", { color: g.accent, offset: -16 });
      g.along(B, Cc, isSquare ? "s" : "w", { color: g.accent, offset: -16 });

      for (const [p, label, dx, dy] of [[A, "A", -15, -13], [B, "B", 15, -13], [D, "D", -15, 13]] as const) {
        g.point(p, { color: g.accent });
        g.label(p, label, { color: g.accent, dx, dy, bold: true });
      }
    },

    readout() {
      const { A, B, D, l, w } = measure();
      const ac = dist(A, Cc);
      return [
        { label: "Sides", tex: `l = ${fmt(l)},\\quad w = ${fmt(w)}` },
        { label: "Diagonals, measured", tex: `AC = ${fmt(ac, 2)},\\quad BD = ${fmt(dist(B, D), 2)}`, tone: "good" },
        { label: "Half of each", tex: `\\tfrac12 AC = \\tfrac12 BD = ${fmt(ac / 2, 2)}` },
        {
          label: "Shape",
          tex: same(l, w) ? "\\text{square: diagonals cross at } 90^\\circ" : "\\text{rectangle}",
          tone: same(l, w) ? "good" : "plain",
        },
      ];
    },

    key() {
      const { l, w } = measure();
      return {
        label: "Each diagonal",
        tex: `AC = BD = \\sqrt{l^2 + w^2} = ${term("diagonal", fmt(Math.hypot(l, w), 2))}`,
        tone: "good",
      };
    },
  };
});
