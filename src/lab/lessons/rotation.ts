// A rotation swings every point about a centre O through the same angle θ,
// keeping its distance from O. The learner drags the centre, the triangle and
// the image vertex A′ round its circle. The finished figure draws each
// vertex's equal spokes and the arc it sweeps, and the lines through AB and
// A′B′ crossing at θ. The proof that lines stay lines is its own lesson,
// rotation-lines.

import { C, type Draw } from "../draw.ts";
import {
  angleAt,
  angleOf,
  dist,
  fmt,
  inBox,
  lineLine,
  rotateAbout,
  sub,
  TAU,
  toDeg,
  toRad,
  vec,
  wrapAngle,
  type Vec,
} from "../geo.ts";
import {
  drawFigure,
  drawImage,
  IMAGE,
  mapTriple,
  ORIGINAL,
  testTriangle,
  type Triple,
} from "../kit/transformations.ts";
import { lesson, term } from "../scene.ts";
import circleOfFifthsTurnImage from "../../images/circle-of-fifths-turn.svg";
import clockMinuteHandTurnImage from "../../images/clock-minute-hand-turn.svg";
import photoQuarterTurnImage from "../../images/photo-quarter-turn.svg";

const START_ANGLE = toRad(70);
/** Below this the turn is too small to mark. */
const SMALL_ANGLE = toRad(1);
const STAGE_REACH = { x: 8.5, y: 5.2 };

/** An angle wrapped into (−π, π]: positive counter-clockwise. */
function signedAngle(a: number): number {
  const w = wrapAngle(a);
  return w > Math.PI ? w - TAU : w;
}

export default lesson((s) => {
  // The centre keeps to the left of the triangle, so no vertex can sit on it.
  const O = s.point(-1.5, -2.5, { label: "O", constrain: inBox(-7, 0, -4.3, 3) });
  const [A, B, K] = testTriangle(s, [vec(2, -3.5), vec(4.5, -0.5), vec(1.5, -0.5)], inBox(1, 7.5, -4.3, 3.5));

  // A′ rides the circle through A about O; where it sits on it is the angle.
  let theta = START_ANGLE;
  const start = rotateAbout(A, O, theta);
  const turned = s.point(start.x, start.y, {
    label: "A′",
    color: IMAGE,
    constrain: (p) => {
      theta = signedAngle(angleOf(sub(p, O)) - angleOf(sub(A, O)));
      return rotateAbout(A, O, theta);
    },
  });

  const turn = (p: Vec): Vec => rotateAbout(p, O, theta);
  const original = (): Triple => [A, B, K];

  /** The arc from direction `from`, swept by the signed angle `by`. */
  const sweep = (from: number, by: number): [number, number] => (by >= 0 ? [from, from + by] : [from + by, from]);

  return {
    idea: {
      title: "A turn about a point",
      text: "A rotation swings every point about the centre $O$ through the same angle $\\theta$, keeping its distance from $O$: each vertex and its image sit on matching ticked spokes, $OB = OB'$, and sweep the same marked angle, $\\angle BOB' = \\theta$. So the whole triangle turns as a rigid frame and its image is congruent, $A'B' = AB$. Every direction turns by $\\theta$ too, so the line through $AB$ and the line through $A'B'$ cross at exactly the angle of rotation. Only $O$ stays put.",
    },
    likes: [
      {
        title: "Opening a door",
        text: "Seen from above, the hinge is the centre $O$ and how far the door swings open is the angle $\\theta$. The handle and a point near the hinge both swing through the same angle, each staying as far from the hinge as it was, though the handle travels a longer arc. The door stays straight and the same width throughout, just as the rotated triangle keeps every length and every straight line.",
      },
      {
        title: "Turning a map to face the street",
        text: "When you turn a paper map round so that its streets point the same way as the real ones, every street on the map turns through the same angle. If you turn the map by $30^\\circ$, each street's new direction makes exactly $30^\\circ$ with its old one, which is why a line and its image cross at the angle of rotation. If you spun the map about a pin pushed through it, the pin would be the one point that stays put.",
      },
    ],
    uses: [
      {
        title: "Reading the angle on a clock",
        text: "The minute hand rotates about the centre of the clock face, a full $360^\\circ$ every hour, so it turns $6^\\circ$ each minute. In $20$ minutes it turns $120^\\circ$. The hour hand turns only $30^\\circ$ an hour, half a degree a minute, which is how you can work out that at $3{:}00$ the hands are exactly $90^\\circ$ apart.",
        tags: ["home"],
        image: {
          src: clockMinuteHandTurnImage,
          caption: "A clock: the minute hand rotates 6° a minute about the centre, so in 20 minutes it turns through 120°.",
          alt: "A wall clock with the minute hand at twenty past, a gold dashed line up to 12 and a gold arc marked 120°.",
        },
      },
      {
        title: "Rotating a photo",
        text: "When a photo app turns a picture a quarter-turn anticlockwise, it moves each pixel by the rotation rule $(x, y) \\to (-y, x)$ about the centre of the picture. The pixel at $(4, 1)$ goes to $(-1, 4)$, still the same distance from the centre. Because a rotation keeps every length, nothing in the photo is squashed or stretched; it is simply turned.",
        tags: ["light", "game-design"],
        image: {
          src: photoQuarterTurnImage,
          caption: "Rotating a photo: a quarter-turn anticlockwise moves every pixel about the picture's centre and keeps every length, so nothing is stretched.",
          alt: "A landscape photo outline in gold dashes and the same photo turned a quarter-turn to portrait, with a curved gold arrow and gold lines from the centre to a point and its image.",
        },
      },
      {
        title: "Going round the circle of fifths",
        text: "Set the twelve notes of the octave round a circle in order, like the hours on a clock, each a semitone and $30^\\circ$ from the next. Going up a fifth is $7$ semitones, a rotation by $7 \\cdot 30^\\circ = 210^\\circ$: C to G, G to D, D to A. Because $7$ and $12$ share no factor, twelve of these turns, $2520^\\circ$ or exactly seven full circles, pass through every note once before landing back on C, and the order they visit is the circle of fifths. A turn of $4$ semitones, a major third, only ever reaches C, E and G sharp, since three of them make $12$.",
        tags: ["music"],
        image: {
          src: circleOfFifthsTurnImage,
          caption: "The circle of fifths: each step up a fifth turns 210° round the twelve notes, and twelve steps visit every note before coming back to C.",
          alt: "The twelve note names round a dark circle like a clock face, C at the top, joined by a gold dashed twelve-pointed star that steps from each note to the one a fifth above, with two musical notes beside the circle.",
        },
      },
    ],

    draw(g) {
      turned.set(turn(A));

      const src = original();
      const img = mapTriple(src, turn);
      const marked = Math.abs(theta) > SMALL_ANGLE;

      /** A point's two equal spokes and the arc it travels along. */
      const spokes = (p: Vec, q: Vec, ticks: number): void => {
        g.arc(O, dist(O, p), ...sweep(angleOf(sub(p, O)), theta), { color: C.dim, width: 1.5, dash: [4, 5] });
        g.segment(O, p, { color: ORIGINAL, width: 2 });
        g.segment(O, q, { color: IMAGE, width: 2 });
        g.ticks(O, p, ticks, { color: ORIGINAL });
        g.ticks(O, q, ticks, { color: IMAGE });
      };
      /** The angle a point sweeps at the centre. */
      const swept = (p: Vec, r: number, label?: string): void => {
        if (!marked) return;
        g.angleMark(O, ...sweep(angleOf(sub(p, O)), theta), {
          color: g.accent,
          fill: true,
          r,
          label,
          square: false,
          term: "theta",
        });
      };

      lineAndImage(g, A, B, img[0], img[1], theta);
      drawFigure(g, src, ORIGINAL);
      drawImage(g, img, ["", "B′", "C′"]);

      spokes(A, img[0], 1);
      spokes(B, img[1], 2);
      spokes(K, img[2], 3);
      swept(A, 30, `θ = ${fmt(toDeg(theta), 0)}°`);
      swept(B, 42);
      swept(K, 54);
    },

    readout() {
      const img = mapTriple(original(), turn);
      const between = angleAt(sub(B, A), vec(0, 0), sub(img[1], img[0]));
      return [
        {
          label: "Distance from the centre",
          tex: `OB = ${fmt(dist(O, B), 2)}, \\quad OB' = ${fmt(dist(O, img[1]), 2)}`,
          tone: "good",
        },
        { label: "Angle swept by B", tex: `\\angle BOB' = ${fmt(toDeg(angleAt(B, O, img[1])), 0)}^\\circ`, tone: "good" },
        {
          label: "A side and its image",
          tex: `AB = ${fmt(dist(A, B), 2)}, \\quad A'B' = ${fmt(dist(img[0], img[1]), 2)}`,
          tone: "good",
        },
        { label: "Angle between $AB$ and $A'B'$", tex: `${fmt(toDeg(between), 0)}^\\circ = \\theta`, tone: "good" },
      ];
    },

    key() {
      const way =
        Math.abs(theta) <= SMALL_ANGLE ? "" : theta > 0 ? "\\ \\text{counter-clockwise}" : "\\ \\text{clockwise}";
      return { label: "Angle of rotation", tex: `\\theta = ${term("theta", `${fmt(Math.abs(toDeg(theta)), 0)}^\\circ`)}${way}` };
    },
  };
});

/**
 * The whole lines through a side and through its image, with the angle from
 * one to the other marked where they cross — if they cross on the stage.
 */
function lineAndImage(g: Draw, a: Vec, b: Vec, a2: Vec, b2: Vec, theta: number): void {
  g.line(a, b, { color: ORIGINAL, width: 1.5 });
  g.line(a2, b2, { color: IMAGE, width: 1.5 });
  const X = lineLine(a, b, a2, b2);
  if (!X || Math.abs(X.x) > STAGE_REACH.x || Math.abs(X.y) > STAGE_REACH.y) return;
  const from = angleOf(sub(b, a));
  const [lo, hi] = theta >= 0 ? [from, from + theta] : [from + theta, from];
  g.angleMark(X, lo, hi, { color: g.accent, fill: true, r: 30, label: "θ", square: false, term: "theta" });
  g.point(X, { color: g.accent });
}
