// A function in pieces. f(x) = x + 4 for x < −2, x²/2 for −2 ≤ x < 2, and
// 3 − x for x ≥ 2: a different rule on each interval, each piece drawn in
// its own colour. A filled dot shows a piece includes its end, an open dot
// that it stops just short, so f(2) is read off the third piece, not the
// second. The gold dot is f at x.

import { C } from "../draw.ts";
import { fmt } from "../geo.ts";
import { axes } from "../kit/algebra.ts";
import { num } from "../kit/coordinates.ts";
import { at, curve, endDot, GRAPH, shown, type Fn } from "../kit/functions.ts";
import { lesson, type Readout } from "../scene.ts";
import tieredPowerBillImage from "../../images/tiered-power-bill.svg";

const GOLD = C.gold;
const LEFT = C.violet;
const MIDDLE = C.cyan;
const RIGHT = C.orange;

const piece: Fn = (x) => (x < -2 ? x + 4 : x < 2 ? (x * x) / 2 : 3 - x);
const pieceTex = (x: number): string => (x < -2 ? "x < -2:\\ f(x) = x + 4" : x < 2 ? "-2 \\le x < 2:\\ f(x) = \\tfrac{1}{2}x^2" : "x \\ge 2:\\ f(x) = 3 - x");

export default lesson((s) => {
  const xs = s.slider({ label: "x =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: -6, max: 6, value: 2, step: 0.5, format: (v) => num(v) });

  return {
    idea: {
      title: "A rule for each interval",
      text: "A piecewise function uses a different rule on each interval: here $f(x) = x + 4$ for $x < -2$, $\\tfrac{1}{2}x^2$ for $-2 \\le x < 2$, and $3 - x$ for $x \\ge 2$. Its value at $x$ comes from the one piece whose interval holds $x$. A filled dot shows a piece includes its end and an open dot that it stops just short, so at $x = 2$ the middle piece's open dot does not count and $f(2) = 3 - 2 = 1$.",
    },

    draw(g) {
      axes(g, GRAPH, { xName: "x", yName: "y" });
      const x = xs.value;
      curve(g, (t) => t + 4, { color: LEFT, width: 3, to: -2 });
      curve(g, (t) => (t * t) / 2, { color: MIDDLE, width: 3, from: -2, to: 2 });
      curve(g, (t) => 3 - t, { color: RIGHT, width: 3, from: 2 });
      endDot(g, -2, 2, true, MIDDLE);
      endDot(g, 2, 2, false, MIDDLE);
      endDot(g, 2, 1, true, RIGHT);
      const y = piece(x);
      if (shown(x, y)) {
        g.segment(at(x, 0), at(x, y), { color: GOLD, width: 2, dash: [4, 4] });
        g.point(at(x, y), { color: GOLD, r: 7 });
        g.label(at(x, y), `f(${num(x)}) = ${num(y, 2)}`, { color: GOLD, size: 14, bold: true, dx: 12, dy: 16, align: "left" });
      }
      g.label({ x: -7.4, y: 4.4 }, "x + 4", { color: LEFT, size: 15, bold: true, align: "left" });
      g.label({ x: -5.6, y: 4.4 }, "x²/2", { color: MIDDLE, size: 15, bold: true, align: "left" });
      g.label({ x: -4.1, y: 4.4 }, "3 − x", { color: RIGHT, size: 15, bold: true, align: "left" });
    },

    readout() {
      const x = xs.value;
      const rows: Readout[] = [
        { label: "Which piece", tex: pieceTex(x) },
        { label: "Value", tex: `f(${fmt(x)}) = ${fmt(piece(x), 3)}`, tone: "good" },
      ];
      return rows;
    },

    likes: [
      {
        title: "Ticket prices by age",
        text: "A cinema might charge a child's price under 12, an adult's price from 12 up to 65, and a senior's price from 65. That is a piecewise rule: you first find which band your age is in, then read the price, and the edges say which band a twelve-year-old belongs to.",
      },
    ],

    uses: [
      {
        title: "A tiered electricity bill",
        text: "Some electricity tariffs charge 10 cents a kilowatt-hour for the first 500 kWh in a month and 15 cents for each one after that. The bill is a piecewise function of use: $0.10u$ dollars for $u \\le 500$ and $50 + 0.15(u - 500)$ dollars above. Using 700 kWh costs $50 + 0.15 \\cdot 200 = 80$ dollars.",
        tags: ["money", "home", "electrical"],
        image: {
          src: tieredPowerBillImage,
          caption: "At 10 cents per kWh up to 500 kWh and 15 cents after, the bill bends upward at 500: 700 kWh costs 50 + 30 = 80 dollars.",
          alt: "A graph of the monthly bill against kWh used, a line rising gently to 50 dollars at 500 kWh and then more steeply, with a gold point at 700 kWh and 80 dollars.",
        },
      },
    ],
  };
});
