// Infinite geometric series. Shade half a square, then half of what is left,
// and so on: after n pieces the shaded part is 1 − (1/2)ⁿ, and the red piece
// left over is the same size as the last one shaded. It shrinks to nothing,
// so 1/2 + 1/4 + 1/8 + ⋯ = 1. (Other ratios, and the sum a/(1 − r), are
// Sums That Settle.)

import { C, tint } from "../draw.ts";
import { fmt, type Vec } from "../geo.ts";
import { num } from "../kit/sequences.ts";
import { lesson, term, type Readout } from "../scene.ts";
import doseLevelSettlesImage from "../../images/dose-level-settles.svg";

const SHADE = C.cyan;
const LEFT = C.red;
const SIDE = 6;
const O: Vec = { x: -7.2, y: -2.6 };

const rect = (x0: number, y0: number, x1: number, y1: number): Vec[] => [
  { x: O.x + x0, y: O.y + y0 },
  { x: O.x + x1, y: O.y + y0 },
  { x: O.x + x1, y: O.y + y1 },
  { x: O.x + x0, y: O.y + y1 },
];

export default lesson((s) => {
  const count = s.slider({ label: "pieces:", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 1, max: 12, value: 4, step: 1 });

  return {
    idea: {
      title: "Halves of halves make one",
      text: "Shade half a square of area $1$, then half of what is left, then half of that. After $n$ pieces the shaded area is $\\frac{1}{2} + \\frac{1}{4} + \\cdots + \\frac{1}{2^n} = 1 - \\frac{1}{2^n}$, and the red piece still unshaded is always the same size as the last one shaded. That piece can be made as small as you please, so the sum never passes $1$ but comes as close to it as you like, and the infinite series adds to exactly $1$: $\\frac{1}{2} + \\frac{1}{4} + \\frac{1}{8} + \\cdots = 1$.",
    },

    draw(g) {
      const n = count.value;
      g.polygon(rect(0, 0, SIDE, SIDE), { color: C.ink, width: 2 });
      let [x0, y0, x1, y1] = [0, 0, SIDE, SIDE];
      for (let k = 1; k <= n; k++) {
        let piece: Vec[];
        if (k % 2) {
          const xm = (x0 + x1) / 2;
          piece = rect(x0, y0, xm, y1);
          x0 = xm;
        } else {
          const ym = (y0 + y1) / 2;
          piece = rect(x0, ym, x1, y1);
          y1 = ym;
        }
        g.polygon(piece, { color: SHADE, fill: tint(SHADE, 0.12 + 0.5 * (k % 2 ? 1 : 0.6)), width: 1.5, term: "shaded" });
        const c = { x: (piece[0].x + piece[2].x) / 2, y: (piece[0].y + piece[2].y) / 2 };
        if (k <= 5) g.label(c, `1/${2 ** k}`, { color: C.ink, size: 16 - k, bold: true });
      }
      g.polygon(rect(x0, y0, x1, y1), { color: LEFT, fill: tint(LEFT, 0.45), width: 2.5, term: "left" });
      g.label({ x: O.x + SIDE, y: O.y + y0 }, `left: 1/${2 ** n}`, { color: LEFT, size: 14, bold: true, dx: 8, dy: 10, align: "left" });

      const note = (row: number, text: string, color: string): void => {
        g.label({ x: 0.2, y: 3.2 - row * 0.9 }, text, { color, size: 18, bold: true, align: "left" });
      };
      note(0, `shaded: 1 − 1/${2 ** n}`, C.ink);
      note(1, `= ${num(1 - 2 ** -n, 6)}`, SHADE);
      note(2, "sum to infinity: 1", C.gold);
    },

    readout() {
      const n = count.value;
      const rows: Readout[] = [
        { label: "Left over", tex: `\\frac{1}{2^{${n}}} = ${term("left", fmt(2 ** -n, 6))}` },
        { label: "Infinite series", tex: "\\frac{1}{2} + \\frac{1}{4} + \\frac{1}{8} + \\cdots = 1", tone: "good" },
      ];
      return rows;
    },

    key() {
      const n = count.value;
      return { label: "Shaded", tex: `1 - \\frac{1}{2^{${n}}} = ${term("shaded", fmt(1 - 2 ** -n, 6))}` };
    },

    likes: [
      {
        title: "Walking halfway to the wall",
        text: "Walk half the way to a wall, then half the rest, then half again. You never take a last step, yet the steps add up to exactly the distance to the wall: each one is half of what was left.",
      },
    ],

    uses: [
      {
        title: "A daily dose",
        text: "Someone takes 100 mg of a medicine each morning, and by the next morning half of what was in the body is gone. Just after the $n$th dose there is $100(1 + \\frac{1}{2} + \\cdots + \\frac{1}{2^{n-1}})$ mg, which climbs toward $\\frac{100}{1 - 1/2} = 200$ mg and settles there. Doctors call this the steady state.",
        tags: ["health"],
        image: {
          src: doseLevelSettlesImage,
          caption: "100 mg a day with half gone each day builds up toward 100 ÷ (1 − ½) = 200 mg.",
          alt: "A saw-tooth graph of the amount of medicine in the body, jumping up by 100 mg each day and halving before the next dose, its peaks 100, 150, 175 and 187.5 mg climbing toward a gold dashed line at 200 mg.",
        },
      },
    ],
  };
});
