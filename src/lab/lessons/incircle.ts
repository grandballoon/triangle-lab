// The three angle bisectors of a triangle meet at one point, the incenter,
// which is the centre of the inscribed circle. The finished figure shows all
// three bisectors through I, the three equal perpendiculars from I to the
// sides, and the incircle they make; the two shaded right triangles at A show
// why a point on a bisector is equally far from both sides.

import { C, tint } from "../draw.ts";
import { distToLine, fmt, inBox, incenter, lineLine, mid, project, type Vec } from "../geo.ts";
import { agree, dropPerp, holds } from "../kit/triangles-centres.ts";
import { lesson, term } from "../scene.ts";
import plywoodDiscImage from "../../images/plywood-disc.svg";
import vCarveLetterImage from "../../images/v-carve-letter.svg";

const FROM_A = C.gold;
const FROM_B = C.blue;
const FROM_C = C.pink;
const DISTANCE = C.green;

export default lesson((s) => {
  // A and B stay below C, so the triangle never flips or flattens.
  const A = s.point(-5.6, -3.4, { label: "A", constrain: inBox(-7.4, -2, -4.4, -1.6) });
  const B = s.point(5.9, -2.8, { label: "B", constrain: inBox(2, 7.4, -4.4, -1.6) });
  const V = s.point(1.4, 3.7, { label: "C", constrain: inBox(-5.5, 5.5, 1.2, 4.2) });

  /** Where the bisector from `from` meets the opposite side `p`–`q`. */
  const bisectorFoot = (from: Vec, p: Vec, q: Vec): Vec =>
    lineLine(from, incenter(A, B, V), p, q) ?? mid(p, q);

  /** The three sides, each with the term of the perpendicular from I to it. */
  const SIDES: [() => Vec, () => Vec, string][] = [
    [() => A, () => B, "to-ab"],
    [() => A, () => V, "to-ac"],
    [() => B, () => V, "to-bc"],
  ];

  return {
    idea: {
      title: "The incenter",
      text: "A point on the bisector of an angle is equally far from its two sides: the two shaded right triangles at $A$ share the hypotenuse $AI$ and have equal angles at $A$, so they are congruent. The point $I$ where the bisectors from $A$ and $B$ cross is therefore equally far from all three sides, which puts it on the bisector from $C$ as well. All three bisectors meet at the incenter $I$, and the circle round $I$ with that common distance $r$ as radius touches every side: the incircle.",
    },

    likes: [
      {
        title: "Walking down the middle of a V-shaped garden",
        text: "Two fences meet at a corner, and you want to walk a path that never gets closer to one fence than the other. Your distance to a fence is the shortest step to it, straight across at a right angle. The only path that keeps both distances equal is the straight line that splits the corner exactly in half: the bisector, with the corner as $A$.",
      },
      {
        title: "Fitting the biggest cake tin in a triangular box",
        text: "Push a round tin into a triangular box and it jams against one wall, then two. It only stops growing when it presses on all three walls at once, so its centre is equally far from every wall. That is exactly the point $I$ where the bisectors meet, and the tin is the incircle.",
      },
    ],

    uses: [
      {
        title: "Cutting the biggest disc from an offcut",
        text: "A woodworker with a triangular scrap of plywood wants the largest round coaster or wheel it will give. Bisect two of the corners with a protractor or by folding a paper template, and where the lines cross is the centre. The shortest distance from there to any edge is the radius, and the circle just touches all three edges.",
        tags: ["carpentry", "trade-tricks"],
        image: {
          src: plywoodDiscImage,
          caption: "A triangular plywood offcut: the angle bisectors meet at the centre of the largest disc it will give, which just touches all three edges.",
          alt: "A wooden triangle on a bench with dashed bisectors from its corners meeting at a dot, a dashed circle touching all three edges, and a radius dropped square to the bottom edge.",
        },
      },
      {
        title: "How deep a V-carving bit plunges",
        text: "Sign makers carve letters with a V-shaped router bit, letting it sink deeper where the shape is wider so that its edges just graze the outline. In a triangular part of a letter the bit goes deepest at the point farthest from every edge, which is the incentre, and it reaches that point by travelling along the angle bisectors from the corners. Carving software traces exactly these lines.",
        tags: ["carpentry", "machines"],
        image: {
          src: vCarveLetterImage,
          caption: "A V-carving bit plunges deepest at the incentre of a triangular part of a letter, reaching it along the angle bisectors from the corners.",
          alt: "A triangular V-groove carved into a sign board, its three sloping faces meeting along dashed bisectors, with a steel router bit's tip at the incentre.",
        },
      },
    ],

    draw(g) {
      const I = incenter(A, B, V);
      const onAB = project(I, A, B);
      const onAC = project(I, A, V);

      g.polygon([A, B, V], { fill: "rgba(255, 255, 255, 0.05)" });
      g.polygon([A, I, onAB], { fill: tint(C.blue, 0.2), stroke: null });
      g.polygon([A, I, onAC], { fill: tint(C.violet, 0.2), stroke: null });
      g.circle(I, distToLine(I, A, B), { color: g.accent, fill: tint(g.accent, 0.1), term: "r" });

      g.segment(A, bisectorFoot(A, B, V), { color: FROM_A, width: 2 });
      g.angle(B, A, I, { color: FROM_A, r: 40 });
      g.angle(I, A, V, { color: FROM_A, r: 46 });
      g.segment(B, bisectorFoot(B, V, A), { color: FROM_B, width: 2 });
      g.angle(V, B, I, { color: FROM_B, r: 40, arcs: 2 });
      g.angle(I, B, A, { color: FROM_B, r: 46, arcs: 2 });
      g.segment(V, bisectorFoot(V, A, B), { color: FROM_C, width: 2 });
      g.angle(A, V, I, { color: FROM_C, r: 34, arcs: 3 });
      g.angle(I, V, B, { color: FROM_C, r: 40, arcs: 3 });

      for (const [p, q, id] of SIDES) {
        const foot = dropPerp(g, I, p(), q(), { color: DISTANCE, width: 2.5, term: id });
        g.ticks(I, foot, 1, { color: DISTANCE });
      }
      g.along(I, onAB, "r", { color: DISTANCE, offset: 14 });
      g.point(I, { label: "I", color: g.accent });
    },

    readout() {
      const I = incenter(A, B, V);
      const [toAB, toAC, toBC] = SIDES.map(([p, q]) => distToLine(I, p(), q()));
      const equal = holds(agree(toAB, toAC, toBC));
      return [
        { label: "From $I$ to side $AB$", tex: `d(I, AB) = ${term("to-ab", fmt(toAB, 2))}`, tone: equal },
        { label: "From $I$ to side $AC$", tex: `d(I, AC) = ${term("to-ac", fmt(toAC, 2))}`, tone: equal },
        { label: "From $I$ to side $BC$", tex: `d(I, BC) = ${term("to-bc", fmt(toBC, 2))}`, tone: equal },
      ];
    },

    key() {
      return { label: "Inradius", tex: `r = ${term("r", fmt(distToLine(incenter(A, B, V), A, B), 2))}` };
    },
  };
});
