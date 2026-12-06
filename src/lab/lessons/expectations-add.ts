// Expectations add. The expected value of a sum is the sum of the expected
// values: each die has E = 3.5, so the sum of k dice has E = 3.5k, though the
// sums themselves are far from equally likely. The finished figure shows the
// chances of every sum of k dice as bars on a beam, balanced on a fulcrum at
// 3.5k.

import { C, tint } from "../draw.ts";
import { fmt, type Vec } from "../geo.ts";
import { box } from "../kit/proportions.ts";
import { lesson, term } from "../scene.ts";
import boardGameTwoDiceImage from "../../images/board-game-two-dice.svg";
import coinFlipsTenHeadsImage from "../../images/coin-flips-ten-heads.svg";

const MEAN = C.gold;
const BAR = C.violet;
const DIE = 3.5;

/** The ways k dice make each sum, indexed by the sum. */
function sumWays(k: number): number[] {
  let ways = [1];
  for (let d = 0; d < k; d++) {
    const next = new Array<number>(ways.length + 6).fill(0);
    ways.forEach((w, s) => {
      for (let f = 1; f <= 6; f++) next[s + f] += w;
    });
    ways = next;
  }
  return ways;
}

export default lesson((s) => {
  const dice = s.slider({ label: "dice", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 1, max: 4, value: 2, step: 1 });

  return {
    idea: {
      title: "Expectations add",
      text: "The expected value of a sum is the sum of the expected values. One die has $E = \\frac{1 + 2 + 3 + 4 + 5 + 6}{6} = 3.5$, so the sum of two dice has $E = 3.5 + 3.5 = 7$, and $k$ dice have $E = 3.5k$. The bars, the chances of every sum, are far from even, yet they balance exactly there, on the gold fulcrum.",
    },

    draw(g) {
      const k = dice.value;
      const ways = sumWays(k);
      const total = 6 ** k;
      const [lo, hi] = [k, 6 * k];
      const [x0, x1, y0] = [-6.8, 6.8, -1.2];
      const w = (x1 - x0) / (hi - lo + 1);
      const tallest = Math.max(...ways) / total;
      const per = 4.4 / tallest;
      const xOf = (v: number): number => x0 + (v - lo + 0.5) * w;
      g.segment({ x: x0 - 0.2, y: y0 }, { x: x1 + 0.2, y: y0 }, { color: C.ink, width: 3 });
      const labelEvery = Math.ceil((hi - lo + 1) / 12);
      for (let t = lo; t <= hi; t++) {
        const h = (ways[t] / total) * per;
        const gap = Math.min(0.12, w * 0.15);
        box(g, { x: xOf(t) - w / 2 + gap, y: y0 }, { x: xOf(t) + w / 2 - gap, y: y0 + h }, { color: BAR, fill: tint(BAR, 0.4), width: 1.5 });
        if ((t - lo) % labelEvery === 0) g.label({ x: xOf(t), y: y0 }, String(t), { color: C.dim, size: 12, bold: true, dy: -18 });
      }
      const E = DIE * k;
      const tip: Vec = { x: xOf(E), y: y0 - 0.57 };
      g.polygon([tip, { x: tip.x - 0.32, y: tip.y - 0.6 }, { x: tip.x + 0.32, y: tip.y - 0.6 }], { color: MEAN, fill: tint(MEAN, 0.5), width: 2, term: "expected" });
      const sum = Array.from({ length: k }, () => "3.5").join(" + ");
      g.label({ x: tip.x, y: tip.y - 0.6 }, k > 1 ? `E = ${sum} = ${fmt(E)}` : `E = ${fmt(E)}`, { color: MEAN, size: 14, bold: true, dy: -14 });
      g.label({ x: 0, y: 4.2 }, `${k} ${k === 1 ? "die" : "dice"}: sums ${lo} to ${hi}, ${total} equally likely rolls`, { color: C.dim, size: 15, bold: true });
    },

    readout() {
      const k = dice.value;
      const ways = sumWays(k);
      const weighted = ways.reduce((a, w, t) => a + w * t, 0) / 6 ** k;
      return [{ label: "Sums weighted by their chances", tex: `\\sum t \\cdot P(t) = ${fmt(weighted, 3)}`, tone: "good" }];
    },

    key() {
      const k = dice.value;
      return { label: "Expected sum", tex: `E = 3.5 \\times ${k} = ${term("expected", fmt(DIE * k))}` };
    },

    likes: [
      {
        title: "A shopping basket",
        text: "The expected bill for a basket is the expected price of each item added up, however the prices of the items vary from week to week. Nobody needs to list every combination of prices to know what a basket costs on average.",
      },
      {
        title: "Goals over a season",
        text: "A striker who averages half a goal a game can expect about 19 goals in 38 games. The goals in each game are uncertain, and some games bring two or none, but the averages simply add.",
      },
    ],

    uses: [
      {
        title: "Heads in ten flips",
        text: "Each flip of a fair coin is expected to give $\\frac{1}{2}$ a head, so 10 flips give 5 heads on average: $10 \\times \\frac{1}{2}$. Working the same answer out from the chances of 0, 1, …, 10 heads takes eleven terms; adding expectations takes one line. Polling and quality control lean on exactly this shortcut.",
        tags: ["trade-tricks"],
        image: {
          src: coinFlipsTenHeadsImage,
          caption: "Each of ten coins contributes half a head on average, so the expected number of heads is ten halves, which is 5.",
          alt: "Ten grey coins in two rows of five, each with its left half shaded gold behind a dashed line, above the gold sum 10 × ½ = 5.",
        },
      },
      {
        title: "Planning a board game",
        text: "A designer who wants a race round a 70-square board to take about 10 turns can use two dice, since each turn moves 7 squares on average and $10 \\times 7 = 70$. The number of turns any one game takes varies, but the average is set by adding expectations.",
        tags: ["game-design"],
        image: {
          src: boardGameTwoDiceImage,
          caption: "Two dice move a counter 7 squares on average each turn, so ten turns cover about 70 squares.",
          alt: "A red counter at the start of a row of wooden squares, with a dashed gold arc jumping seven gold-shaded squares, labelled 7, beside two white dice showing 3 and 4.",
        },
      },
    ],
  };
});
