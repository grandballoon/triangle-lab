// The three angle bisectors of a triangle meet at one point, the incenter,
// which is the centre of the inscribed circle. The finished figure shows all
// three bisectors through I, the three equal perpendiculars from I to the
// sides, and the incircle they make; the two shaded right triangles at A show
// why a point on a bisector is equally far from both sides.

import { C, tint } from "../draw.ts";
import { angleAt, dist, distToLine, fmt, inBox, incenter, lineLine, mid, project, toDeg, type Vec } from "../geo.ts";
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

  return {
    idea: {
      title: "The incenter",
      text: "Drop perpendiculars from $I$ to sides $AB$ and $AC$, meeting them at $D$ and $E$. The shaded right triangles $\\triangle AID$ and $\\triangle AIE$ share hypotenuse $AI$ and have equal angles $\\angle DAI = \\angle IAE$, so they are congruent and $ID = IE$. Place $I$ where the bisectors from $A$ and $B$ cross: the same argument at $B$ gives $ID = IF$, so $I$ is equally far from all three sides and lies on the bisector from $C$ too. All three bisectors meet at $I$, the incenter, and the circle with radius $r = ID$ touches every side: the incircle.",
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
      const D = project(I, A, B);
      const E = project(I, A, V);
      const F = project(I, B, V);

      g.polygon([A, B, V], { fill: "rgba(255, 255, 255, 0.05)" });
      g.polygon([A, I, D], { fill: tint(C.blue, 0.2), stroke: null });
      g.polygon([A, I, E], { fill: tint(C.violet, 0.2), stroke: null });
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

      const feet: [Vec, Vec, Vec, string, string][] = [
        [A, B, D, "to-ab", "D"],
        [A, V, E, "to-ac", "E"],
        [B, V, F, "to-bc", "F"],
      ];
      for (const [p, q, foot, id, label] of feet) {
        dropPerp(g, I, p, q, { color: DISTANCE, width: 2.5, term: id });
        g.ticks(I, foot, 1, { color: DISTANCE });
        g.point(foot, { color: DISTANCE, r: 3.5 });
        const d = Math.hypot(foot.x - I.x, foot.y - I.y);
        const dx = d > 1e-6 ? ((foot.x - I.x) / d) * 16 : 0;
        const dy = d > 1e-6 ? ((foot.y - I.y) / d) * 16 : -16;
        g.label(foot, label, { color: DISTANCE, bold: true, dx, dy });
      }
      g.along(I, D, "r", { color: DISTANCE, offset: 14 });
      g.point(I, { label: "I", color: g.accent });
    },

    readout() {
      const I = incenter(A, B, V);
      const D = project(I, A, B);
      const E = project(I, A, V);
      const F = project(I, B, V);
      const id = dist(I, D);
      const ie = dist(I, E);
      const iff = dist(I, F);
      const halfA1 = toDeg(angleAt(D, A, I));
      const halfA2 = toDeg(angleAt(I, A, E));
      const areaD = 0.5 * Math.abs((I.x - A.x) * (D.y - A.y) - (D.x - A.x) * (I.y - A.y));
      const areaE = 0.5 * Math.abs((I.x - A.x) * (E.y - A.y) - (E.x - A.x) * (I.y - A.y));
      return [
        { label: "Shared hypotenuse", tex: `AI = ${fmt(dist(A, I), 2)}` },
        {
          label: "Bisected angle at $A$",
          tex: `\\angle DAI = \\angle IAE = ${fmt(halfA1)}^\\circ`,
          tone: holds(agree(halfA1, halfA2)),
        },
        {
          label: "Equal perpendiculars",
          tex: `${term("to-ab", "ID")} = ${term("to-ac", "IE")} = ${term("to-bc", "IF")} = ${fmt(id, 2)}`,
          tone: holds(agree(id, ie, iff)),
        },
        {
          label: "Equal areas",
          tex: `[AID] = [AIE] = ${fmt(areaD, 2)}`,
          tone: holds(agree(areaD, areaE)),
        },
      ];
    },

    key() {
      return { label: "Inradius", tex: `r = ${term("r", fmt(distToLine(incenter(A, B, V), A, B), 2))}` };
    },
  };
});
