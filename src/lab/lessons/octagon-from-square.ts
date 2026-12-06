// Area by subtraction: a regular octagon of side s is a square with four
// isosceles right corners cut off — legs s/√2, square side s(1 + √2), area
// 2(1 + √2)s². The finished figure shows the corners cut away, one of them
// measured as a right triangle on the hypotenuse s, and the square's side
// built from a leg, a side of the octagon and another leg.

import { C, tint } from "../draw.ts";
import { fmt, polygonArea, vec, type Vec } from "../geo.ts";
import { agree } from "../kit/areas.ts";
import { lesson, term } from "../scene.ts";
import octagonPostMarkingImage from "../../images/octagon-post-marking.svg";
import stopSignCutImage from "../../images/stop-sign-cut.svg";

const OCTAGON_CENTER = vec(0, 0.5);

const CUT = C.red; // what is taken away
const LEG = C.gold;

const DASH = [6, 5];

export default lesson((s) => {
  const side = s.slider({ label: "s =", at: { x: -7.6, y: -4.3 }, width: 4, min: 1, max: 2.6, value: 2, step: 0.1 });

  /** The octagon and the square it is cut from, counter-clockwise from bottom-left. */
  function octagon(): { leg: number; half: number; square: Vec[]; corners: Vec[][]; vertices: Vec[] } {
    const leg = side.value / Math.SQRT2;
    const half = side.value / 2 + leg;
    const at = (x: number, y: number): Vec => vec(OCTAGON_CENTER.x + x, OCTAGON_CENTER.y + y);
    const square = [at(-half, -half), at(half, -half), at(half, half), at(-half, half)];
    const inset = half - leg;
    const vertices = [
      at(-inset, -half), at(inset, -half), at(half, -inset), at(half, inset),
      at(inset, half), at(-inset, half), at(-half, inset), at(-half, -inset),
    ];
    // Each corner triangle: the square's corner, then the octagon vertices either side of it.
    const corners = square.map((corner, i) => [corner, vertices[(2 * i + 7) % 8], vertices[2 * i]]);
    return { leg, half, square, corners, vertices };
  }

  return {
    idea: {
      title: "An octagon as a square minus its corners",
      text: "No one formula gives the area of a regular octagon of side $s$ outright, but it is a square with four corners cut off. Each interior angle of the octagon is $135^\\circ$, so each red corner is an isosceles right triangle on the hypotenuse $s$, with gold legs $\\frac{s}{\\sqrt2}$. A side of the square is a leg, a side of the octagon and another leg, $s(1 + \\sqrt2)$, and the four corners together make $s^2$. So the octagon is $s^2(1 + \\sqrt2)^2 - s^2 = 2(1 + \\sqrt2)\\,s^2$.",
    },

    likes: [
      {
        title: "Trimming the corners off pastry",
        text: "Cut the four corners off a square of pastry and you have an octagon. How much pastry is left is the square minus the four snipped triangles, which are easy to measure. It is only a regular octagon if each snip has legs $s/\\sqrt2$, so all eight edges come out equal.",
      },
    ],
    uses: [
      {
        title: "Cutting a stop sign",
        text: "Stop signs are regular octagons, sized by their width across the flat sides, which is the square of this lesson. A sign 75 cm across has $s = \\frac{75}{1 + \\sqrt2} \\approx 31.1$ cm. Cut from a 75 cm square sheet, it uses $75^2 - s^2 \\approx 4660$ square centimetres, and the four corners thrown away add up to $s^2 \\approx 965$.",
        tags: ["machines", "travel"],
        image: {
          src: stopSignCutImage,
          caption: "Cutting a stop sign: a regular octagon cut from a 75 cm square sheet, with four triangular corners thrown away.",
          alt: "A red octagonal sign with a cream rim on a square steel sheet. The square is outlined in dashed gold, the side is marked 75, and the four corner triangles left over are shaded gold.",
        },
      },
      {
        title: "Planing an octagonal post",
        text: "To plane a square post or table leg into a regular octagon, a carpenter marks each face in from both corners and planes the corners off down to the lines. The square is $s(1 + \\sqrt2)$ wide and each mark sits $\\frac{s}{\\sqrt2}$ from a corner, a fraction $\\frac{1}{2 + \\sqrt2} \\approx 0.29$ of the width: about $26$ mm on a $90$ mm post. On the job the quick way is a compass set to half the diagonal: an arc from each corner through the centre cuts the faces at exactly those marks, since $90 - \\frac{90}{\\sqrt2} \\approx 26$ mm.",
        tags: ["carpentry", "trade-tricks"],
        image: {
          src: octagonPostMarkingImage,
          caption: "The end of a square post marked out for an octagon: each corner comes off 0.29 of the width in, where an arc from the corner through the centre meets the faces.",
          alt: "The square end of a wooden post with growth rings, the post running back behind it. A dashed gold regular octagon sits inside the square with its four corner triangles shaded gold, a thin gold arc runs from one corner's mark through the centre to the next face, and the cut along one side is marked 0.29.",
        },
      },
    ],

    draw(g) {
      const { half, square, corners, vertices } = octagon();
      for (const corner of corners) {
        g.polygon(corner, { fill: tint(CUT, 0.3), color: CUT, width: 1.5, dash: DASH });
      }
      g.polygon(vertices, { fill: tint(g.accent, 0.3), color: g.accent, term: "octagon" });
      g.label(OCTAGON_CENTER, `octagon ${fmt(polygonArea(vertices), 2)}`, { color: g.accent, bold: true });

      // The top-right corner, read as a right triangle on the hypotenuse s.
      const [corner, p, q] = corners[2];
      g.angle(p, corner, q, { color: LEG, r: 12, width: 1.5 });
      g.segment(p, q, { color: g.accent, width: 4 });
      g.segment(corner, p, { color: LEG, width: 4 });
      g.segment(corner, q, { color: LEG, width: 4 });
      g.along(p, corner, "s/√2", { color: LEG, offset: -18 });
      g.along(corner, q, "s/√2", { color: LEG, offset: -18 });
      g.along(p, q, "s", { color: g.accent, offset: 14 });

      // The bottom side of the square: a leg, a side of the octagon, a leg.
      const [left, right] = square;
      g.segment(left, vertices[0], { color: LEG, width: 4 });
      g.segment(vertices[0], vertices[1], { color: g.accent, width: 4 });
      g.segment(vertices[1], right, { color: LEG, width: 4 });
      g.along(left, vertices[0], "s/√2", { color: LEG, offset: -16 });
      g.along(vertices[0], vertices[1], `s = ${fmt(side.value)}`, { color: g.accent, offset: -16 });
      g.along(vertices[1], right, "s/√2", { color: LEG, offset: -16 });
      g.segment(square[3], square[2], { color: C.ink, width: 2 });
      g.along(square[3], square[2], `s(1 + √2) = ${fmt(2 * half, 2)}`, { color: C.ink, offset: 16 });
    },

    readout() {
      const { leg, half, vertices } = octagon();
      const v = side.value;
      const whole = (2 * half) ** 2;
      const cut = 4 * ((leg * leg) / 2);
      const tone = agree(whole - cut, polygonArea(vertices)) ? "good" : "warn";
      return [
        { label: "Leg of a corner", tex: `\\frac{s}{\\sqrt2} = \\frac{${fmt(v)}}{\\sqrt2} = ${fmt(leg, 3)}` },
        { label: "Square", tex: `\\bigl(s(1 + \\sqrt2)\\bigr)^2 = ${fmt(2 * half, 3)}^2 = ${fmt(whole, 2)}` },
        { label: "Four corners", tex: `4 \\cdot \\tfrac12 (${fmt(leg, 3)})^2 = ${fmt(cut, 2)}` },
        { label: "Square minus corners", tex: `${fmt(whole, 2)} - ${fmt(cut, 2)} = ${fmt(whole - cut, 2)}`, tone },
      ];
    },

    key() {
      const { vertices } = octagon();
      const v = side.value;
      const formula = 2 * (1 + Math.SQRT2) * v * v;
      return {
        label: "Area of the octagon",
        tex: `2(1 + \\sqrt2)s^2 = ${term("octagon", fmt(formula, 2))}`,
        tone: agree(formula, polygonArea(vertices)) ? "good" : "warn",
      };
    },
  };
});
