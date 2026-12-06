// The angles of a triangle sum to 180°. The finished figure holds the proof:
// the line through C parallel to AB, with the two base angles copied up
// beside the third, where the three of them visibly fill a straight line. Two
// hands framing a triangle squish it; without them, the corners are dragged.

import { C } from "../draw.ts";
import { add, angleAt, fmt, inBox, normalize, scale, sub, toDeg, type Constraint } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import { triangleOf } from "../kit/two-hands.ts";
import fireLookoutImage from "../../images/fire-lookout.svg";
import halfMoonRightAngleImage from "../../images/half-moon-right-angle.svg";
import roofRidgeAngleImage from "../../images/roof-ridge-angle.svg";

const ALPHA = C.gold;
const BETA = C.blue;
const GAMMA = C.pink;

/** A degree value in a formula, linked to the figure's mark for `id`. */
const deg = (id: string, value: number): string => term(id, `${fmt(value)}^\\circ`);

/** The angle names as formula terms, linked to their marks on the figure. */
const T = {
  alpha: term("alpha", "\\alpha"),
  beta: term("beta", "\\beta"),
  gamma: term("gamma", "\\gamma"),
};

export default lesson((s) => {
  // Dragged, A and B stay below C, so the triangle never flips or flattens.
  // Held between two hands, it goes wherever the hands put it on the stage.
  let held = false;
  const stage = inBox(-7.5, 7.5, -4.6, 4.6);
  const within =
    (drag: Constraint): Constraint =>
    (p) =>
      held ? stage(p) : drag(p);
  const A = s.point(-4.5, -2.6, { label: "A", constrain: within(inBox(-7.5, 7.5, -4.6, 0)) });
  const B = s.point(4, -2.6, { label: "B", constrain: within(inBox(-7.5, 7.5, -4.6, 0)) });
  const P = s.point(1.2, 2.4, { label: "C", constrain: within(inBox(-6.5, 6.5, 1.2, 4.2)) });

  const angles = () => ({
    alpha: toDeg(angleAt(B, A, P)),
    beta: toDeg(angleAt(A, B, P)),
    gamma: toDeg(angleAt(A, P, B)),
  });

  return {
    idea: {
      title: "The angles of a triangle",
      text: "The three angles of any triangle add up to a straight angle: $\\alpha + \\beta + \\gamma = 180^\\circ$. The dashed line through $C$ runs parallel to $AB$, and each side from $C$ crosses the two parallels, so its alternate interior angles are equal: $\\alpha$ and $\\beta$ appear again at $C$. There they sit side by side with $\\gamma$ and fill the straight line exactly, however the triangle is squished between two hands or by its dragged corners.",
    },

    likes: [
      {
        title: "Tearing off the corners",
        text: "Cut any triangle out of paper, tear off its three corners and fit them together point to point. They always line up along a straight edge, however you cut the triangle: the three angles make a straight angle, $180^\\circ$.",
      },
      {
        title: "Turning a pencil round a triangle",
        text: "Lay a pencil along one side of a paper triangle. At each corner, turn it through that corner's angle so it lies along the next side. After all three corners it lies on the first side again but pointing the other way: it has turned a half turn, $180^\\circ$.",
      },
    ],

    uses: [
      {
        title: "The peak of a roof",
        text: "A simple roof truss is a triangle. If the roof rises at $35^\\circ$ at each eave, the angle at the ridge must be $180^\\circ - 2 \\cdot 35^\\circ = 110^\\circ$, which tells the carpenter how to cut the rafters where they meet.",
        tags: ["carpentry", "building"],
        image: {
          src: roofRidgeAngleImage,
          caption: "A roof truss: with the roof rising at 35° at each eave, the angle at the ridge must be 110°.",
          alt: "A house with a triangular timber roof frame outlined in dashed gold, angles of 35° marked at both eaves and 110° at the ridge.",
        },
      },
      {
        title: "Spotting a fire from two towers",
        text: "Two fire lookouts $5$ km apart both sight the same smoke, one at $60^\\circ$ and the other at $70^\\circ$ from the line joining the towers. The angle at the fire must be $180^\\circ - 60^\\circ - 70^\\circ = 50^\\circ$, so the whole triangle is known and the distance to the fire can be worked out.",
        tags: ["navigation"],
        image: {
          src: fireLookoutImage,
          caption: "Two fire lookouts: knowing the angle each one sights the smoke at tells you the third angle, at the fire, and so the whole triangle.",
          alt: "Two lookouts on posts on the ground and smoke and flames on a hill; a dashed gold triangle joins the two lookouts and the fire, with the angles at the lookouts marked.",
        },
      },
      {
        title: "How far away is the Sun?",
        text: "When the Moon is exactly half lit, sunlight strikes it square to our line of sight, so Earth, Moon and Sun make a triangle with its right angle at the Moon. In the third century BC Aristarchus judged the angle between the Moon and the Sun, seen from Earth, to be $87^\\circ$. That leaves $180^\\circ - 90^\\circ - 87^\\circ = 3^\\circ$ at the Sun, and a triangle that thin puts the Sun about $19$ times as far away as the Moon. The true angle is about $89.85^\\circ$, leaving only $0.15^\\circ$ at the Sun, which is really about $390$ times as far: the method was sound, but the angle is too close to $90^\\circ$ to judge by eye.",
        tags: ["astronomy"],
        image: {
          src: halfMoonRightAngleImage,
          caption: "The half Moon: Earth, Moon and Sun make a triangle with a right angle at the Moon, so the angle at the Sun is whatever the right angle and the angle at Earth leave of 180°.",
          alt: "Earth at the lower left, a half-lit Moon above it and the Sun at the right, joined by a dashed gold triangle against a starry sky, with a right-angle mark at the Moon labelled 90° and the angle at Earth labelled 87°.",
        },
      },
    ],

    draw(g, f) {
      const framed = triangleOf(f.hands);
      held = framed !== null;
      if (framed) {
        A.set(framed.A);
        B.set(framed.B);
        P.set(framed.C);
      }
      const along = normalize(sub(B, A));
      const E = sub(P, scale(along, 3)); // on A's side of C
      const D = add(P, scale(along, 3)); // on B's side of C

      g.polygon([A, B, P], { fill: "rgba(255, 255, 255, 0.05)" });

      g.line(E, D, { color: g.accent, width: 2, dash: [8, 6] });
      g.chevrons(E, P, 1, { color: g.accent });
      g.chevrons(A, B, 1, { color: g.accent });
      g.angle(A, P, E, { color: ALPHA, fill: true, label: "α", r: 34, term: "alpha" });
      g.angle(D, P, B, { color: BETA, fill: true, label: "β", r: 34, term: "beta" });

      g.angle(B, A, P, { color: ALPHA, fill: true, label: "α", r: 34, term: "alpha" });
      g.angle(P, B, A, { color: BETA, fill: true, label: "β", r: 34, term: "beta" });
      g.angle(A, P, B, { color: GAMMA, fill: true, label: "γ", r: 34, term: "gamma" });
    },

    key() {
      const { alpha, beta, gamma } = angles();
      return {
        label: "Angle sum",
        tex: `${T.alpha} + ${T.beta} + ${T.gamma} = ${deg("alpha", alpha)} + ${deg("beta", beta)} + ${deg("gamma", gamma)} = ${fmt(alpha + beta + gamma)}^\\circ`,
        tone: "good",
      };
    },
  };
});
