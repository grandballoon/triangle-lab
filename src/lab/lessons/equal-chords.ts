// Equal chords of a circle cut off equal arcs. The finished figure shows two
// chords kept the same length, AB and CD, with the triangles they make with
// the centre shaded: three pairs of equal sides make them congruent by SSS,
// so the angles at O match, and equal central angles cut off equal arcs.

import { C, tint } from "../draw.ts";
import { angleAt, angleOf, clamp, dist, fmt, onCircle, polar, sub, toDeg, toRad, wrapAngle, type Constraint, type Vec } from "../geo.ts";
import { agree, holds } from "../kit/triangles-centres.ts";
import { lesson, term } from "../scene.ts";
import flangeBoltHolesImage from "../../images/flange-bolt-holes.svg";

const O: Vec = { x: 0, y: 0.2 };
const R = 3.8;
// The chord's central angle is kept in this range, so it never shrinks to a
// point or becomes a diameter.
const MIN_ARC = toRad(35);
const MAX_ARC = toRad(150);

const RADII = C.blue;
const SECOND = C.pink;

/** On the circle, with the central angle to `other` kept in range. */
const apartFrom = (other: () => Vec): Constraint => (p) => {
  const base = angleOf(sub(other(), O));
  // Signed turn from `other` to `p`, in (−π, π].
  const turn = Math.PI - wrapAngle(Math.PI - (angleOf(sub(p, O)) - base));
  const size = clamp(Math.abs(turn), MIN_ARC, MAX_ARC);
  return polar(O, R, base + (turn < 0 ? -size : size));
};

export default lesson((s) => {
  const A = s.point(O.x - 3.2, O.y - 2, { label: "A", constrain: onCircle(O, R) });
  const B = s.point(O.x + 3.2, O.y - 2, { label: "B", constrain: onCircle(O, R) });
  A.constrain = apartFrom(() => B);
  B.constrain = apartFrom(() => A);
  const V = s.point(O.x + 1, O.y + 3.6, { label: "C", color: SECOND, constrain: onCircle(O, R) });

  /** The far end of the chord from C that spans the same central angle as AB. */
  const secondEnd = (): Vec => polar(O, R, angleOf(sub(V, O)) + angleAt(A, O, B));

  return {
    idea: {
      title: "Equal chords, equal arcs",
      text: "Chord $CD$ is as long as chord $AB$. The shaded triangles $OAB$ and $OCD$ then have three pairs of equal sides, two radii each and the equal chords, so they are congruent by SSS and their angles at the centre $O$ are equal. Equal central angles cut off equal arcs, so the two thick arcs match: equal chords of a circle cut off equal arcs, and equal arcs have equal chords.",
    },

    likes: [
      {
        title: "Spacing chairs round a table",
        text: "Hold a piece of string between neighbouring chairs set round a round table, and keep it the same length each time. Because equal chords cut off equal arcs, the chairs are also equally spaced around the edge. The straight-line gap and the curved gap always match.",
      },
    ],

    uses: [
      {
        title: "Bolt holes round a circle",
        text: "Machinists marking holes evenly round a flange often set a pair of dividers to the right chord length and step it round the circle. Equal chords cut equal arcs, so the holes come out evenly spaced. For six holes the chord is exactly the radius, which is also how you draw a hexagon with a pair of compasses.",
        tags: ["machines", "trade-tricks"],
        image: {
          src: flangeBoltHolesImage,
          caption: "Bolt holes round a flange: dividers stepped round at one chord length cut equal arcs, and for six holes that chord equals the radius.",
          alt: "A steel flange with a centre bore and six evenly spaced bolt holes joined by a dashed gold hexagon; a pair of dividers spans two neighbouring holes, and the triangle from the centre to those two holes is shaded gold.",
        },
      },
    ],

    draw(g) {
      const central = angleAt(A, O, B);
      const D = secondEnd();
      const fromC = angleOf(sub(V, O));
      // The minor arc AB runs counter-clockwise from whichever end comes first.
      const fromA = angleOf(sub(A, O));
      const start = wrapAngle(angleOf(sub(B, O)) - fromA) < Math.PI ? fromA : fromA - central;

      g.circle(O, R, { color: C.dim, width: 2 });
      g.polygon([O, A, B], { fill: tint(g.accent, 0.16), stroke: null });
      g.polygon([O, V, D], { fill: tint(SECOND, 0.16), stroke: null });
      g.arc(O, R, start, start + central, { color: g.accent, width: 6 });
      g.arc(O, R, fromC, fromC + central, { color: SECOND, width: 6 });
      g.segment(A, B, { color: g.accent, width: 4 });
      g.segment(V, D, { color: SECOND, width: 4 });
      g.ticks(A, B, 3, { color: g.accent });
      g.ticks(V, D, 3, { color: SECOND });
      for (const end of [A, B, V, D]) {
        g.segment(O, end, { color: RADII, width: 2.5 });
        g.ticks(O, end, 2, { color: RADII });
      }
      g.angle(A, O, B, { color: g.accent, fill: true, r: 30, term: "central" });
      g.angle(V, O, D, { color: SECOND, fill: true, r: 30, term: "central" });
      g.point(D, { color: SECOND });
      g.label(D, "D", { color: SECOND, bold: true, dx: 16 * Math.cos(fromC + central), dy: 16 * Math.sin(fromC + central) });
      g.point(O);
      g.label(O, "O", { bold: true, dy: 18 });
    },

    readout() {
      const D = secondEnd();
      const AB = dist(A, B);
      const CD = dist(V, D);
      return [
        { label: "Chords", tex: `AB = ${fmt(AB, 2)},\\quad CD = ${fmt(CD, 2)}`, tone: holds(agree(AB, CD)) },
        { label: "Radii", tex: `OA = OB = OC = OD = ${fmt(R, 2)}` },
      ];
    },

    key() {
      const D = secondEnd();
      const arcAB = toDeg(angleAt(A, O, B));
      return {
        label: "Equal central angles, equal arcs",
        tex: `\\angle AOB = \\angle COD = ${term("central", `${fmt(arcAB)}^\\circ`)}`,
        tone: holds(agree(arcAB, toDeg(angleAt(V, O, D)))),
      };
    },
  };
});
