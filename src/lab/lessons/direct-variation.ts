// Direct variation. Apples at k dollars a pound: x pounds cost y = kx, so
// doubling the weight doubles the price and the ratio y/x is always k. The
// finished figure draws the price line through the origin and, for two
// weights, the triangles from 0 to each point: similar, with the same slope,
// and that slope is k.

import { C, tint } from "../draw.ts";
import { clamp, type Vec } from "../geo.ts";
import { axes, onStage, plot, type Graph } from "../kit/algebra.ts";
import { cents, texMoney, texNum } from "../kit/proportions.ts";
import { lesson, term, type Readout } from "../scene.ts";
import deliScalePriceImage from "../../images/deli-scale-price.svg";
import springStretchWeightImage from "../../images/spring-stretch-weight.svg";

const ONE = C.cyan;
const TWO = C.pink;
const LINE = C.gold;
/** Pounds across, four dollars up per stage unit. */
const GRAPH: Graph = { origin: { x: -7, y: -3 }, unit: { x: 1, y: 4 } };

/** A foot on the pounds axis, at a whole or half pound from ½ to 10. */
const onAxis = (p: Vec): Vec => ({ x: GRAPH.origin.x + clamp(Math.round((p.x - GRAPH.origin.x) * 2) / 2, 0.5, 10), y: GRAPH.origin.y });

export default lesson((s) => {
  const k = s.slider({ label: "k =", format: (v) => `$${cents(v)} a pound`, at: { x: -7.6, y: -4.3 }, width: 3.6, min: 0.5, max: 3, value: 1.5, step: 0.25 });
  const x1 = s.point(GRAPH.origin.x + 3, GRAPH.origin.y, { label: "x₁", color: ONE, constrain: onAxis });
  const x2 = s.point(GRAPH.origin.x + 6, GRAPH.origin.y, { label: "x₂", color: TWO, constrain: onAxis });

  const pounds = (h: Vec): number => h.x - GRAPH.origin.x;

  return {
    idea: {
      title: "A constant ratio",
      text: "Apples cost $k$ dollars a pound, so $x$ pounds cost $y = kx$ dollars: twice as much costs twice as much, three times as much three times. We say $y$ varies directly as $x$, or is proportional to it, with $k$ the constant of proportionality. Dividing by $x$ gives $\\frac{y}{x} = k$ at every point: the two triangles from $0$ are similar, so they share one slope, $k$, the price of one pound. The graph is a straight line through $0$, because $0$ pounds cost nothing.",
    },

    draw(g) {
      const at = (x: number, y: number): Vec => onStage(GRAPH, { x, y });
      const price = (x: number): number => k.value * x;
      axes(g, GRAPH, { positive: true, xName: "pounds", yName: "dollars" });
      plot(g, GRAPH, price, { color: LINE, width: 3, from: 0, term: "k" });

      for (const [h, color] of [[x1, ONE], [x2, TWO]] as const) {
        const x = pounds(h);
        const p = at(x, price(x));
        g.polygon([at(0, 0), at(x, 0), p], { color, fill: tint(color, 0.12), width: 1.5 });
        g.point(p, { color, r: 6 });
        g.label(p, `$${cents(price(x))}`, { color, size: 14, bold: true, dx: -10, dy: 6, align: "right" });
      }
    },

    readout() {
      const [a, b] = [pounds(x1), pounds(x2)];
      const [ya, yb] = [k.value * a, k.value * b];
      const rows: Readout[] = [
        { label: "Prices", tex: `y_1 = ${texNum(k.value)} \\cdot ${texNum(a)} = ${texMoney(ya)},\\quad y_2 = ${texNum(k.value)} \\cdot ${texNum(b)} = ${texMoney(yb)}` },
        { label: "Times as much", tex: `\\frac{x_2}{x_1} = ${texNum(b / a, 3)},\\quad \\frac{y_2}{y_1} = ${texNum(yb / ya, 3)}`, tone: "good" },
      ];
      return rows;
    },

    key() {
      const a = pounds(x1);
      return { label: "Constant of proportionality", tex: `\\frac{y}{x} = \\frac{${texNum(k.value * a)}}{${texNum(a)}} = ${term("k", texNum(k.value))}` };
    },

    likes: [
      {
        title: "Filling a bucket from a tap",
        text: "A tap pours water at a steady rate, so leaving it on twice as long gives twice as much water. Litres are proportional to seconds, and the constant is the rate in litres per second. Ten seconds for 2 litres means 25 seconds for 5.",
      },
      {
        title: "Copies at a print shop",
        text: "At 10 cents a page, 30 pages cost $\\text{\\textdollar}3$ and 60 pages $\\text{\\textdollar}6$. If the shop also charges $\\text{\\textdollar}1$ to start the job, 30 pages cost $\\text{\\textdollar}4$ and 60 cost $\\text{\\textdollar}7$: no longer double. The fee is what stops the cost being proportional.",
      },
    ],

    uses: [
      {
        title: "Paying by the pound",
        text: "A deli scale multiplies the weight by the price per pound, so its total is proportional to the weight. At $\\text{\\textdollar}3$ a pound, 2 pounds cost $\\text{\\textdollar}6$ and 4 pounds $\\text{\\textdollar}12$. If 1.5 pounds rang up at $\\text{\\textdollar}6.75$, then 2 pounds cost $6.75 \\cdot \\frac{2}{1.5} = \\text{\\textdollar}9$.",
        tags: ["money", "home"],
        image: {
          src: deliScalePriceImage,
          caption: "At 3 dollars a pound, the price is always 3 times the weight: 2 lb costs 6 dollars and 4 lb costs 12.",
          alt: "A deli scale with a heap of cherries on its pan and a display reading 2.00 lb and $6.00, beside a hanging price tag reading $3 per lb and the lines 2 lb → $6 and 4 lb → $12.",
        },
      },
      {
        title: "Springs and weights",
        text: "A spring stretches in proportion to the force pulling it, as long as it is not overstretched: this is Hooke's law. If one weight stretches a spring 2 cm, three weights stretch it 6 cm. Spring scales use this to turn a stretch into a reading.",
        tags: ["machines"],
        image: {
          src: springStretchWeightImage,
          caption: "A spring stretches in proportion to the weight hung on it: one weight stretches it 2 cm, two weights 4 cm, three weights 6 cm.",
          alt: "Three identical springs hanging from a bar, holding one, two and three red weights, with gold dashed lines from their bottoms to a centimetre ruler at 2, 4 and 6 cm below a grey line marking the unstretched length.",
        },
      },
    ],
  };
});
