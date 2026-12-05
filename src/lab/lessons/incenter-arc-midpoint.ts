// The bisector of angle A meets the circumcircle again at D. Then D is the
// midpoint of arc BC, and DB = DI = DC, where I is the incentre: an angle
// chase shows triangle DBI has equal angles at B and I. The finished figure
// marks the whole chase at once, with the circle about D through B, I and C.

import { C } from "../draw.ts";
import { angleAt, angleOf, clamp, dist, fmt, incenter, lineCircle, polar, sub, toDeg, toRad, vec, wrapAngle, type Constraint } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import shipSextantFixImage from "../../images/ship-sextant-fix.svg";
import triangleGardenRoundBedImage from "../../images/triangle-garden-round-bed.svg";

const O = vec(0, 0.2);
const RADIUS = 3.7;

const HALF_A = C.gold; // α, half of angle A
const HALF_B = C.blue; // β, half of angle B
const SUM = C.pink; // α + β

/** Hold a point to the arc of the circumcircle within `half` degrees of `middle`. */
function onArc(middle: number, half: number): Constraint {
  return (p) => {
    const off = wrapAngle(angleOf(sub(p, O)) - toRad(middle) + Math.PI) - Math.PI;
    return polar(O, RADIUS, toRad(middle) + clamp(off, -toRad(half), toRad(half)));
  };
}

export default lesson((s) => {
  // Three separate arcs: A above, B lower left, C lower right. The triangle
  // can never flatten, and D always lands on the bottom arc between B and C.
  const A = s.point(-1.6, 3.5, { label: "A", constrain: onArc(90, 65) });
  const B = s.point(-3.2, -1.8, { label: "B", constrain: onArc(215, 30) });
  const P = s.point(3.4, -1.4, { label: "C", constrain: onArc(325, 30) });

  function figure() {
    const I = incenter(A, B, P);
    // Line AI cuts the circle at A and at D; D is the one that is not A.
    const hits = lineCircle(A, I, O, RADIUS);
    const D = hits.reduce((far, h) => (dist(h, A) > dist(far, A) ? h : far), A);
    return { I, D };
  }

  return {
    idea: {
      title: "The incentre and the arc midpoint",
      text: "The bisector from $A$ runs through the incentre $I$ and meets the circle again at $D$, the midpoint of arc $BC$: the equal angles $\\alpha$ at $A$ cut off equal arcs, so $DB = DC$. The angle $DBC$ stands on the same arc as $DAC$, so $\\angle DBI = \\alpha + \\beta$, and $\\angle BID$, an exterior angle of triangle $ABI$, is $\\alpha + \\beta$ too. So triangle $DBI$ is isosceles and $DB = DI = DC$: the dashed circle about $D$ passes through $B$, $I$ and $C$.",
    },

    likes: [
      {
        title: "Looking at a goal from round a circle",
        text: "Stand anywhere on a circle through both goalposts $B$ and $C$, on the same side of the goal, and the goal looks equally wide: equal inscribed angles see equal arcs. So if, from $A$, you split your view of the goal exactly in half, your line of sight carries on to the point of the circle midway between the posts on the far side. That is why the bisector lands at $D$, the midpoint of arc $BC$.",
      },
      {
        title: "An A-frame stepladder",
        text: "A stepladder with equal legs makes equal angles with the floor, and if the angles are equal the legs must be too. In the lesson, $D$ is the top of the ladder and $B$ and $I$ are its feet. The angle chase shows the angles at $B$ and $I$ are both $\\alpha + \\beta$, so the legs $DB$ and $DI$ are equal.",
      },
    ],
    uses: [
      {
        title: "Fixing a ship's position",
        text: "Coastal navigators measure the angle between two landmarks, such as two lighthouses, with a sextant held sideways. Every point from which that angle looks the same lies on one circle through the two landmarks, the inscribed-angle fact at the heart of this lesson. A second angle to a third landmark gives a second circle, and the ship is where they cross.",
        tags: ["navigation"],
        image: {
          src: shipSextantFixImage,
          caption: "A navigator's fix: every point that sees two lighthouses at the same angle lies on one arc through both, so the ship is somewhere on that arc.",
          alt: "Two lighthouses on a shore and a boat at sea, with gold lines from the boat to each lighthouse, the angle between them marked, and a dashed gold arc through the lighthouses and the boat.",
        },
      },
      {
        title: "A round flower bed in a triangular garden",
        text: "The largest circle that fits inside a triangular plot is centred at the incentre $I$, the point equally far from all three sides. That is where to put a round flower bed, a fountain or a rotating sprinkler meant to reach each fence equally. The lesson gives a way to find $I$ with a compass: it is where the circle about $D$ through $B$ and $C$ meets the bisector $AD$.",
        tags: ["gardening"],
        image: {
          src: triangleGardenRoundBedImage,
          caption: "A triangular garden: the largest round flower bed that fits is centred at the incentre, the point equally far from all three fences.",
          alt: "A triangular lawn fenced in wood with a round bed of pink flowers inside, a dashed gold circle touching all three fences and dashed gold radii from its centre to each fence.",
        },
      },
    ],

    draw(g) {
      const { I, D } = figure();

      g.circle(O, RADIUS, { color: C.dim, width: 2 });
      g.polygon([A, B, P], { fill: "rgba(255, 255, 255, 0.05)" });

      // Only the arc inside the circumcircle: counter-clockwise from C, through I, to B.
      const from = angleOf(sub(P, D));
      const sweep = wrapAngle(angleOf(sub(B, D)) - from);
      g.arc(D, dist(D, B), from, from + sweep, { color: g.accent, width: 2, dash: [6, 6] });
      g.segment(B, I, { color: HALF_B, width: 2.5 });
      g.angle(A, B, I, { color: HALF_B, fill: true, r: 38, label: "β" });
      g.angle(I, B, P, { color: HALF_B, fill: true, r: 38, label: "β" });
      g.angle(P, B, D, { color: HALF_A, fill: true, r: 38, label: "α" });
      g.angle(B, I, D, { color: SUM, fill: true, r: 28, label: "α+β" });

      g.segment(A, I, { color: C.ink, width: 2.5 });
      g.segment(D, B, { color: g.accent, term: "d" });
      g.segment(D, P, { color: g.accent, term: "d" });
      g.segment(D, I, { color: g.accent, term: "d" });
      g.angle(B, A, D, { color: HALF_A, fill: true, r: 40, label: "α" });
      g.angle(D, A, P, { color: HALF_A, fill: true, r: 40, label: "α" });
      for (const end of [B, P, I]) g.ticks(D, end, 2, { color: g.accent });

      g.point(I, { color: C.green });
      g.label(I, "I", { color: C.green, dx: 13, dy: 4 });
      g.point(D, { color: g.accent });
      g.label(D, "D", { color: g.accent, dy: -18 });
    },

    readout() {
      const { I, D } = figure();
      const alpha = toDeg(angleAt(B, A, P)) / 2;
      const beta = toDeg(angleAt(A, B, P)) / 2;
      return [
        { label: "Half angles", tex: `\\alpha = ${fmt(alpha)}^\\circ,\\quad \\beta = ${fmt(beta)}^\\circ` },
        { label: "Their sum", tex: `\\alpha + \\beta = ${fmt(alpha + beta)}^\\circ` },
        { label: "Measured at B", tex: `\\angle DBI = ${fmt(toDeg(angleAt(D, B, I)))}^\\circ`, tone: "good" },
        { label: "Measured at I", tex: `\\angle BID = ${fmt(toDeg(angleAt(B, I, D)))}^\\circ`, tone: "good" },
      ];
    },

    key() {
      const { D } = figure();
      return { label: "Three equal lengths", tex: `DB = DI = DC = ${term("d", fmt(dist(D, B), 2))}`, tone: "good" };
    },
  };
});
