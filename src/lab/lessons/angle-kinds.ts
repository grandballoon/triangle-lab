// The kinds of angle. One ray is fixed and the other swings all the way
// round a dial from P; the angle swept is named by where it falls against a
// right angle and a straight angle (acute, right, obtuse, straight, reflex),
// and its arc takes that kind's colour.

import { C } from "../draw.ts";
import { fmt, TAU, toDeg } from "../geo.ts";
import { DIAL_CENTER as O, DIAL_EAST as E, DIAL_RADIUS as DIAL, dialPoint, drawDial, sweptTo } from "../kit/dial.ts";
import { lesson, term } from "../scene.ts";
import beeWaggleDanceImage from "../../images/bee-waggle-dance.svg";
import skateboardSpinImage from "../../images/skateboard-spin.svg";
import starTrailsPoleImage from "../../images/star-trails-pole.svg";

const EXACT = 1e-6;

function kind(deg: number): { name: string; color: string } {
  if (Math.abs(deg - 90) < EXACT) return { name: "right", color: C.gold };
  if (Math.abs(deg - 180) < EXACT) return { name: "straight", color: C.violet };
  if (deg < 90) return { name: "acute", color: C.green };
  if (deg < 180) return { name: "obtuse", color: C.red };
  return { name: "reflex", color: C.cyan };
}

/** The angle's name as a formula term, linked to its mark on the figure. */
const T = { theta: term("theta", "\\theta") };

export default lesson((s) => {
  const P = dialPoint(s, 52.3);

  return {
    idea: {
      title: "Kinds of angle",
      text: "An angle measures how far one ray has turned away from another, as a part of a full turn of $360^\\circ$. Its kind is named by where it falls against a right angle, $90^\\circ$, and a straight angle, $180^\\circ$: acute below $90^\\circ$, right at exactly $90^\\circ$, obtuse between the two, straight at exactly $180^\\circ$, and reflex beyond. The arc swept from the fixed ray round to $P$ takes the colour of its kind, named under $O$.",
    },

    likes: [
      {
        title: "The minute hand of a clock",
        text: "The minute hand sweeps a full turn, $360^\\circ$, every hour. A quarter of an hour is a right angle and half an hour a straight angle. Twenty minutes is a third of a turn, $120^\\circ$, which is obtuse, and forty minutes is past halfway: a reflex angle.",
      },
    ],

    uses: [
      {
        title: "Spinning tricks",
        text: "Skateboarders and snowboarders name spins by how far they turn: a 180 lands you riding backwards, a 360 brings you round to face the way you started, and a 540 is one and a half turns.",
        tags: ["sport"],
        image: {
          src: skateboardSpinImage,
          caption: "A skateboard spin: a 360 is one full turn about the rider's upright axis, bringing them round to face the way they started.",
          alt: "A skateboarder with arms out on a board, a dashed gold vertical axis through them and a dashed gold ellipse with an arrow round them, labelled 360°.",
        },
      },
      {
        title: "Telling the time by the stars",
        text: "The Earth turns once in a little under $24$ hours, so the stars seem to wheel round the Pole Star at $360^\\circ \\div 24 = 15^\\circ$ an hour. A star that has swung through an acute $45^\\circ$ has been turning for $3$ hours, a right angle takes $6$, and a straight angle half a day. A long-exposure photograph of the northern sky shows it: in a $2$ hour exposure every star draws an arc of $30^\\circ$ round the pole.",
        tags: ["astronomy"],
        image: {
          src: starTrailsPoleImage,
          caption: "Star trails round the Pole Star: the sky turns 15° an hour, so a star that has swung 45° has been turning for 3 hours.",
          alt: "A night sky over a dark hill and a small house with a lit window, with grey star trails curving round the Pole Star. One trail is traced in gold, with dashed gold lines from the Pole Star to its ends, the angle between them marked 45° and the trail marked 3 h.",
        },
      },
      {
        title: "A honeybee's waggle dance",
        text: "A honeybee that has found food tells its hivemates where it is with a dance on the upright comb. It runs in a straight line while waggling, and the angle of that run from straight up is the angle between the food and the Sun, as seen from the hive. A run $40^\\circ$ to the right of straight up sends the other bees flying $40^\\circ$ to the right of the Sun; a run straight down, a straight angle round, sends them directly away from it.",
        tags: ["nature"],
        image: {
          src: beeWaggleDanceImage,
          caption: "A honeybee's waggle dance: the angle of its run from straight up on the comb is the angle to fly away from the Sun's direction to reach the food.",
          alt: "A bee on a honeycomb, partway along a dashed gold line that leans 40° to the right of a dashed gold line pointing straight up at a small Sun, toward a pink flower. Dotted loops show its way back to the start of each run.",
        },
      },
    ],

    draw(g) {
      const theta = sweptTo(P);
      const deg = toDeg(theta);
      const { name, color } = kind(deg);

      drawDial(g, (q) => [`${q}°`]);
      g.arc(O, DIAL, 0, theta, { color, width: 5 });
      g.ray(O, E, { color: C.ink });
      g.ray(O, P, { color: C.ink });
      g.angleMark(O, 0, theta, { color, fill: true, r: 56, label: `${fmt(deg)}°`, term: "theta" });
      g.point(O, { label: "O" });
      g.label(O, name, { color, dy: -32, size: 20, bold: true });
    },

    readout() {
      const theta = sweptTo(P);
      const deg = toDeg(theta);
      return [
        { label: "Kind", tex: `\\text{${kind(deg).name}}` },
        { label: "Fraction of a full turn", tex: `\\frac{${T.theta}}{360^\\circ} = ${fmt(theta / TAU, 3)}` },
      ];
    },

    key() {
      return { label: "Angle", tex: `${T.theta} = ${term("theta", `${fmt(toDeg(sweptTo(P)), 2)}^\\circ`)}` };
    },
  };
});
