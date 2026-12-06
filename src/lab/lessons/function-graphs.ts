// Graphing a function. The graph of f is every point (x, f(x)): one point
// above or below each input, joined into a curve, with the points at whole
// inputs dotted in gold. A vertical line x = a meets it at height f(a); a
// curve that some vertical line meets twice, like the circle, gives two
// heights for one input and is not the graph of a function.

import { C } from "../draw.ts";
import { fmt } from "../geo.ts";
import { axes } from "../kit/algebra.ts";
import { num } from "../kit/coordinates.ts";
import { at, curve, GRAPH, OUTPUT, shown, WINDOW, type Fn } from "../kit/functions.ts";
import { lesson, type Readout } from "../scene.ts";
import heartTraceTimeImage from "../../images/heart-trace-time.svg";
import tideChartReadingImage from "../../images/tide-chart-reading.svg";

const GOLD = C.gold;
const BAD = C.red;

const CURVES = ["x²/2 − 2", "√(x + 4)", "(x³ − 9x)/6", "circle"] as const;
type Curve = (typeof CURVES)[number];

/** The upper half of the circle x² + y² = 9; the lower half is its negative. */
const R = 3;
const upper: Fn = (x) => (Math.abs(x) <= R ? Math.sqrt(R * R - x * x) : NaN);

interface CurveInfo {
  /** The heights over x: none, one, or two for the circle. */
  heights: (x: number) => number[];
  tex: string;
}

const INFO: Record<Curve, CurveInfo> = {
  "x²/2 − 2": { heights: (x) => [(x * x) / 2 - 2], tex: "\\tfrac{1}{2}x^2 - 2" },
  "√(x + 4)": { heights: (x) => (x >= -4 ? [Math.sqrt(x + 4)] : []), tex: "\\sqrt{x + 4}" },
  "(x³ − 9x)/6": { heights: (x) => [(x ** 3 - 9 * x) / 6], tex: "\\tfrac{1}{6}(x^3 - 9x)" },
  circle: { heights: (x) => (Math.abs(x) < R ? [upper(x), -upper(x)] : Math.abs(x) === R ? [0] : []), tex: "x^2 + y^2 = 9" },
};

export default lesson((s) => {
  const which = s.choice("Curve", CURVES, "x²/2 − 2");
  const a = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: -6, max: 6, value: 2, step: 0.25, format: (v) => num(v, 2) });

  return {
    idea: () =>
      which.value === "circle"
        ? {
            title: "The vertical line test",
            text: "A curve is the graph of a function of $x$ exactly when no vertical line meets it more than once: two crossings would mean two outputs for one input. The circle $x^2 + y^2 = 9$ fails, since the line $x = a$ crosses it at $y = \\pm\\sqrt{9 - a^2}$, twice whenever $-3 < a < 3$.",
          }
        : {
            title: "A point for every input",
            text: `The graph of a function $f$ is the set of all points $(x, f(x))$: above each input $x$, at height $f(x)$. For $f(x) = ${INFO[which.value].tex}$ the gold dots are the points at whole inputs, and every input in between fills in the curve. The vertical line $x = a$ meets the graph once, at $(a, f(a))$, so the height where it crosses is the output for input $a$; meeting each vertical line at most once is what makes a curve the graph of a function.`,
          },

    draw(g) {
      const info = INFO[which.value];
      axes(g, GRAPH, { xName: "x", yName: "y" });

      if (which.value === "circle") g.circle(at(0, 0), R, { color: g.accent, width: 3 });
      else curve(g, (x) => info.heights(x)[0] ?? NaN, { color: g.accent, width: 3 });
      for (let x = -7; x <= 7; x++) {
        for (const y of info.heights(x)) if (shown(x, y)) g.point(at(x, y), { color: GOLD, r: 4 });
      }

      // The vertical line x = a and where it meets the graph.
      const A = a.value;
      const hits = info.heights(A).filter((y) => shown(A, y));
      const twice = hits.length > 1;
      const color = twice ? BAD : GOLD;
      g.segment(at(A, WINDOW.ymin), at(A, WINDOW.ymax), { color, width: 2, dash: [7, 6] });
      g.label(at(A, WINDOW.ymin), `x = ${num(A, 2)}`, { color, size: 14, bold: true, dy: -12 });
      for (const y of hits) {
        g.segment(at(A, y), at(0, y), { color: OUTPUT, width: 2, dash: [3, 5] });
        g.point(at(A, y), { color, r: 7 });
        g.label(at(A, y), `(${num(A, 2)}, ${num(y, 2)})`, { color, size: 14, bold: true, dx: A >= 0 ? 12 : -12, dy: 14, align: A >= 0 ? "left" : "right" });
      }
      if (twice) g.label(at(A, WINDOW.ymax), "two outputs", { color: BAD, size: 15, bold: true, dx: A >= 0 ? 10 : -10, dy: -10, align: A >= 0 ? "left" : "right" });
      if (hits.length === 0 && info.heights(A).length === 0) {
        g.label(at(A, 1.5), "no point here", { color: C.dim, size: 14, bold: true, dx: A >= 0 ? 10 : -10, align: A >= 0 ? "left" : "right" });
      }
    },

    readout() {
      const info = INFO[which.value];
      const circle = which.value === "circle";
      const rows: Readout[] = [{ label: circle ? "Curve" : "Function", tex: circle ? info.tex : `f(x) = ${info.tex}` }];
      const A = a.value;
      const hs = info.heights(A);
      if (hs.length === 0) rows.push({ label: "At x = a", tex: `\\text{no point above } x = ${fmt(A, 2)}`, tone: "dim" });
      else if (hs.length > 1) rows.push({ label: "At x = a", tex: `y = \\pm\\sqrt{9 - ${fmt(A * A, 3)}} = \\pm ${fmt(hs[0], 2)}`, tone: "warn" });
      else rows.push({ label: "At x = a", tex: circle ? `y = ${fmt(hs[0], 2)}` : `f(${fmt(A, 2)}) = ${fmt(hs[0], 2)}`, tone: "good" });
      rows.push(circle ? { label: "Vertical line test", tex: "\\text{fails: not a function}", tone: "warn" } : { label: "Vertical line test", tex: "\\text{passes}", tone: "good" });
      return rows;
    },

    likes: [
      {
        title: "A diary of the temperature",
        text: "Write down the temperature at every moment of a day and you have one reading for each time: a function of time. Its graph can rise and fall as it likes, but it can never show two temperatures at the same moment.",
      },
      {
        title: "A railway timetable",
        text: "A timetable lists one platform time for each station a train calls at. Read down the column and every station has one time, never two, which is why a passenger can trust it. A train shown at two times at one station would be two trains, not one.",
      },
    ],

    uses: [
      {
        title: "A heart monitor trace",
        text: "A heart monitor plots the voltage across the chest against time, one reading for each instant, so the trace is the graph of a function of time and passes the vertical line test. A nurse reads the height at a moment straight off it, and the time between peaks gives the heart rate: peaks 0.8 seconds apart are $60 \\div 0.8 = 75$ beats a minute.",
        tags: ["health"],
        image: {
          src: heartTraceTimeImage,
          caption: "A heart trace has one voltage at each instant; peaks 0.8 s apart mean 60 ÷ 0.8 = 75 beats a minute.",
          alt: "A heart monitor trace on a grid with sharp peaks, a gold vertical line crossing it once, and a bracket marking 0.8 s between two peaks above the text 75 beats a minute.",
        },
      },
      {
        title: "Reading a tide chart",
        text: "A tide chart graphs the water's height against the time of day. To know whether a boat will clear a sandbar at 3 pm, a skipper runs up from 3 pm to the curve and across to the height scale: one time, one height, because the height is a function of time.",
        tags: ["navigation", "nature"],
        image: {
          src: tideChartReadingImage,
          caption: "A tide chart is the graph of height against time: running up from 3 pm to the curve and across reads a height of 3.2 m.",
          alt: "A smooth tide curve over a day from midnight to midnight, with a gold dashed line up from 3 pm to the curve and across to 3.2 m on the height axis.",
        },
      },
    ],
  };
});
