// Logs turn products into sums. The finished figure draws y = log_b x with
// two numbers x and y on the axis, the log of each as a height, and at their
// product the curve's height made of those two heights stacked end to end.

import { C } from "../draw.ts";
import { clamp, fmt } from "../geo.ts";
import { onStage, plot, type Graph } from "../kit/algebra.ts";
import { lesson, term } from "../scene.ts";
import decibelTwoSpeakersImage from "../../images/decibel-two-speakers.svg";
import earthquakeMagnitudeScaleImage from "../../images/earthquake-magnitude-scale.svg";

const GRAPH: Graph = { origin: { x: -6.5, y: -1.4 }, unit: { x: 1, y: 1.3 } };
const X_MAX = 13.5;
const X_MIN = 0.25;
const LOG = C.cyan;
const FIRST = C.gold;
const SECOND = C.pink;
const BASES = ["2", "3", "10"] as const;

const logb = (b: number, x: number): number => Math.log(x) / Math.log(b);

export default lesson((s) => {
  const which = s.choice("b =", BASES, "2");
  const onAxis = (v: number): { x: number; y: number } => ({ x: GRAPH.origin.x + v, y: GRAPH.origin.y });
  const valueOf = (p: { x: number }): number => p.x - GRAPH.origin.x;
  // Each number is held low enough that the product stays on the stage.
  let other: { x: number } = onAxis(4);
  const x = s.point(onAxis(2).x, GRAPH.origin.y, {
    label: "x",
    color: FIRST,
    constrain: (p) => onAxis(clamp(valueOf(p), X_MIN, X_MAX / Math.max(valueOf(other), X_MIN))),
  });
  const y = s.point(onAxis(4).x, GRAPH.origin.y, {
    label: "y",
    color: SECOND,
    constrain: (p) => onAxis(clamp(valueOf(p), X_MIN, X_MAX / Math.max(valueOf(x), X_MIN))),
  });
  other = y;
  const xv = (): number => valueOf(x);
  const yv = (): number => valueOf(y);

  return {
    idea: {
      title: "Logs turn products into sums",
      text: "Exponents add when powers multiply, and a log is an exponent, so $\\log_b(xy) = \\log_b x + \\log_b y$. Above the product $xy$ the curve's height is the gold height above $x$ with the pink height above $y$ stacked on it. In the same way $\\log_b \\frac{x}{y} = \\log_b x - \\log_b y$ and $\\log_b x^k = k \\log_b x$.",
    },

    draw(g) {
      const b = Number(which.value);
      g.grid(1);
      g.axes({ origin: GRAPH.origin, units: GRAPH.unit, every: 2 });
      plot(g, GRAPH, (t) => logb(b, t), { color: LOG, width: 3, from: 0.05, to: X_MAX + 0.5 });

      const [a, c] = [xv(), yv()];
      const [la, lc] = [logb(b, a), logb(b, c)];
      const at = (u: number, h: number): { x: number; y: number } => onStage(GRAPH, { x: u, y: h });

      // Each number's log as a height above it.
      g.segment(at(a, 0), at(a, la), { color: FIRST, width: 4, term: "log-x" });
      g.segment(at(c, 0), at(c, lc), { color: SECOND, width: 4, term: "log-y" });
      g.point(at(a, la), { color: LOG, r: 5 });
      g.point(at(c, lc), { color: LOG, r: 5 });

      // At the product, the two heights stacked reach the curve.
      const p = a * c;
      g.segment(at(p, 0), at(p, la), { color: FIRST, width: 4, term: "log-x" });
      g.segment(at(p, la), at(p, la + lc), { color: SECOND, width: 4, term: "log-y" });
      g.point(at(p, la + lc), { color: C.ink, r: 6, term: "log-xy", feature: "point" });
      g.point(at(p, 0), { color: C.ink, r: 4 });
      g.label(at(p, 0), "xy", { color: C.ink, size: 15, bold: true, dy: 18 });
      g.label(at(p, la + lc), fmt(la + lc, 3), { color: C.ink, size: 15, bold: true, dx: 12, dy: 12, align: "left" });
    },

    readout() {
      const b = Number(which.value);
      const [a, c] = [xv(), yv()];
      return [
        { label: "Above x", tex: `\\log_{${b}} ${fmt(a, 3)} = ${term("log-x", fmt(logb(b, a), 3))}` },
        { label: "Above y", tex: `\\log_{${b}} ${fmt(c, 3)} = ${term("log-y", fmt(logb(b, c), 3))}` },
      ];
    },

    key() {
      const b = Number(which.value);
      const [a, c] = [xv(), yv()];
      return {
        label: "Above the product",
        tex: `\\log_{${b}} ${fmt(a * c, 3)} = ${term("log-xy", fmt(logb(b, a) + logb(b, c), 3))}`,
        tone: "good",
      };
    },

    likes: [
      {
        title: "Counting digits",
        text: "A number's count of digits is about its log in base 10. Multiply a 3-digit number by a 4-digit number and the answer has 6 or 7 digits, about $3 + 4$: the digits add because logs of a product add.",
      },
      {
        title: "Adding lengths on a slide rule",
        text: "A slide rule marks each number at a distance from the end equal to its log. Sliding one scale along the other adds two such distances, and the mark you land on is the product. Engineers multiplied this way for three hundred years, by adding lengths.",
      },
    ],

    uses: [
      {
        title: "Decibels add up",
        text: "Sound levels in decibels are 10 times a log, so multiplying a sound's power adds decibels. Two equal speakers make twice the power, $10 \\log_{10} 2 \\approx 3$ dB more; a hundred of them make $10 \\log_{10} 100 = 20$ dB more. Sound engineers add decibels instead of multiplying powers.",
        tags: ["music"],
        image: {
          src: decibelTwoSpeakersImage,
          caption: "Doubling the power by adding a second speaker raises the level meter by a fixed 3 dB, so multiplying power adds decibels.",
          alt: "One speaker beside a green level bar, and two speakers beside a taller bar whose extra top section is gold and marked +3 dB, with a gold dashed line at the first bar's height.",
        },
      },
      {
        title: "Earthquake magnitudes",
        text: "Each step on the earthquake magnitude scale means a shaking ten times as large. A magnitude 7 quake shakes $10 \\cdot 10 = 10^2$ times as hard as a magnitude 5: the factors multiply, and the magnitudes, their logs, simply subtract to 2.",
        tags: ["nature"],
        image: {
          src: earthquakeMagnitudeScaleImage,
          caption: "Each step up the magnitude scale multiplies the shaking by 10, so going from 5 to 7 adds 2 steps and multiplies by 100.",
          alt: "A seismograph strip with a small wiggle and a much larger one, above a magnitude scale marked 5, 6 and 7 with a gold arc labelled ×10 over each step.",
        },
      },
    ],
  };
});
