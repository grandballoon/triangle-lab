// Changing a logarithm's base. Every log curve is the common log, base 10,
// stretched upright by one fixed factor. The finished figure draws both
// curves and, above x, the two heights whose ratio is that factor.

import { C } from "../draw.ts";
import { clamp, fmt } from "../geo.ts";
import { onStage, plot, type Graph } from "../kit/algebra.ts";
import { lesson, term } from "../scene.ts";
import digitsToBitsImage from "../../images/digits-to-bits.svg";
import savingsDoublingTimeImage from "../../images/savings-doubling-time.svg";

const GRAPH: Graph = { origin: { x: -6.5, y: -1.6 }, unit: { x: 1, y: 1.3 } };
const X_MAX = 13.5;
const COMMON = C.violet;
const LOG = C.cyan;
const BASES = ["2", "3", "5"] as const;

const logb = (b: number, x: number): number => Math.log(x) / Math.log(b);

export default lesson((s) => {
  const which = s.choice("b =", BASES, "2");
  const x = s.point(GRAPH.origin.x + 8, GRAPH.origin.y, {
    label: "x",
    color: C.ink,
    constrain: (p) => ({ x: GRAPH.origin.x + clamp(p.x - GRAPH.origin.x, 0.3, X_MAX), y: GRAPH.origin.y }),
  });
  const xValue = (): number => x.x - GRAPH.origin.x;

  return {
    idea: {
      title: "Changing the base",
      text: "Logs in one base are a fixed multiple of logs in another: $\\log_b x = \\frac{\\log x}{\\log b}$, where $\\log$ is the common log, base 10. The cyan curve $y = \\log_b x$ is the violet curve $y = \\log x$ stretched upright by $\\frac{1}{\\log b}$, so above every $x$ the cyan height is the violet height times that one factor. That is how a calculator with only $\\log$ finds $\\log_2 8 = \\frac{0.903}{0.301} = 3$.",
    },

    draw(g) {
      const b = Number(which.value);
      g.grid(1);
      g.axes({ origin: GRAPH.origin, units: GRAPH.unit, every: 2 });
      plot(g, GRAPH, (t) => Math.log10(t), { color: COMMON, width: 2.5, from: 0.05, to: X_MAX + 0.5 });
      plot(g, GRAPH, (t) => logb(b, t), { color: LOG, width: 3, from: 0.05, to: X_MAX + 0.5 });

      const t = xValue();
      const [common, wanted] = [Math.log10(t), logb(b, t)];
      const at = (h: number): { x: number; y: number } => onStage(GRAPH, { x: t, y: h });
      // Side by side, so the shorter height is not hidden under the taller.
      const nudge = g.px(5);
      const shift = (p: { x: number; y: number }, dx: number): { x: number; y: number } => ({ x: p.x + dx, y: p.y });
      g.segment(shift(at(0), -nudge), shift(at(common), -nudge), { color: COMMON, width: 4, term: "common" });
      g.segment(shift(at(0), nudge), shift(at(wanted), nudge), { color: LOG, width: 4, term: "wanted" });
      g.point(at(common), { color: COMMON, r: 5 });
      g.point(at(wanted), { color: LOG, r: 6 });
      g.label(at(wanted), fmt(wanted, 3), { color: LOG, size: 15, bold: true, dx: 12, dy: 12, align: "left" });
      g.label(at(common), fmt(common, 3), { color: COMMON, size: 14, bold: true, dx: 12, dy: -6, align: "left" });
    },

    readout() {
      const b = Number(which.value);
      const t = xValue();
      return [
        { label: "Common log of x", tex: `\\log ${fmt(t, 3)} = ${term("common", fmt(Math.log10(t), 3))}` },
        { label: "Common log of the base", tex: `\\log ${b} = ${fmt(Math.log10(b), 4)}` },
        { label: "The stretch", tex: `\\frac{1}{\\log ${b}} = ${fmt(1 / Math.log10(b), 3)}` },
      ];
    },

    key() {
      const b = Number(which.value);
      const t = xValue();
      return {
        label: "Log in base b",
        tex: `\\log_{${b}} ${fmt(t, 3)} = \\frac{\\log ${fmt(t, 3)}}{\\log ${b}} = ${term("wanted", fmt(logb(b, t), 3))}`,
        tone: "good",
      };
    },

    likes: [
      {
        title: "Changing units",
        text: "A length in feet is its length in metres times about 3.28, whatever the length. Logs in two bases are like the same distance in two units: one is always the other times a fixed number, and changing base is just converting units.",
      },
    ],

    uses: [
      {
        title: "Bits from digits",
        text: "A number with $d$ decimal digits needs about $\\log_2 10^d = \\frac{d}{\\log 2} \\approx 3.32\\,d$ binary digits. Programmers use this to size storage: a 9-digit account number fits in $3.32 \\times 9 \\approx 30$ bits, so a 32-bit field holds it.",
        tags: ["computing"],
        image: {
          src: digitsToBitsImage,
          caption: "A 9-digit number needs about 3.32 times as many binary digits, 30 of them, so it fits in a 32-bit field.",
          alt: "A display showing 123456789 with an arrow down to a strip of 32 bit cells; the first 30 are shaded gold under a dashed gold bracket labelled 30 bits.",
        },
      },
      {
        title: "Doubling time",
        text: "Money growing 7% a year doubles when $1.07^t = 2$, that is after $t = \\log_{1.07} 2 = \\frac{\\log 2}{\\log 1.07} \\approx 10.2$ years. Bankers use a calculator's common log, or the rule of 72 that comes from it, to answer this at a glance.",
        tags: ["money"],
        image: {
          src: savingsDoublingTimeImage,
          caption: "Savings growing 7% a year follow a curve that reaches twice the starting amount after about 10 years, the log of 2 divided by the log of 1.07.",
          alt: "A short stack of green banknotes on the left and a stack twice as tall on the right, joined by a dashed gold growth curve, with ×2 above the tall stack and ≈ 10 years below.",
        },
      },
    ],
  };
});
