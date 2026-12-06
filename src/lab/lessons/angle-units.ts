// Degrees and radians. The same dial as the kinds of angle, numbered at each
// quarter turn in both units: an angle is a part of a full turn, and 360° and
// 2π radians are two ways of counting that turn. Degrees also split into
// minutes and seconds.

import { C } from "../draw.ts";
import { fmt, TAU, toDeg } from "../geo.ts";
import { DIAL_CENTER as O, DIAL_EAST as E, DIAL_RADIUS as DIAL, dialPoint, drawDial, sweptTo } from "../kit/dial.ts";
import { lesson, term } from "../scene.ts";
import gameSpriteTurnImage from "../../images/game-sprite-turn.svg";
import gpsLatitudeGlobeImage from "../../images/gps-latitude-globe.svg";

const RADIANS = { 90: "π/2", 180: "π", 270: "3π/2", 360: "2π" } as const;

/** The angle's name as a formula term, linked to its mark on the figure. */
const T = { theta: term("theta", "\\theta") };

/** Degrees, minutes and seconds of an angle, rounded to the nearest second. */
function dms(deg: number): { d: number; m: number; s: number } {
  const seconds = Math.round(deg * 3600);
  return { d: Math.floor(seconds / 3600), m: Math.floor((seconds % 3600) / 60), s: seconds % 60 };
}

export default lesson((s) => {
  const P = dialPoint(s, 52.3);

  return {
    idea: {
      title: "Degrees and radians",
      text: "A full turn can be counted as $360^\\circ$ or as $2\\pi$ radians, so every angle has a measure in each unit, and both name the same part of a turn. To change degrees into radians, multiply by $\\frac{2\\pi}{360^\\circ}$: the dial is numbered both ways at each quarter turn, $90^\\circ$ beside $\\frac{\\pi}{2}$. A degree is split further into $60$ minutes, and a minute into $60$ seconds, so $20.5^\\circ$ is $20^\\circ\\,30'$.",
    },

    likes: [
      {
        title: "Swapping cups for millilitres",
        text: "A recipe in cups and the same recipe in millilitres ask for the same amount of flour; only the unit is different, and you convert by multiplying by a fixed rate. Degrees and radians are two units for the same turn: a full turn is $360^\\circ$ or $2\\pi$ radians, so you multiply degrees by $\\frac{2\\pi}{360^\\circ}$.",
      },
      {
        title: "Splitting an hour",
        text: "A degree breaks into $60$ minutes and each minute into $60$ seconds, just like an hour. So $20.5^\\circ$ is $20^\\circ\\,30'$, the same way $2.5$ hours is $2$ hours $30$ minutes.",
      },
    ],

    uses: [
      {
        title: "Turning a sprite in a game",
        text: "Most programming languages measure angles in radians: in JavaScript, Math.cos(90) is the cosine of $90$ radians, not of $90^\\circ$. To turn a sprite a quarter turn, a game programmer passes $\\frac{\\pi}{2}$, converting with $90 \\cdot \\frac{2\\pi}{360} = \\frac{\\pi}{2}$.",
        tags: ["game-design"],
        image: {
          src: gameSpriteTurnImage,
          caption: "Turning a game sprite: a quarter turn is 90°, which the code must pass as π/2 radians.",
          alt: "A computer monitor showing an arrow-shaped spaceship pointing up, with a dashed gold ray to the right, a right-angle mark, and a curved arrow sweeping a quarter turn labelled 90°.",
        },
      },
      {
        title: "Reading a GPS position",
        text: "Latitude and longitude are angles, often written in degrees, minutes and seconds. One minute of latitude is about $1852$ metres, a nautical mile, so one second is about $31$ metres: a position to the nearest second pins down a spot about the size of a house plot.",
        tags: ["navigation"],
        image: {
          src: gpsLatitudeGlobeImage,
          caption: "A GPS position: latitude is the angle at the Earth's centre between the equator and the place, here about 51° north.",
          alt: "A globe with an equator line and a red map pin; dashed gold lines from the centre to the equator and to the pin, with the angle between them marked 51°.",
        },
      },
    ],

    draw(g) {
      const theta = sweptTo(P);

      drawDial(g, (q) => [`${q}°`, RADIANS[q]]);
      g.arc(O, DIAL, 0, theta, { color: g.accent, width: 5 });
      g.ray(O, E, { color: C.ink });
      g.ray(O, P, { color: C.ink });
      g.angleMark(O, 0, theta, { color: g.accent, fill: true, r: 56, label: `${fmt(toDeg(theta))}°`, term: "theta" });
      g.point(O, { label: "O" });
    },

    readout() {
      const theta = sweptTo(P);
      const deg = toDeg(theta);
      const { d, m, s: sec } = dms(deg);
      return [
        { label: "Measure in degrees", tex: `${T.theta} = ${fmt(deg, 2)}^\\circ` },
        { label: "Fraction of a full turn", tex: `\\frac{${T.theta}}{360^\\circ} = ${fmt(theta / TAU, 3)}` },
        { label: "Degrees, minutes, seconds", tex: `${d}^\\circ\\,${m}'\\,${sec}''` },
      ];
    },

    key() {
      const theta = sweptTo(P);
      return {
        label: "Measure in radians",
        tex: `${T.theta} = ${fmt(toDeg(theta), 2)}^\\circ \\cdot \\frac{2\\pi}{360^\\circ} = ${term("theta", fmt(theta, 3))}`,
      };
    },
  };
});
