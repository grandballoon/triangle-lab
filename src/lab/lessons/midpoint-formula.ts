// The midpoint formula, and its extension to any fraction of the way. Stepping
// across and up from A to the point T, then again from T to B, makes two right
// triangles on the same line. They are similar — congruent when T is the
// midpoint — so T's coordinates are found leg by leg. The finished figure
// draws both triangles with their equal angles (and, at the midpoint, the
// ticks that make them congruent); the key number is the fraction AT/AB.

import { C } from "../draw.ts";
import { dist, fmt, lerp } from "../geo.ts";
import { keepApart, num, pair, par, plane, riseRun, settle, snapping, X_COLOR, Y_COLOR } from "../kit/coordinates.ts";
import { lesson, term } from "../scene.ts";
import colourGradientMidpointImage from "../../images/colour-gradient-midpoint.svg";
import gameLerpGlideImage from "../../images/game-lerp-glide.svg";
import guitarOctaveFretImage from "../../images/guitar-octave-fret.svg";

const POINT = C.gold;
/** Legs shorter than this are too small to carry marks. */
const TINY = 0.4;

export default lesson((s) => {
  const snap = s.toggle("Snap to grid", true);
  const A = s.point(-5, -1, { label: "A" });
  const B = s.point(3, 3, { label: "B" });
  keepApart(A, B, snapping(snap), 2);
  const fraction = s.slider({
    label: "t =",
    at: { x: 2.6, y: -4.3 },
    width: 4,
    min: 0,
    max: 1,
    value: 0.5,
    step: 0.05,
  });
  s.button("Back to the midpoint", () => (fraction.value = 0.5));

  const isHalf = (): boolean => Math.abs(fraction.value - 0.5) < 1e-9;

  return {
    idea: {
      title: "A fraction of the way",
      text: "The gold point $T$ sits a fraction $t$ of the way from $A$ to $B$. The dashed legs across and up, from $A$ to $T$ and from $T$ to $B$, make two right triangles with equal marked angles, so they are similar and their legs split the run and the rise in the same ratio: $T = (x_1 + t(x_2 - x_1),\\ y_1 + t(y_2 - y_1))$. At $t = \\tfrac12$ the triangles are congruent, as the ticks show, and the midpoint $M$ is the average of the endpoints, $\\left(\\tfrac{x_1 + x_2}{2},\\ \\tfrac{y_1 + y_2}{2}\\right)$.",
    },

    likes: [
      {
        title: "Meeting a friend halfway",
        text: "You and a friend live on a grid of streets and agree to meet halfway. The meeting point is halfway as far east and halfway as far north as your friend's house: average your east-west positions, then your north-south ones. That is the midpoint formula, one coordinate at a time.",
      },
      {
        title: "Partway through a straight drive",
        text: "On a straight drive, if you have done 30% of the trip you have also done 30% of the distance east and 30% of the distance north. So your position is the start plus $t = 0.3$ of the way across and $0.3$ of the way up, which is the lesson's formula for a point a fraction $t$ of the way.",
      },
    ],
    uses: [
      {
        title: "Smooth movement in games and animation",
        text: "Animation software and game engines move an object from $A$ to $B$ by computing $A + t(B - A)$ for $t$ running from $0$ to $1$, a step called linear interpolation, or “lerp”. Going from $(0, 0)$ to $(10, 4)$, a quarter of the way along at $t = 0.25$ the object is at $(2.5, 1)$.",
        tags: ["game-design"],
        image: {
          src: gameLerpGlideImage,
          caption: "Smooth movement in a game: the object glides from A to B along a straight line, a fraction t of the way at each moment.",
          alt: "A game screen with a teal ball a quarter of the way along a dashed gold line from A to a red flag at B, faint copies further along.",
        },
      },
      {
        title: "Blending colours",
        text: "Screens mix red, green and blue light, so a colour is three numbers, like coordinates. A gradient from red $(255, 0, 0)$ to blue $(0, 0, 255)$ finds each colour along the way with the same formula, and halfway across it shows about $(128, 0, 128)$, a purple.",
        tags: ["art", "light", "game-design"],
        image: {
          src: colourGradientMidpointImage,
          caption: "A colour gradient from red to blue: halfway along, the midpoint of the two colours' numbers is a purple.",
          alt: "A screen with bands shading from red through purple to blue, and a dashed gold line across them with its midpoint ringed on the purple.",
        },
      },
      {
        title: "The octave on a guitar",
        text: "A guitar string vibrates between the nut and the saddle, 648 mm apart on many electric guitars. Lay a ruler along the neck with the nut at 0 and the saddle at 648, and the 12th fret sits at the midpoint, $\\frac{0 + 648}{2} = 324$ mm. Pressing the string there halves the length that vibrates, which doubles its frequency: the open A string at 110 Hz sounds 220 Hz, the same note an octave higher.",
        tags: ["music"],
        image: {
          src: guitarOctaveFretImage,
          caption: "A guitar's 12th fret: it sits at the midpoint of the string, so it halves the vibrating length and sounds an octave higher.",
          alt: "A guitar lying left to right, with a dashed gold line above the strings from the nut to the bridge marked 0, 324 and 648, and a gold tick dropping from 324 to the 12th fret.",
        },
      },
    ],

    draw(g) {
      settle(A, B);
      const t = fraction.value;
      const T = lerp(A, B, t);
      const half = isHalf();
      const corner1 = { x: T.x, y: A.y };
      const corner2 = { x: B.x, y: T.y };
      const slanted = [T.x - A.x, T.y - A.y, B.x - T.x, B.y - T.y].every((leg) => Math.abs(leg) > TINY);

      plane(g);
      for (const [from, to] of [
        [A, T],
        [T, B],
      ]) {
        riseRun(g, from, to, { dash: [6, 5], run: num(to.x - from.x, 2), rise: num(to.y - from.y, 2) });
      }
      g.segment(A, B, { color: g.accent, width: 4 });
      // The part from A to T, the fraction t of the whole.
      g.segment(A, T, { color: POINT, width: 4, term: "t" });

      if (slanted) {
        g.angle(corner1, A, T, { color: POINT, r: 28 });
        g.angle(corner2, T, B, { color: POINT, r: 28 });
        if (half) {
          g.ticks(A, T, 1, { color: g.accent });
          g.ticks(T, B, 1, { color: g.accent });
          g.ticks(A, corner1, 2, { color: X_COLOR });
          g.ticks(T, corner2, 2, { color: X_COLOR });
          g.ticks(corner1, T, 3, { color: Y_COLOR });
          g.ticks(corner2, B, 3, { color: Y_COLOR });
        }
      }

      // The triangles hang below the point when the walk climbs and stand
      // above it when the walk falls; the caption takes the other side.
      const above = B.y >= A.y;
      g.point(T, { color: POINT, r: 7 });
      g.label(T, `${half ? "M" : "T"} ${pair(T, 2)}`, {
        color: POINT,
        bold: true,
        dx: B.x >= A.x ? -14 : 14,
        dy: above ? 20 : -20,
        align: B.x >= A.x ? "right" : "left",
      });
    },

    readout() {
      const t = fraction.value;
      const T = lerp(A, B, t);
      return [
        {
          label: "x: start plus t of the run",
          tex: `${fmt(A.x, 2)} + ${fmt(t, 2)}(${fmt(B.x - A.x, 2)}) = ${fmt(T.x, 2)}`,
        },
        {
          label: "y: start plus t of the rise",
          tex: `${fmt(A.y, 2)} + ${fmt(t, 2)}(${fmt(B.y - A.y, 2)}) = ${fmt(T.y, 2)}`,
        },
        {
          label: "Midpoint: average the endpoints",
          tex: `M = \\left(\\frac{${fmt(A.x, 2)} + ${par(B.x, 2)}}{2},\\ \\frac{${fmt(A.y, 2)} + ${par(B.y, 2)}}{2}\\right) = (${fmt((A.x + B.x) / 2, 2)},\\,${fmt((A.y + B.y) / 2, 2)})`,
        },
      ];
    },

    key() {
      const T = lerp(A, B, fraction.value);
      return {
        label: "Fraction of the way",
        tex: `t = \\frac{AT}{AB} = ${term("t", fmt(dist(A, T) / dist(A, B), 2))}`,
      };
    },
  };
});
