// An angle inscribed in a semicircle is a right angle: it stands on an arc of
// 180°, lit on the far side of the diameter AB, and an inscribed angle is
// half its arc.

import { C } from "../draw.ts";
import { angleAt, dist, fmt, polar, toRad, vec, wrapAngle, type Constraint } from "../geo.ts";
import { arcTex, bearing, degTex, nameOutside } from "../kit/circle-angles.ts";
import { lesson } from "../scene.ts";
import rightLawnSprinklerImage from "../../images/right-lawn-sprinkler.svg";
import roundTableCentreImage from "../../images/round-table-centre.svg";

const O = vec(0, 0.2);
const R = 3.8;
// How close (in radians of arc) P may come to either end of the diameter.
const GAP = 0.25;

const DIAMETER = C.gold;

/** On the circle, at least GAP away from each of the given directions. */
const clearOf = (others: () => number[]): Constraint => (p) => {
  let a = bearing(O, p);
  for (const b of others()) {
    const off = wrapAngle(a - b + Math.PI) - Math.PI;
    if (Math.abs(off) < GAP) a = b + (off < 0 ? -GAP : GAP);
  }
  return polar(O, R, a);
};

export default lesson((s) => {
  const start = { A: polar(O, R, toRad(190)), P: polar(O, R, toRad(65)) };
  const A = s.point(start.A.x, start.A.y);
  const P = s.point(start.P.x, start.P.y);
  A.constrain = clearOf(() => [bearing(O, P), bearing(O, P) + Math.PI]);
  P.constrain = clearOf(() => [bearing(O, A), bearing(O, A) + Math.PI]);

  const opposite = () => vec(2 * O.x - A.x, 2 * O.y - A.y);

  return {
    idea: {
      title: "The angle in a semicircle",
      text: "When $AB$ is a diameter, every angle $\\angle APB$ with its corner $P$ on the circle is a right angle. It is an inscribed angle, and the arc it stands on is the half of the circle beyond $AB$, lit in gold: $180^\\circ$. An inscribed angle is half its arc, so $\\angle APB = 90^\\circ$, wherever $P$ sits and however the diameter turns.",
    },

    likes: [
      {
        title: "A sliding ladder",
        text: "A ladder slides down a wall, its foot slipping out across the floor. Wall and floor meet at a right angle and the ladder is the hypotenuse, so its midpoint is always half a ladder's length from the corner: a paint spot at the middle traces a quarter circle.",
      },
      {
        title: "A set square between two nails",
        text: "Push the corner of a set square between two nails so each edge rests against one nail, then slide it round, keeping the edges on the nails. The corner traces a semicircle, with the two nails at the ends of its diameter.",
      },
    ],

    uses: [
      {
        title: "Finding the centre of a round table",
        text: "Lay a carpenter's square with its corner on the edge of the table and mark where its two edges cross the rim: the line joining the marks is a diameter. Do it again from another spot, and the two diameters cross at the centre.",
        tags: ["carpentry", "trade-tricks"],
        image: {
          src: roundTableCentreImage,
          caption: "Finding a round table's centre: a carpenter's square with its corner on the rim marks the ends of a diameter, and two such diameters cross at the centre.",
          alt: "Top-down round wooden table with a steel carpenter's square whose corner touches the rim, gold dots where its edges cross the rim, and two dashed gold diameters crossing at a gold centre dot.",
        },
      },
      {
        title: "One sprinkler for a right-angled lawn",
        text: "To reach all three corners of a lawn shaped like a right triangle with one sprinkler set to the shortest throw, put it at the midpoint of the longest side. That point is the same distance from all three corners.",
        tags: ["gardening"],
        image: {
          src: rightLawnSprinklerImage,
          caption: "A right-angled lawn: a sprinkler at the midpoint of the longest side is the same distance from all three corners, so one throw reaches them all.",
          alt: "Top-down right-triangle lawn with a sprinkler at the middle of its longest side, dashed gold lines to the three corners and a dashed gold circle through all three.",
        },
      },
    ],

    draw(g) {
      const B = opposite();
      const a = bearing(O, A);
      // The semicircle the angle stands on is the one P is not on.
      const arcFrom = wrapAngle(bearing(O, P) - a) < Math.PI ? a + Math.PI : a;

      g.circle(O, R, { color: C.dim, width: 2 });
      g.arc(O, R, arcFrom, arcFrom + Math.PI, { color: DIAMETER, width: 6 });
      g.angleMark(O, arcFrom, arcFrom + Math.PI, { color: DIAMETER, fill: true, r: 20 });
      nameOutside(g, O, polar(O, R, arcFrom + Math.PI / 2), "180°", { color: DIAMETER, push: 20 });

      g.segment(A, B, { color: DIAMETER, width: 4 });
      g.segment(P, A);
      g.segment(P, B);
      g.angle(A, P, B, { color: g.accent, fill: true, r: 30 });
      g.point(O, { color: C.ink, label: "O" });
      g.point(B, { color: DIAMETER });
      nameOutside(g, O, A, "A");
      nameOutside(g, O, B, "B", { push: 18 });
      nameOutside(g, O, P, "P");
    },

    readout() {
      const B = opposite();
      const pa = dist(P, A);
      const pb = dist(P, B);
      const ab = dist(A, B);
      return [
        { label: "Diameter", tex: `AB = 2r = 2(${fmt(R)}) = ${fmt(ab)}` },
        { label: "Angle in the semicircle", tex: `\\angle APB = ${degTex(angleAt(A, P, B))}`, tone: "good" },
        { label: "Half the arc it stands on", tex: `\\tfrac12\\,${arcTex("AB")} = \\tfrac12(180^\\circ) = 90^\\circ` },
        {
          label: "So Pythagoras holds",
          tex: `PA^2 + PB^2 = ${fmt(pa * pa + pb * pb)},\\quad AB^2 = ${fmt(ab * ab)}`,
        },
      ];
    },
  };
});
