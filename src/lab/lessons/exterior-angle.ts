// The exterior angle theorem. Side AC of a triangle runs on past C; the angle
// it makes there with CB equals the sum of the two interior angles at A and B.
// The finished figure shows why at once: a line through C parallel to AB
// cuts the exterior angle into a copy of each.

import { C } from "../draw.ts";
import { add, angleAt, fmt, inBox, normalize, scale, sub, toDeg, type Vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import lighthouseBowAngleImage from "../../images/lighthouse-bow-angle.svg";
import propertyCornerTurnsImage from "../../images/property-corner-turns.svg";
import racetrackTurnsImage from "../../images/racetrack-turns.svg";

const ALPHA = C.gold;
const BETA = C.blue;
const GAMMA = C.pink;
const DELTA = C.green;
const EXTEND = 2.4; // how far AC runs past C

/** A degree value in a formula, linked to the figure's mark for `id`. */
const deg = (id: string, value: number): string => term(id, `${fmt(value)}^\\circ`);

/** The angle names as formula terms, linked to their marks on the figure. */
const T = {
  alpha: term("alpha", "\\alpha"),
  beta: term("beta", "\\beta"),
  gamma: term("gamma", "\\gamma"),
  delta: term("delta", "\\delta"),
};

/** The point `far` beyond `to` on the ray from `from` through `to`. */
const beyond = (from: Vec, to: Vec, far: number): Vec => add(to, scale(normalize(sub(to, from)), far));

export default lesson((s) => {
  // A is left of C and both stay below B, so the triangle never flips or flattens.
  const A = s.point(-5, -2.2, { label: "A", constrain: inBox(-6.2, -2, -3, -0.8) });
  const P = s.point(2, -2.2, { label: "C", constrain: inBox(0.5, 4, -3, -0.8) });
  const B = s.point(-1.5, 2.6, { label: "B", constrain: inBox(-5, 5, 1, 3.2) });

  const angles = () => ({
    alpha: toDeg(angleAt(P, A, B)),
    beta: toDeg(angleAt(A, B, P)),
    gamma: toDeg(angleAt(A, P, B)),
    delta: toDeg(angleAt(beyond(A, P, EXTEND), P, B)),
  });

  return {
    idea: {
      title: "The exterior angle",
      text: "The three angles of a triangle add up to $180^\\circ$, and so do the two supplementary angles $\\gamma$ and $\\delta$ that make a straight line at $C$. Take $\\gamma$ from both and what is left matches: the exterior angle $\\delta$ is the sum of the two interior angles at the other corners, $\\delta = \\alpha + \\beta$. The dashed line through $C$, parallel to $AB$, shows the copy of $\\alpha$ and the copy of $\\beta$ that fill $\\delta$.",
    },

    likes: [
      {
        title: "Splitting the same bill two ways",
        text: "Suppose you, Ana and Ben split a $180$ dollar bill, and on another night you and Dana split a bill of the same size, with you paying the same both times. Dana must have paid what Ana and Ben did together. At $C$, $\\gamma$ is you: inside it shares $180^\\circ$ with $\\alpha$ and $\\beta$, outside with $\\delta$ alone, so $\\delta = \\alpha + \\beta$.",
      },
      {
        title: "Walking round a triangular park",
        text: "Walk round the edge of a triangular park, turning at each corner. Back at the start you face the way you began, having turned exactly once round, so the three turns, the exterior angles, add up to $360^\\circ$. This only works while every corner turns the same way.",
      },
    ],

    uses: [
      {
        title: "How far away is that lighthouse?",
        text: "Ship navigators use a trick called doubling the angle on the bow. They note the angle between the ship's path and a lighthouse, then keep sailing straight until that angle has doubled. The new angle is an exterior angle of the triangle made by the two ship positions and the lighthouse, so it equals the old angle plus the angle at the lighthouse. It is also twice the old angle, so the angle at the lighthouse must equal the old angle, so two sides of the triangle are equal: the lighthouse is exactly as far away as the distance the ship sailed in between, which the navigator knows from speed and time.",
        tags: ["navigation", "trade-tricks"],
        image: {
          src: lighthouseBowAngleImage,
          caption: "Doubling the angle on the bow: when the angle to the lighthouse has doubled, the lighthouse is as far away as the ship has sailed since.",
          alt: "A lighthouse on an island and a boat at two positions along a straight course; a dashed gold triangle joins the two positions and the lighthouse, the course runs on with an arrow, the first angle and the doubled exterior angle are marked, and tick marks show the distance sailed equals the distance to the lighthouse.",
        },
      },
      {
        title: "Checking the corners of a property",
        text: "When surveyors map the edge of a piece of land, like a backyard, they walk from corner to corner and measure how much they turn at each one. Those turns are the exterior angles of the outline, so for a lot whose corners all point outward they must add up to $360^\\circ$. If the turns add up to $361^\\circ$, the surveyor knows a measurement is off before anyone builds a fence in the wrong place.",
        tags: ["navigation", "building"],
        image: {
          src: propertyCornerTurnsImage,
          caption: "Surveying a plot: the turns made walking round its corners are its exterior angles, which must add up to 360°.",
          alt: "A top view of a five-sided green plot with a house in the middle and posts at each corner; the boundary is dashed gold, each side is extended past its corner, and an arc marks the turn at every corner, labelled 360°.",
        },
      },
      {
        title: "Which way does a racetrack run?",
        text: "Game engines often need to know whether the outline of a track, a room or a lake was drawn clockwise or counterclockwise, because that decides which side counts as inside. One way is to add up the turn at every corner, counting left turns as positive and right turns as negative. Going all the way round counterclockwise, the turns total $+360^\\circ$; clockwise, they total $-360^\\circ$.",
        tags: ["game-design"],
        image: {
          src: racetrackTurnsImage,
          caption: "A racetrack outline: going round it counterclockwise, the turns at its corners total +360°, with the one right-hand bend counting as negative.",
          alt: "A top view of a six-cornered racetrack with a red car; a dashed gold outline runs along the track with direction arrows, each side is extended past its corner, and arcs mark the turn at every corner, one of them turning the opposite way, labelled 360°.",
        },
      },
    ],

    draw(g) {
      const D = beyond(A, P, EXTEND);
      // The ray from C parallel to AB cuts δ into a copy of α and a copy of β.
      const N = add(P, scale(normalize(sub(B, A)), EXTEND));

      g.polygon([A, P, B], { fill: "rgba(255, 255, 255, 0.05)" });
      g.segment(P, D, { color: C.dim });
      g.segment(P, N, { color: C.dim, width: 2, dash: [8, 6] });
      g.chevrons(A, B, 1, { color: C.dim });
      g.chevrons(P, N, 1, { color: C.dim });
      g.angle(D, P, B, { color: DELTA, fill: true, r: 82, label: "δ", term: "delta" });
      g.angle(D, P, N, { color: ALPHA, fill: true, r: 58, label: "α", term: "alpha" });
      g.angle(N, P, B, { color: BETA, fill: true, r: 58, label: "β", term: "beta" });

      g.angle(P, A, B, { color: ALPHA, fill: true, r: 34, label: "α", term: "alpha" });
      g.angle(A, B, P, { color: BETA, fill: true, r: 34, label: "β", term: "beta" });
      g.angle(A, P, B, { color: GAMMA, fill: true, r: 34, label: "γ", term: "gamma" });
      g.point(D, { label: "D", color: C.dim });
    },

    readout() {
      const { alpha, beta, gamma, delta } = angles();
      return [
        { label: "Remote interior angles", tex: `${T.alpha} + ${T.beta} = ${deg("alpha", alpha)} + ${deg("beta", beta)} = ${fmt(alpha + beta)}^\\circ` },
        { label: "Angle sum of the triangle", tex: `${T.alpha} + ${T.beta} + ${T.gamma} = ${fmt(alpha + beta + gamma)}^\\circ` },
        { label: "Straight line at C", tex: `${T.gamma} + ${T.delta} = ${deg("gamma", gamma)} + ${deg("delta", delta)} = ${fmt(gamma + delta)}^\\circ` },
      ];
    },

    key() {
      const { delta } = angles();
      return { label: "Exterior angle", tex: `${T.delta} = ${T.alpha} + ${T.beta} = ${deg("delta", delta)}`, tone: "good" };
    },
  };
});
