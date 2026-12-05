// The lune on an isosceles right triangle: the crescent between the semicircle
// on the hypotenuse and the quarter circle centred at the right angle has
// exactly the triangle's area. Triangle plus semicircle minus quarter circle
// leaves the lune, and the semicircle and quarter circle are equal. The
// finished figure shades the crescent and the triangle and names the three
// pieces T, S and Q.

import { C, tint } from "../draw.ts";
import { clamp, fmt, vec } from "../geo.ts";
import { agree, outline, tracedArea, type Arc } from "../kit/areas.ts";
import { lesson, term } from "../scene.ts";
import crescentMoonLitImage from "../../images/crescent-moon-lit.svg";
import curvedLawnTurfImage from "../../images/curved-lawn-turf.svg";

const HYPOTENUSE_Y = 0.3;
const M = vec(0, HYPOTENUSE_Y); // midpoint of AB, centre of the semicircle

const TRIANGLE = C.blue;
const SEMICIRCLE = C.gold;
const QUARTER = C.pink;

export default lesson((s) => {
  // B sets the size; A mirrors it, and C hangs below so that ∠C is a right angle.
  const B = s.point(2.9, HYPOTENUSE_Y, { label: "B", constrain: (p) => vec(clamp(p.x, 1.6, 3.6), HYPOTENUSE_Y) });

  const figure = () => {
    const half = B.x; // AB / 2, the semicircle's radius
    const leg = half * Math.SQRT2; // CA = CB, the quarter circle's radius
    const A = vec(-half, HYPOTENUSE_Y);
    const K = vec(0, HYPOTENUSE_Y - half); // the right-angle corner C
    // Out along the semicircle from B to A, back along the quarter circle.
    const lune: Arc[] = [[M, half, 0, Math.PI], [K, leg, (3 * Math.PI) / 4, Math.PI / 4]];
    return { half, leg, A, K, lune };
  };

  return {
    idea: {
      title: "A crescent with no π",
      text: "The crescent between the gold semicircle $S$ on $AB$ and the pink quarter circle $Q$ centred at the right angle $C$ has exactly the area of the blue triangle $T$. Put $T$ and $S$ together and take $Q$ away, and the crescent is what is left: its area is $T + S - Q$. With legs $a$, $S = \\tfrac12 \\pi \\left(\\frac{a}{\\sqrt2}\\right)^2 = \\tfrac14 \\pi a^2 = Q$, so the two round pieces cancel and the crescent has area $T = \\tfrac12 a^2$, a curved region with no $\\pi$ in its area.",
    },

    likes: [
      {
        title: "Weighing the cat",
        text: "A cat will not sit still on the bathroom scales, so you weigh yourself holding it, then take away your own weight. The crescent will not sit still for a formula either, so you measure shapes that do have one, the triangle plus the semicircle, and take away the quarter circle.",
      },
      {
        title: "Borrowing and giving back",
        text: "Borrow a cup of sugar from one neighbour and give a cup back to another, and you have just as much sugar as you started with, even though the cups were different shapes. The triangle borrows the semicircle and gives back the quarter circle, which has exactly the same area. What is left, the crescent, has the triangle's area; only its shape has changed.",
      },
    ],
    uses: [
      {
        title: "Turf for a curved lawn",
        text: "A lawn is a 6 m by 4 m rectangle with a semicircular end of radius 2 m, and a round pond of radius 1 m in the middle. No formula covers that shape, but adding and taking away simple pieces does: $24 + \\tfrac12 \\pi \\cdot 2^2 - \\pi \\cdot 1^2 = 24 + \\pi \\approx 27.1$ square metres of turf.",
        tags: ["gardening"],
        image: {
          src: curvedLawnTurfImage,
          caption: "Turf for a curved lawn: a 6 m by 4 m rectangle plus a half circle of radius 2 m, less a round pond, adds up to about 27 square metres.",
          alt: "Top view of a green lawn, a rectangle with a rounded end and a round blue pond in the middle. Dashed gold lines mark the rectangle, the half circle with its radius 2, and the pond, with sides marked 6 and 4.",
        },
      },
      {
        title: "How much of the Moon is lit?",
        text: "A crescent Moon's lit part is bounded by the edge of the disc, a semicircle, and the line between day and night, which we see as half an ellipse. Neither piece is a crescent, but the crescent is the half disc with the half ellipse taken away, and both of those have simple areas. That subtraction gives the percentage illuminated that almanacs and moon-phase apps list.",
        tags: ["astronomy"],
        image: {
          src: crescentMoonLitImage,
          caption: "A crescent Moon: the lit part is the half disc with the half ellipse of the day–night line taken away.",
          alt: "A dark Moon disc with a cream crescent lit on its right. The crescent is outlined in dashed gold between the disc's edge and the curved day–night line, with a dashed gold line down the disc's middle.",
        },
      },
    ],

    draw(g) {
      const { half, leg, A, K, lune } = figure();

      g.polygon([A, B, K], { fill: tint(TRIANGLE, 0.35), stroke: null });
      g.polygon(outline(lune), { fill: tint(g.accent, 0.45), stroke: null, term: "crescent" });

      g.polygon([A, B, K], { color: TRIANGLE });
      g.arc(M, half, 0, Math.PI, { color: SEMICIRCLE });
      g.arc(K, leg, Math.PI / 4, (3 * Math.PI) / 4, { color: QUARTER });
      g.angle(A, K, B, { r: 16, width: 2 });

      g.along(K, B, `a = ${fmt(leg, 2)}`, { color: TRIANGLE, offset: -18 });
      g.label(vec(0, HYPOTENUSE_Y - half * 0.45), "T", { color: TRIANGLE, size: 20, bold: true });
      g.label(vec(0, HYPOTENUSE_Y + half), "S", { color: SEMICIRCLE, size: 20, bold: true, dy: 20 });
      g.label(vec(0, HYPOTENUSE_Y + (leg - half) / 2), "Q", { color: QUARTER, size: 20, bold: true });

      g.point(A, { r: 4 });
      g.point(K, { r: 4 });
      g.point(M, { r: 3 });
      g.label(A, "A", { dx: -16, dy: -4, bold: true });
      g.label(K, "C", { dy: -18, bold: true });
    },

    readout() {
      const { half, leg, lune } = figure();
      const triangle = (leg * leg) / 2;
      const semicircle = (Math.PI * half * half) / 2;
      const quarter = (Math.PI * leg * leg) / 4;
      const tone = agree(tracedArea(lune), triangle) ? "good" : "warn";
      return [
        { label: "Leg and hypotenuse", tex: `a = ${fmt(leg, 2)},\\quad AB = a\\sqrt2 = ${fmt(2 * half, 2)}` },
        { label: "Triangle", tex: `T = \\tfrac12 a^2 = ${fmt(triangle, 2)}`, tone },
        { label: "Semicircle on AB", tex: `S = \\tfrac12 \\pi (${fmt(half, 2)})^2 = ${fmt(semicircle, 2)}` },
        { label: "Quarter circle about C", tex: `Q = \\tfrac14 \\pi (${fmt(leg, 2)})^2 = ${fmt(quarter, 2)}` },
      ];
    },

    key() {
      const { half, leg, lune } = figure();
      const triangle = (leg * leg) / 2;
      const combined = triangle + (Math.PI * half * half) / 2 - (Math.PI * leg * leg) / 4;
      const traced = tracedArea(lune);
      return {
        label: "Crescent, measured by tracing its edge",
        tex: `T + S - Q = ${term("crescent", fmt(traced, 2))}`,
        tone: agree(combined, traced) && agree(traced, triangle) ? "good" : "warn",
      };
    },
  };
});
