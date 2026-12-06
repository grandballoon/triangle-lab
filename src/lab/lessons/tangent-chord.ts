// The angle between a tangent and a chord through the point of contact is
// half the arc the chord cuts off, and so equals any inscribed angle standing
// on that arc.
//
// The finished figure carries the proof. The radius OT meets the tangent
// square on (circle-parts states it). The diameter through T makes a right
// triangle with the chord (an angle in a semicircle), and two angles that are
// both complements of the same angle are equal. B is held to the half of the
// circle where the tangent–chord angle is acute, which is the case the
// diameter argument covers.

import { C } from "../draw.ts";
import { angleAt, polar, toRad, vec, wrapAngle } from "../geo.ts";
import { arcTex, bearing, clampToArc, degTex, nameOutside } from "../kit/circle-angles.ts";
import { lesson, term } from "../scene.ts";
import railwayStraightToCurveImage from "../../images/railway-straight-to-curve.svg";
import roadCurvePegsImage from "../../images/road-curve-pegs.svg";

const O = vec(0, 0.6);
const R = 3.5;
const GAP = 0.3;
const DOWN = -Math.PI / 2;
const T = polar(O, R, DOWN);
const D = polar(O, R, -DOWN);
// The tangent at T, with S marking the side the chord leans toward.
const LEFT_END = vec(-7.2, T.y);
const RIGHT_END = vec(7.2, T.y);
const S = vec(6.4, T.y);

const ARC = C.gold;
const AUX = C.violet;
const COMPLEMENT = C.green;

export default lesson((s) => {
  const b0 = polar(O, R, toRad(20));
  const p0 = polar(O, R, toRad(150));
  // B stays on the right half, so arc TB is under 180° and ∠STB is acute.
  const B = s.point(b0.x, b0.y, {
    constrain: (p) => polar(O, R, clampToArc(bearing(O, p), DOWN + GAP, Math.PI - 2 * GAP)),
  });
  // P stays on the rest of the circle, between B and T.
  const P = s.point(p0.x, p0.y, {
    constrain: (p) => {
      const from = bearing(O, B) + GAP;
      return polar(O, R, clampToArc(bearing(O, p), from, DOWN + 2 * Math.PI - GAP - from));
    },
  });

  const measure = () => {
    P.set(P); // B may have moved past it
    return {
      arc: wrapAngle(bearing(O, B) - DOWN),
      theta: angleAt(S, T, B),
      inscribed: angleAt(T, P, B),
    };
  };

  return {
    idea: {
      title: "Tangent meets chord",
      text: "The angle between a tangent and a chord through its point of contact $T$ is half the arc the chord cuts off, so it equals any inscribed angle standing on that arc: $\\angle STB = \\angle TPB = \\tfrac12\\,\\overset{\\frown}{TB}$. The diameter $TD$ shows why. It meets the tangent square on, so $\\angle STB$ and the green $\\angle BTD$ make $90^\\circ$; the angle at $B$ stands in a semicircle, so $\\angle D$ and $\\angle BTD$ make $90^\\circ$ as well. Two complements of the same angle are equal, so $\\angle STB = \\angle D$, which is inscribed on arc $TB$.",
    },

    likes: [
      {
        title: "Looking ahead on a bend",
        text: "Driving round a steady curve, you face along the tangent. A lamppost further along the bend sits off to the side by an angle that is exactly half of how much the road will have turned by the time you reach it.",
      },
      {
        title: "Swinging a ball on a string",
        text: "Swing a ball round on a string and let go: it flies off along the tangent, square to the string. The string is the radius, and the radius meets the tangent at a right angle.",
      },
    ],

    uses: [
      {
        title: "Setting out a curved road",
        text: "Surveyors peg out a circular curve from the point where it leaves a straight. From there they turn off from the straight by the tangent–chord angle, half the arc, to sight each peg. On a curve of radius $200$ m with pegs $20$ m apart, each arc is $\\frac{20}{200}$ radians, about $5.73^\\circ$, so each peg is a further $2.86^\\circ$ round from the straight.",
        tags: ["navigation", "travel", "trade-tricks"],
        image: {
          src: roadCurvePegsImage,
          caption: "Setting out a road curve: from where it leaves the straight, the surveyor turns half each arc's angle off the straight line to sight every peg in turn.",
          alt: "Top-down road running straight then curving upward, a surveyor's tripod at the start of the curve, red pegs along the curve, and dashed gold lines from the tripod along the straight and to each peg.",
        },
      },
      {
        title: "Joining a straight to a curve",
        text: "When a designer runs a straight path or track into a circular bend, the bend's centre must lie on the line square to the straight at the join, because a radius meets its tangent at a right angle. Put the centre anywhere else and there is a kink where they meet.",
        tags: ["travel", "building"],
        image: {
          src: railwayStraightToCurveImage,
          caption: "A straight track running into a circular bend: the bend's centre lies on the line square to the straight at the join, so the track meets the curve without a kink.",
          alt: "Top-down railway track running straight then curving upward, with the straight continued as a dashed gold line, a dashed gold radius rising square from the join to a gold centre dot, and a right-angle mark at the join.",
        },
      },
    ],

    draw(g) {
      const m = measure();

      g.circle(O, R, { color: C.dim, width: 2 });
      g.arc(O, R, DOWN, DOWN + m.arc, { color: ARC, width: 6 });
      g.segment(LEFT_END, RIGHT_END, { width: 2.5 });

      // The diameter through T, square to the tangent, and the right triangle TBD.
      g.segment(T, D, { color: AUX, width: 2.5 });
      g.angle(O, T, S, { color: AUX, r: 22 });
      g.segment(D, B, { color: AUX, width: 2.5 });
      g.angle(T, B, D, { color: AUX, r: 22 });
      g.angle(B, T, D, { color: COMPLEMENT, fill: true, r: 54, label: true });
      g.angle(T, D, B, { color: g.accent, fill: true, r: 40, label: true, term: "theta" });
      g.point(D, { color: AUX });
      nameOutside(g, O, D, "D", { color: AUX, push: 18 });

      g.segment(P, T, { color: C.dim, width: 2 });
      g.segment(P, B, { color: C.dim, width: 2 });
      g.segment(T, B, { color: g.accent, width: 4 });
      g.angle(S, T, B, { color: g.accent, fill: true, r: 40, label: true, term: "theta" });
      g.angle(T, P, B, { color: g.accent, fill: true, r: 40, label: true, term: "theta" });

      g.point(O, { color: C.ink, label: "O" });
      g.point(T, { color: C.ink });
      g.label(T, "T", { bold: true, dy: -20 });
      g.label(S, "S", { color: C.dim, dy: -18 });
      nameOutside(g, O, B, "B");
      nameOutside(g, O, P, "P");
    },

    readout() {
      const m = measure();
      const atT = angleAt(B, T, D);
      return [
        { label: "Arc cut off by the chord", tex: `${arcTex("TB")} = ${degTex(m.arc)}` },
        { label: "Inscribed angle on the arc", tex: `\\angle TPB = ${degTex(m.inscribed)}` },
        { label: "Diameter ⟂ tangent", tex: `\\angle STB + \\angle BTD = ${degTex(m.theta + atT)}` },
        { label: "Right triangle TBD", tex: `\\angle D + \\angle BTD = ${degTex(angleAt(T, D, B) + atT)}` },
      ];
    },

    key() {
      const m = measure();
      return {
        label: "Tangent–chord angle",
        tex: `\\angle STB = \\tfrac12\\,${arcTex("TB")} = ${term("theta", degTex(m.theta))}`,
        tone: "good",
      };
    },
  };
});
