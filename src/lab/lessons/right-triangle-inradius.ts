// The inradius of a right triangle. The incircle's radii to the two points of
// contact beside the right angle at C meet the legs squarely, so with C they
// make a square of side r; the tangents from C are therefore r long, and since
// the tangent from C is s − c, r = (a + b − c)/2. The finished figure keeps C
// on the semicircle over AB and tints the square.

import { C, tint } from "../draw.ts";
import { angleOf, clamp, dist, fmt, incenter, mid, onSegment, polar, project, sub, toRad, vec, type Vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import plywoodDiscCornerImage from "../../images/plywood-disc-corner.svg";
import pond345IncircleImage from "../../images/pond-3-4-5-incircle.svg";

const BASE_Y = -3.2;
// C rides the semicircle on AB; these keep it off the base.
const RIGHT_MIN = toRad(30);
const RIGHT_MAX = toRad(150);

const FROM_A = C.gold; // x
const FROM_B = C.blue; // y
const FROM_C = C.pink; // z = r

export default lesson((s) => {
  // A and B slide along a base line and cannot meet.
  const A = s.point(-5.2, BASE_Y, { label: "A", constrain: onSegment(vec(-7.2, BASE_Y), vec(-1.5, BASE_Y)) });
  const B = s.point(5.4, BASE_Y, { label: "B", constrain: onSegment(vec(1.5, BASE_Y), vec(7.2, BASE_Y)) });
  // On the circle with diameter AB the angle at C is exactly 90°.
  const onSemicircle = (p: Vec): Vec => {
    const centre = mid(A, B);
    const raw = angleOf(sub(p, centre));
    return polar(centre, dist(A, B) / 2, clamp(raw < -Math.PI / 2 ? Math.PI : raw, RIGHT_MIN, RIGHT_MAX));
  };
  const start = onSemicircle(vec(-1.6, 3.4));
  const ptC = s.point(start.x, start.y, { label: "C", constrain: onSemicircle });

  const measure = () => {
    ptC.set(ptC); // the semicircle moves with A and B
    const a = dist(B, ptC);
    const b = dist(ptC, A);
    const c = dist(A, B);
    const I = incenter(A, B, ptC);
    const X = project(I, B, ptC);
    const Y = project(I, ptC, A);
    const Z = project(I, A, B);
    return { a, b, c, s: (a + b + c) / 2, I, X, Y, Z, r: dist(I, Z) };
  };

  return {
    idea: {
      title: "The inradius of a right triangle",
      text: "In a right triangle the inradius is half of the two legs less the hypotenuse: $r = \\tfrac12(a + b - c)$. The radii to the two points of contact beside the right angle at $C$ meet the legs squarely, so with $C$ and the centre they make the pink square of side $r$, and the two tangents from $C$ are each $r$ long. The tangents from $C$ are also $s - c$, since the tangent pieces at $A$ and $B$ together make up $c$, so $r = s - c = \\tfrac12(a + b - c)$.",
    },

    likes: [
      {
        title: "A ball pushed into a corner",
        text: "Roll a ball into the corner of a box. It touches the two walls equally far from the corner: the two equal tangents. When the corner is square, the corner, the two points of contact and the ball's centre make a little square, so that distance is just the ball's radius, as $r = z$ is at a right angle.",
      },
    ],

    uses: [
      {
        title: "The biggest round pond in a corner plot",
        text: "A triangular plot has sides 3 m, 4 m and 5 m, with a right angle between the two shorter ones. The biggest round pond that fits touches all three sides: it is the incircle, of radius $r = \\tfrac12(3 + 4 - 5) = 1$ m. To peg it out, use the tangent lengths: with $s = 6$, the pond touches the sides 1 m from the right-angled corner, 2 m from the corner where the 3 m side meets the longest, and 3 m from the corner where the 4 m side does.",
        tags: ["gardening"],
        image: {
          src: pond345IncircleImage,
          caption: "The biggest round pond in a 3, 4, 5 corner plot: the incircle, pegged out where it touches each side 1, 2 and 3 m from the corners.",
          alt: "A right-triangular green plot with a round pond touching all three fenced sides, dashed radii to the touching points, and the side pieces marked 1, 2 and 3.",
        },
      },
      {
        title: "Cutting a disc from an offcut",
        text: "A plywood offcut is a right triangle with short edges 30 cm and 40 cm, and a long edge of 50 cm. The largest disc you can cut from it has radius $\\tfrac12(30 + 40 - 50) = 10$ cm, a 20 cm clock face. Its centre is 10 cm in from each short edge, so you can mark it with a square from the right-angled corner before reaching for the compass.",
        tags: ["carpentry"],
        image: {
          src: plywoodDiscCornerImage,
          caption: "Cutting a disc from a 30, 40, 50 plywood offcut: the largest disc has its centre 10 cm in from each short edge, found with a square.",
          alt: "A right-triangular plywood offcut with a steel square along its two short edges, a dashed disc touching all three edges, and dashed lines 10 long from its centre to the short edges.",
        },
      },
    ],
    draw(g) {
      const m = measure();
      const { I, X, Y, Z } = m;
      const piece = (corner: Vec, touch: Vec, color: string, name: string, ticks: number, outside: number): void => {
        g.segment(corner, touch, { color, width: 5 });
        g.ticks(corner, touch, ticks, { color: C.ink });
        g.along(corner, touch, name, { color, offset: outside * 16 });
      };

      g.polygon([A, B, ptC], { fill: "rgba(255, 255, 255, 0.05)", stroke: null });
      g.polygon([ptC, X, I, Y], { fill: tint(FROM_C, 0.3), stroke: null });
      g.segment(I, X, { color: C.ink, width: 2, term: "r" });
      g.segment(I, Y, { color: C.ink, width: 2, term: "r" });
      g.angle(I, X, ptC, { r: 14, width: 2 });
      g.angle(I, Y, ptC, { r: 14, width: 2 });
      g.angle(A, ptC, B, { r: 18, width: 2 });
      g.along(I, X, "r", { offset: 12 });
      g.circle(I, m.r, { color: g.accent, width: 2.5 });
      // A, B, C run counter-clockwise, so the outside of each side is on the right.
      piece(A, Z, FROM_A, "x", 1, -1);
      piece(A, Y, FROM_A, "x", 1, 1);
      piece(B, Z, FROM_B, "y", 2, 1);
      piece(B, X, FROM_B, "y", 2, -1);
      piece(ptC, X, FROM_C, "r", 3, 1);
      piece(ptC, Y, FROM_C, "r", 3, -1);
      g.along(B, ptC, "a", { offset: -40, bold: true });
      g.along(ptC, A, "b", { offset: -40, bold: true });
      g.along(A, B, "c", { offset: -40, bold: true });

      for (const touch of [X, Y, Z]) g.point(touch, { color: C.ink, r: 4 });
      g.point(I, { color: g.accent, r: 3.5 });
    },

    readout() {
      const m = measure();
      return [
        { label: "Legs and hypotenuse", tex: `a = ${fmt(m.a, 2)},\\quad b = ${fmt(m.b, 2)},\\quad c = ${fmt(m.c, 2)}` },
        { label: "Tangent from C", tex: `s - c = ${fmt(m.s - m.c, 2)}` },
      ];
    },

    key() {
      const m = measure();
      return { label: "Inradius", tex: `r = \\tfrac12(a + b - c) = ${term("r", fmt(m.r, 2))}`, tone: "good" };
    },
  };
});
