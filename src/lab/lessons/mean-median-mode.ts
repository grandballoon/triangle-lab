// Mean, median and mode. Seven values sit as dots on a number line, and each
// can be dragged. The finished figure marks all three averages at once: the
// mean as a fulcrum at the balance point, the median as a dashed line
// through the middle value, and the mode as the stack drawn in violet. An
// outlier drags the mean along with it but not the median.

import { C, tint } from "../draw.ts";
import { clamp, fmt, type Vec } from "../geo.ts";
import { lesson, term, type Readout } from "../scene.ts";
import medianHomePricesImage from "../../images/median-home-prices.svg";
import shoeSizeModeImage from "../../images/shoe-size-mode.svg";

const DOT = C.cyan;
const MEAN = C.gold;
const MEDIAN = C.pink;
const MODE = C.violet;

const LINE_Y = -1.2;
const X0 = -6.6;
const PER = 1.1;
const MAX = 12;
const RISE = 0.55;
const START = [2, 3, 3, 4, 5, 7, 11];

const xOf = (v: number): number => X0 + v * PER;
const valueOf = (x: number): number => clamp(Math.round((x - X0) / PER), 0, MAX);

export default lesson((s) => {
  const dots = START.map((v) =>
    s.point(xOf(v), LINE_Y + 0.45, { hidden: true, constrain: (p) => ({ x: xOf(valueOf(p.x)), y: LINE_Y + 0.45 }) }),
  );
  const values = (): number[] => dots.map((d) => valueOf(d.x));

  const stats = () => {
    const v = values();
    const sorted = [...v].sort((a, b) => a - b);
    const sum = v.reduce((a, b) => a + b, 0);
    const mean = sum / v.length;
    const median = sorted[(sorted.length - 1) / 2];
    const counts = new Map<number, number>();
    for (const x of v) counts.set(x, (counts.get(x) ?? 0) + 1);
    const top = Math.max(...counts.values());
    const modes = [...counts].filter(([, c]) => c === top).map(([x]) => x).sort((a, b) => a - b);
    return { v, sorted, sum, mean, median, modes, top };
  };

  return {
    idea: {
      title: "Three averages",
      text: "Each says where the middle of a list lies in its own way. The mean, the sum divided by how many values there are, is the gold balance point: the distances of the dots below it add up to the same as those above. The median is the pink middle value once the list is in order, and the mode is the value that occurs most often, the violet stack. The 11 far to the right pulls the mean up past the median, while the median, which only counts places, does not care how far out it sits.",
    },

    draw(g) {
      const st = stats();

      // The number line.
      g.segment({ x: xOf(0) - 0.4, y: LINE_Y }, { x: xOf(MAX) + 0.4, y: LINE_Y }, { color: C.dim, width: 2 });
      for (let v = 0; v <= MAX; v++) {
        g.segment({ x: xOf(v), y: LINE_Y - 0.12 }, { x: xOf(v), y: LINE_Y + 0.12 }, { color: C.dim, width: 1.5 });
        g.label({ x: xOf(v), y: LINE_Y }, String(v), { color: C.dim, size: 12, dy: -18 });
      }

      // The median, a dashed line through the middle value.
      const x = xOf(st.median);
      g.segment({ x, y: LINE_Y - 0.5 }, { x, y: 2.9 }, { color: MEDIAN, width: 2, dash: [5, 5], term: "median" });
      g.label({ x, y: 2.9 }, `median ${st.median}`, { color: MEDIAN, size: 14, bold: true, dy: 12, term: "median" });

      // Stack equal values, the dragged dot on top.
      const order = dots.map((_, i) => i).sort((i, j) => Number(dots[i].grabbed) - Number(dots[j].grabbed));
      const seen = new Map<number, number>();
      for (const i of order) {
        const v = st.v[i];
        const k = seen.get(v) ?? 0;
        seen.set(v, k + 1);
        dots[i].y = LINE_Y + 0.45 + k * RISE;
      }
      for (const d of dots) {
        const isMode = st.top > 1 && st.modes.includes(valueOf(d.x));
        const color = isMode ? MODE : DOT;
        g.circle(d, 0.24, { color, fill: tint(color, d.grabbed || d.hover ? 0.9 : 0.6), width: 2, term: isMode ? "mode" : undefined });
      }

      // The mean, a fulcrum under the balance point.
      const m = xOf(st.mean);
      const tip: Vec = { x: m, y: LINE_Y - 0.02 };
      g.polygon([tip, { x: m - 0.32, y: LINE_Y - 0.62 }, { x: m + 0.32, y: LINE_Y - 0.62 }], { color: MEAN, fill: tint(MEAN, 0.5), width: 2, term: "mean" });
      g.label({ x: m, y: LINE_Y - 0.62 }, `mean ${fmt(st.mean, 2)}`, { color: MEAN, size: 14, bold: true, dy: -14 });

      // The list in order, its middle value picked out.
      g.label({ x: -7.2, y: 4.2 }, "in order:", { color: C.dim, size: 16, bold: true, align: "left" });
      st.sorted.forEach((v, i) => {
        g.label({ x: -4.6 + i * 1.0, y: 4.2 }, String(v), { color: i === 3 ? MEDIAN : C.ink, size: 18, bold: true });
      });
      const modeText = st.top === 1 ? "every value occurs once: no mode" : `mode ${st.modes.join(" and ")}, ${st.top} times`;
      g.label({ x: -7.2, y: 3.5 }, modeText, { color: MODE, size: 16, bold: true, align: "left" });
    },

    readout() {
      const st = stats();
      const below = st.v.filter((x) => x < st.mean).reduce((a, x) => a + st.mean - x, 0);
      const rows: Readout[] = [
        { label: "Mean", tex: `\\frac{${st.v.join(" + ")}}{7} = \\frac{${st.sum}}{7} = ${term("mean", fmt(st.mean, 2))}` },
        { label: "Balance", tex: `\\text{below} = \\text{above} = ${fmt(below, 2)}`, tone: "good" },
        { label: "Median", tex: `${term("median", `${st.median}`)}` },
      ];
      rows.push(st.top === 1 ? { label: "Mode", tex: "\\text{none}", tone: "dim" } : { label: "Mode", tex: `${term("mode", st.modes.join(",\\ "))}` });
      return rows;
    },

    likes: [
      {
        title: "Splitting a bill evenly",
        text: "When friends who ordered different amounts split the bill evenly, each pays the mean: the total divided by the number of people. Those who ordered less pay over and those who ordered more pay under, and the two differences cancel.",
      },
      {
        title: "The middle of a line-up",
        text: "Line people up from shortest to tallest and the one standing in the middle has the median height. Swap the tallest for someone a metre taller and the middle person stays the same.",
      },
    ],

    uses: [
      {
        title: "Typical house prices",
        text: "Reports of house prices usually give the median rather than the mean. On a street of houses worth 200, 220, 240, 250 and 260 thousand, one mansion worth 2000 thousand lifts the mean from 234 to about 528 thousand, more than any ordinary house, while the median only moves from 240 to 245 thousand.",
        tags: ["money", "home"],
        image: {
          src: medianHomePricesImage,
          caption: "Six house prices in thousands: 200, 220, 240, 250, 260 and 2000. The mean is about 528, the median 245.",
          alt: "Six bars for house prices in thousands, five short ones from 200 to 260 and one tall bar of 2000, with a gold line at the median 245 crossing the short bars and a grey dashed line at the mean 528 above all but the tallest.",
        },
      },
      {
        title: "Stocking the commonest size",
        text: "A shoe shop deciding which size to order most of wants the mode, not the mean. If a week's sales were sizes 6, 7, 7, 8, 8, 8, 9 and 10, size 8 sold most often; the mean, 7.875, is not a size anyone wears.",
        tags: ["trade-tricks", "money"],
        image: {
          src: shoeSizeModeImage,
          caption: "A week's sales of sizes 6, 7, 7, 8, 8, 8, 9 and 10: size 8 is the mode, sold three times.",
          alt: "Stacks of shoe boxes over sizes 6 to 10, one box at 6, two at 7, three at 8 in gold, one at 9 and one at 10, labelled mode 8, with the mean 7.875 marked below.",
        },
      },
    ],
  };
});
