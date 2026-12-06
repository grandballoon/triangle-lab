// A line from the centre of a circle is perpendicular to a chord exactly when
// it bisects the chord: either fact makes the two triangles it forms with the
// radii congruent. The finished figure shades those two triangles, with the
// right angle and the equal halves marked. (Equal chords cutting off equal
// arcs, the same idea with SSS, is the equal-chords lesson.)

import { C, tint } from "../draw.ts";
import {
  angleAt, angleOf, clamp, dist, fmt, mid, onCircle, polar, sub, toDeg, toRad, wrapAngle,
  type Constraint, type Vec,
} from "../geo.ts";
import { agree, holds } from "../kit/triangles-centres.ts";
import { lesson } from "../scene.ts";
import discCentreImage from "../../images/disc-centre.svg";
import doorArchImage from "../../images/door-arch.svg";

const O: Vec = { x: 0, y: 0.2 };
const R = 3.8;
// The chord's central angle is kept in this range, so it never shrinks to a
// point or becomes a diameter (where the midpoint would land on O).
const MIN_ARC = toRad(35);
const MAX_ARC = toRad(150);

const RADII = C.blue;
const HALVES = C.gold;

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
  return {
    idea: {
      title: "The radius through a chord's midpoint",
      text: "The radius through the midpoint $M$ of a chord $AB$ meets it at a right angle, and the radius at right angles to a chord passes through its midpoint. Either way the two shaded triangles $OMA$ and $OMB$ have equal radii $OA = OB$ and share the side $OM$. If $AM = MB$ they are congruent by SSS, so their equal angles at $M$, adding to $180^\\circ$, are each $90^\\circ$; if the angles at $M$ are right, they are congruent by HL, so $AM = MB$.",
    },

    likes: [
      {
        title: "Finding the middle of a pizza",
        text: "To cut a round pizza fairly you need its centre. Lay a knife across it anywhere, as a chord, and find the middle of that cut: the line through it at a right angle runs straight through the centre. Do it with a second cut, and the two lines cross at the centre.",
      },
    ],

    uses: [
      {
        title: "Finding the centre of a wooden disc",
        text: "Woodturners need the exact centre of a round blank before mounting it on the lathe. Draw any two chords across it, mark each one's midpoint, and draw the line at right angles through each midpoint. Both lines pass through the centre, so it lies where they cross.",
        tags: ["carpentry", "trade-tricks"],
        image: {
          src: discCentreImage,
          caption: "Finding the centre of a wooden disc: the perpendicular bisectors of any two chords both pass through the centre, so it lies where they cross.",
          alt: "A round wooden blank seen from above with two dashed gold chords; a dashed line at right angles through each chord's midpoint, with right-angle marks, and the two lines meet at a gold dot in the centre.",
        },
      },
      {
        title: "Setting out a curved arch",
        text: "A builder wants a shallow arch over a doorway 2 metres wide, rising 0.5 metres in the middle. The line from the centre of the circle through the top of the arch is perpendicular to the span and halves it, which makes a right triangle with legs 1 and $R - 0.5$ and hypotenuse $R$. So $R^2 = 1^2 + (R - 0.5)^2$, giving $R = 1.25$ metres: they swing a string that long from a peg to draw the curve.",
        tags: ["building"],
        image: {
          src: doorArchImage,
          caption: "Setting out a shallow arch over a doorway: the line from the circle's centre through the top of the arch halves the span at right angles, so a right triangle gives the radius of string to swing.",
          alt: "A wall with an arched doorway; a peg below the arch, a dashed gold vertical from the peg through the arch's top, the halved span marked with ticks, and the right triangle of peg, half span and string outlined in dashed gold.",
        },
      },
    ],

    draw(g) {
      const M = mid(A, B);
      const N = polar(O, R, angleOf(sub(M, O)));

      g.circle(O, R, { color: C.dim, width: 2 });
      g.polygon([O, M, A], { fill: tint(C.blue, 0.22), stroke: null });
      g.polygon([O, M, B], { fill: tint(C.violet, 0.22), stroke: null });
      g.segment(O, N, { color: HALVES, width: 2.5 });
      g.angle(O, M, A, { color: HALVES, r: 15, width: 2 });
      g.ticks(A, M, 1, { color: HALVES });
      g.ticks(M, B, 1, { color: HALVES });

      g.segment(A, B, { color: g.accent, width: 4 });
      for (const end of [A, B]) {
        g.segment(O, end, { color: RADII, width: 2.5 });
        g.ticks(O, end, 2, { color: RADII });
      }
      g.point(M, { color: HALVES });
      g.label(M, "M", { color: HALVES, bold: true, dx: 14, dy: -14 });
      g.point(O);
      g.label(O, "O", { bold: true, dy: 18 });
    },

    readout() {
      const M = mid(A, B);
      const AM = dist(A, M);
      const MB = dist(M, B);
      const atM = toDeg(angleAt(O, M, A));
      return [
        { label: "Halves of the chord", tex: `AM = ${fmt(AM, 2)},\\quad MB = ${fmt(MB, 2)}`, tone: holds(agree(AM, MB)) },
        { label: "Radius meets chord", tex: `\\angle OMA = ${fmt(atM)}^\\circ`, tone: holds(agree(atM, 90)) },
        { label: "Radii", tex: `OA = ${fmt(dist(O, A), 2)},\\quad OB = ${fmt(dist(O, B), 2)}`, tone: holds(agree(dist(O, A), dist(O, B))) },
      ];
    },
  };
});
