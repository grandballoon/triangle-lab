// Two secants from a point outside a circle make an angle equal to half the
// difference of the far and near arcs they cut off. One chord, from the far
// end of one secant to the near end of the other, makes a triangle in which an
// inscribed angle on the far arc is exterior and one on the near arc is
// interior; the finished figure draws that triangle and both inscribed angles
// at once. B and D can be slid to the ends of their arc, where a secant
// becomes a tangent.

import { C, tint } from "../draw.ts";
import { add, angleAt, both, dist, inBox, inRing, sub, toRad, vec, wrapAngle, type Vec } from "../geo.ts";
import { arcTex, bearing, degTex, farPair, nameOutside, nearPoint } from "../kit/circle-angles.ts";
import { lesson, term } from "../scene.ts";
import geostationaryCoverageImage from "../../images/geostationary-coverage.svg";
import issEarthHorizonImage from "../../images/iss-earth-horizon.svg";

const O = vec(2.2, 0.2);
const R = 3.3;
const GAP = 0.3;
// Closer than this, a secant's two crossings are drawn as one tangent point.
const MERGED = 0.06;

const FAR = C.blue;
const NEAR = C.gold;
const AUX = C.violet;

export default lesson((s) => {
  // The ring keeps P outside the circle; its inner edge lies inside the box.
  const P = s.point(-6.5, -1, { label: "P", constrain: both(inRing(O, R + 1, 30), inBox(-7.5, 7.5, -4.6, 4.6)) });
  const far = farPair(s, P, O, R, [toRad(-60), toRad(40)], GAP);
  const [B, D] = far.points;

  const measure = () => {
    far.settle();
    const A = nearPoint(P, B, O, R);
    const ptC = nearPoint(P, D, O, R);
    const b = bearing(O, B);
    const c = bearing(O, ptC);
    return {
      A,
      ptC,
      // A point on the second secant beyond C: toward D, and still well defined when C and D merge.
      beyondC: add(ptC, sub(D, P)),
      b,
      c,
      // Seen from P, the far arc runs counter-clockwise from B to D and the near one from C to A.
      farArc: wrapAngle(bearing(O, D) - b),
      nearArc: wrapAngle(bearing(O, A) - c),
    };
  };

  return {
    idea: {
      title: "Two secants from outside",
      text: "Two secants from a point $P$ outside a circle make an angle equal to half the difference of the arcs they cut off, the far arc $BD$ and the near arc $AC$: $\\angle P = \\tfrac12(\\overset{\\frown}{BD} - \\overset{\\frown}{AC})$. The dashed chord $BC$ shows why. In triangle $PBC$, the angle $\\angle BCD$ outside it at $C$ is inscribed on the blue far arc and the angle at $B$ on the gold near arc, so each is half its arc; and an exterior angle is the sum of the two far interior angles, so $\\angle BCD = \\angle P + \\angle PBC$.",
    },

    likes: [
      {
        title: "Standing near a round tower",
        text: "Look at a round tower from outside: the two edges you see are tangent lines from your eye. The tower takes up $180^\\circ$ minus the arc of wall you can see. Walk closer and you see less of its curve, so it looks wider.",
      },
      {
        title: "Two torches through a round tent",
        text: "Shine two torch beams from outside through a round tent. Each beam crosses the near wall, then the far wall. The beams' angle is half the far stretch between them minus half the near stretch: the near wall's stretch is taken away.",
      },
    ],

    uses: [
      {
        title: "How much Earth the space station sees",
        text: "From the International Space Station, about $400$ km up, the Earth fills about $140^\\circ$ of the view, between two tangent lines to it. The arc of Earth it can see is $180^\\circ - 140^\\circ = 40^\\circ$, which puts the horizon about $20^\\circ$, roughly $2200$ km, away along the ground in every direction.",
        tags: ["astronomy"],
        image: {
          src: issEarthHorizonImage,
          caption: "The space station sees the Earth fill about 140° of view between two tangent lines, so the arc of Earth it can see is 180° − 140° = 40°.",
          alt: "The space station just above a large Earth, with two dashed gold tangent lines spreading out from it to the horizon, labelled 140°, and the visible arc of Earth between them picked out in gold.",
        },
      },
      {
        title: "Coverage from a geostationary satellite",
        text: "A geostationary satellite, about $36\\,000$ km up, sees the whole Earth across only about $17.4^\\circ$. The arc it can see is $180^\\circ - 17.4^\\circ \\approx 162.6^\\circ$, so it reaches about $81^\\circ$ either side of the point below it, which is why such satellites cannot serve the far polar regions.",
        tags: ["astronomy"],
        image: {
          src: geostationaryCoverageImage,
          caption: "A distant geostationary satellite sees the whole Earth across only about 17.4°, so the arc it covers is about 162.6°, leaving the far polar regions out of reach.",
          alt: "A small Earth with ice caps at top and bottom and a satellite far to the right, with two dashed gold tangent lines meeting at the satellite and the large covered arc of Earth picked out in gold, the poles just beyond it.",
        },
      },
    ],

    draw(g) {
      const m = measure();
      const { A, ptC } = m;

      g.circle(O, R, { color: C.dim, width: 2 });
      g.arc(O, R, m.b, m.b + m.farArc, { color: FAR, width: 6 });
      g.arc(O, R, m.c, m.c + m.nearArc, { color: NEAR, width: 6 });

      g.polygon([P, B, ptC], { fill: tint(AUX, 0.14), stroke: null });
      g.segment(B, ptC, { color: AUX, width: 2.5, dash: [7, 6] });
      g.angle(B, ptC, m.beyondC, { color: FAR, fill: true, r: 40, label: true });
      g.angle(P, B, ptC, { color: NEAR, fill: true, r: 46, label: true });

      for (const end of [B, D]) {
        g.ray(P, end, { color: C.dim, width: 1.5 });
        g.segment(P, end);
      }
      g.angle(B, P, D, { color: g.accent, fill: true, r: 46, label: true, term: "angle" });

      const name = (near: Vec, farEnd: Vec, nearName: string, farName: string): void => {
        if (dist(near, farEnd) < MERGED) {
          nameOutside(g, O, farEnd, `${nearName} = ${farName}`, { push: 34 });
          return;
        }
        g.point(near, { color: C.ink });
        nameOutside(g, O, near, nearName, { push: 18 });
        nameOutside(g, O, farEnd, farName);
      };
      name(A, B, "A", "B");
      name(ptC, D, "C", "D");
    },

    readout() {
      const m = measure();
      return [
        { label: "Far arc", tex: `${arcTex("BD")} = ${degTex(m.farArc)}` },
        { label: "Near arc", tex: `${arcTex("AC")} = ${degTex(m.nearArc)}` },
        { label: "Inscribed on the far arc", tex: `\\angle BCD = ${degTex(angleAt(B, m.ptC, m.beyondC))}` },
        { label: "Inscribed on the near arc", tex: `\\angle PBC = ${degTex(angleAt(P, B, m.ptC))}` },
      ];
    },

    key() {
      const m = measure();
      return {
        label: "Angle between the secants",
        tex: `\\angle P = \\tfrac12(${degTex(m.farArc)} - ${degTex(m.nearArc)}) = ${term("angle", degTex(angleAt(B, P, D)))}`,
        tone: "good",
      };
    },
  };
});
