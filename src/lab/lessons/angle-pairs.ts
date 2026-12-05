// Vertical angles. Two lines through O make four angles, and the ones facing
// each other across O are equal. The finished figure shows why: neighbours
// along either line are supplementary, so α and θ are both what β leaves of a
// straight angle, and β and φ are both what α leaves.

import { C } from "../draw.ts";
import { angleAt, angleOf, fmt, onCircle, sub, toDeg, vec } from "../geo.ts";
import { onCircleClearOf } from "../kit/circles.ts";
import { lesson, term } from "../scene.ts";
import streetCrossingAnglesImage from "../../images/street-crossing-angles.svg";

const O = vec(0, 0);
const REACH = 3.6;
const MIN_ANGLE = 0.3; // radians kept between the two lines
const PAIR_ONE = C.gold; // α and θ
const PAIR_TWO = C.blue; // β and φ
const LINE_P = C.green;
const LINE_Q = C.violet;

/** A degree value in a formula, linked to the figure's mark for `id`. */
const deg = (id: string, value: number): string => term(id, `${fmt(value)}^\\circ`);

/** The angle names as formula terms, linked to their marks on the figure. */
const T = {
  alpha: term("alpha", "\\alpha"),
  beta: term("beta", "\\beta"),
  theta: term("theta", "\\theta"),
  phi: term("phi", "\\varphi"),
};

export default lesson((s) => {
  const P = s.point(3.5, -0.8, { label: "P", color: LINE_P, constrain: onCircle(O, REACH) });
  const Q = s.point(1.2, 3.4, {
    label: "Q",
    color: LINE_Q,
    constrain: onCircleClearOf(
      O,
      () => REACH,
      () => [angleOf(sub(P, O)), angleOf(sub(O, P))],
      MIN_ANGLE,
    ),
  });

  const figure = () => {
    Q.set(Q); // P may have swung onto Q's line
    const P2 = sub(O, sub(P, O));
    const Q2 = sub(O, sub(Q, O));
    return {
      P2,
      Q2,
      alpha: toDeg(angleAt(P, O, Q)),
      beta: toDeg(angleAt(Q, O, P2)),
      theta: toDeg(angleAt(P2, O, Q2)),
      phi: toDeg(angleAt(Q2, O, P)),
    };
  };

  return {
    idea: {
      title: "Vertical angles are equal",
      text: "Two crossing lines make four angles at $O$, and the two facing each other across $O$, the vertical angles, are always equal: $\\alpha = \\theta$ and $\\beta = \\varphi$. The reason is in the two lines: $\\alpha$ and $\\beta$ sit side by side along line $PP'$ and fill it, $180^\\circ$, while $\\theta$ and $\\beta$ fill line $QQ'$ the same way. So $\\alpha$ and $\\theta$ are each what $\\beta$ leaves of a straight angle, and the same argument round the other way gives $\\beta = \\varphi$.",
    },

    likes: [
      {
        title: "Opening scissors",
        text: "The two blades of a pair of scissors carry straight on through the screw to become the handles, so they are two straight lines crossing. Open the handles wider and the blades open by exactly the same amount: the angle between the handles and the angle between the blades are vertical angles.",
      },
      {
        title: "A side road off a straight road",
        text: "Where a side road meets a straight main road, it makes two angles with it, one on each side. Swing the side road round and one angle grows by exactly what the other loses, because together they always fill the straight road's $180^\\circ$.",
      },
    ],

    uses: [
      {
        title: "Measuring an angle you cannot stand in",
        text: "Two straight streets cross, and a surveyor needs the angle on the corner where a building stands. They measure the opposite angle across the crossing instead: vertical angles are equal, and the neighbouring angles are each $180^\\circ$ minus it.",
        tags: ["navigation", "trade-tricks"],
        image: {
          src: streetCrossingAnglesImage,
          caption: "Two crossing streets: the angle on the built-up corner equals the vertically opposite angle across the crossing, which the surveyor can measure.",
          alt: "A top view of two straight streets crossing, with dashed gold centre lines; a house fills one corner, and matching double gold arcs mark that corner's angle and the opposite one.",
        },
      },
    ],

    draw(g) {
      const { P2, Q2 } = figure();

      g.line(P, P2, { color: C.ink });
      g.line(Q, Q2, { color: C.ink });
      g.segment(P, P2, { color: LINE_P, width: 5, alpha: 0.6 });
      g.segment(Q, Q2, { color: LINE_Q, width: 5, alpha: 0.6 });

      g.angle(P, O, Q, { color: PAIR_ONE, fill: true, r: 40, label: "α", term: "alpha" });
      g.angle(Q, O, P2, { color: PAIR_TWO, fill: true, r: 40, label: "β", term: "beta" });
      g.angle(P2, O, Q2, { color: PAIR_ONE, fill: true, r: 40, label: "θ", term: "theta" });
      g.angle(Q2, O, P, { color: PAIR_TWO, fill: true, r: 40, label: "φ", term: "phi" });

      g.point(P2, { label: "P′", color: LINE_P });
      g.point(Q2, { label: "Q′", color: LINE_Q });
      g.point(O, { label: "O" });
    },

    readout() {
      const { alpha, beta, theta, phi } = figure();
      return [
        { label: "Along line PP′", tex: `${T.alpha} + ${T.beta} = ${deg("alpha", alpha)} + ${deg("beta", beta)} = ${fmt(alpha + beta)}^\\circ` },
        { label: "Along line QQ′", tex: `${T.theta} + ${T.beta} = ${deg("theta", theta)} + ${deg("beta", beta)} = ${fmt(theta + beta)}^\\circ` },
        { label: "The other vertical pair", tex: `${T.beta} = ${T.phi} = ${deg("phi", phi)}`, tone: "good" },
      ];
    },

    key() {
      const { theta } = figure();
      return { label: "Vertical angles", tex: `${T.alpha} = ${T.theta} = ${deg("theta", theta)}`, tone: "good" };
    },
  };
});
