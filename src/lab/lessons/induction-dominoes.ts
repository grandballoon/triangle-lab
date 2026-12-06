// Mathematical induction. A row of dominoes all falls when the first one
// falls and each one knocks over the next. A statement about every whole
// number n is proved the same way: check it for n = 1, the base case, and
// show that its truth for k forces its truth for k + 1. The finished figure
// shows the fallen row beside the claim 1 + 2 + … + n = n(n + 1)/2, drawn as
// a staircase whose newest column, in gold, carries the claim from k to k + 1.

import { C, tint } from "../draw.ts";
import { clamp, type Vec } from "../geo.ts";
import { box } from "../kit/proportions.ts";
import { lesson, term } from "../scene.ts";
import hanoiTowerMovesImage from "../../images/hanoi-tower-moves.svg";
import loopInvariantSumImage from "../../images/loop-invariant-sum.svg";

const DOMINO = C.blue;
const OLD = C.cyan;
const NEW = C.gold;

const triangular = (n: number): number => (n * (n + 1)) / 2;

export default lesson((s) => {
  const n = s.slider({ label: "n =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 2, max: 10, value: 5, step: 1 });

  return {
    idea: {
      title: "Induction",
      text: "A row of dominoes all falls when the first one falls and every falling domino knocks over the next; neither fact is enough alone. Induction proves a claim for every whole number $n$ the same way: it holds for $n = 1$, the base case, and whenever it holds for some $k$, it holds for $k + 1$. For $1 + 2 + \\cdots + n = \\frac{n(n + 1)}{2}$, the base case is $1 = \\frac{1 \\cdot 2}{2}$, and adding the gold column of height $k + 1$ to the staircase gives $\\frac{k(k + 1)}{2} + (k + 1) = \\frac{(k + 1)(k + 2)}{2}$, the claim for $k + 1$.",
    },

    draw(g) {
      const N = n.value;

      // A row of N fallen dominoes, each resting on the next, the last flat.
      const gap = Math.min(1.4, 14 / Math.max(N, 1));
      const [w, h] = [0.28, Math.min(1.3, gap * 0.95)];
      const rest = Math.asin(clamp((gap - w) / h, 0, 1));
      const x0 = -7 + (14 - gap * (N - 1)) / 2 - w;
      const base = 2.1;
      for (let i = 0; i < N; i++) {
        const lean = i === N - 1 ? Math.PI / 2 - 0.25 : rest;
        const pivot: Vec = { x: x0 + i * gap + w, y: base };
        const turn = (p: Vec): Vec => {
          const [dx, dy] = [p.x - pivot.x, p.y - pivot.y];
          return { x: pivot.x + dx * Math.cos(lean) + dy * Math.sin(lean), y: pivot.y - dx * Math.sin(lean) + dy * Math.cos(lean) };
        };
        const corners = [
          { x: pivot.x - w, y: base },
          { x: pivot.x, y: base },
          { x: pivot.x, y: base + h },
          { x: pivot.x - w, y: base + h },
        ].map(turn);
        const color = i === 0 ? NEW : DOMINO;
        g.polygon(corners, { color, fill: tint(color, 0.35), width: 2 });
        g.label({ x: pivot.x - w / 2, y: base - 0.35 }, String(i + 1), { color: C.dim, size: 12, bold: true });
      }
      g.segment({ x: -7.6, y: base }, { x: 7.6, y: base }, { color: C.faint, width: 1.5 });
      g.label({ x: x0, y: base + 1.9 }, "the first falls", { color: NEW, size: 14, bold: true, align: "left" });
      g.label({ x: 7.4, y: base + 1.9 }, "each knocks over the next", { color: DOMINO, size: 14, bold: true, align: "right" });

      // The staircase 1 + 2 + … + n, the newest column in gold.
      const u = 0.33;
      const sx = -7;
      const sy = -2.8;
      for (let c = 1; c <= N; c++) {
        const color = c === N ? NEW : OLD;
        for (let r = 0; r < c; r++) {
          const a = { x: sx + (c - 1) * u, y: sy + r * u };
          box(g, a, { x: a.x + u, y: a.y + u }, { color, fill: tint(color, 0.3), width: 1.5, term: "sum", feature: "area" });
        }
      }
      g.label({ x: sx + N * u + 0.2, y: sy + (N * u) / 2 }, `+ ${N}`, { color: NEW, size: 15, bold: true, align: "left" });

      const lines: [string, string][] = [
        ["n = 1:  1 = 1 · 2 ÷ 2", NEW],
        [`true for k = ${N - 1}:`, C.ink],
        [`1 + … + ${N - 1} = ${triangular(N - 1)}`, OLD],
        [`add ${N}:  ${triangular(N - 1)} + ${N} = ${triangular(N)}`, NEW],
        [`= ${N}·${N + 1} ÷ 2, true for ${N}`, NEW],
      ];
      lines.forEach(([text, color], i) => {
        g.label({ x: 0.2, y: 1.0 - i * 0.75 }, text, { color, size: 16, bold: true, align: "left" });
      });
    },

    readout() {
      return [
        { label: "Base case", tex: "1 = \\frac{1 \\cdot 2}{2}", tone: "good" },
        { label: "From k to k + 1", tex: "\\frac{k(k + 1)}{2} + (k + 1) = \\frac{(k + 1)(k + 2)}{2}", tone: "good" },
      ];
    },

    key() {
      const N = n.value;
      return { label: "The staircase", tex: `1 + \\cdots + ${N} = \\frac{${N} \\cdot ${N + 1}}{2} = ${term("sum", String(triangular(N)))}`, tone: "good" };
    },

    likes: [
      {
        title: "Climbing a ladder",
        text: "You can climb any height on a ladder if you can get onto the bottom rung and can always get from one rung to the next. Neither skill alone gets you up.",
      },
      {
        title: "Passing on a message",
        text: "If the first person in a line hears the news, and everyone who hears it tells the next person, then everyone in the line hears it, however long the line.",
      },
    ],

    uses: [
      {
        title: "Proving a loop correct",
        text: "A program that adds up a list keeps a running total. Programmers prove it right by induction: the total is correct before the loop starts, and if it is correct after $k$ items it is correct after $k + 1$. So it is correct when the loop ends, for a list of any length, without testing every length.",
        tags: ["computing"],
        image: {
          src: loopInvariantSumImage,
          caption: "The running total is right before the loop, and each pass keeps it right, so it is right at the end.",
          alt: "A list of numbers 4, 7, 2, 9 with a running total under each: 0, 4, 11, 13, 22, the last one in gold, and arrows from each total to the next.",
        },
      },
      {
        title: "The Tower of Hanoi",
        text: "Moving a tower of $n$ discs to another peg, one disc at a time and never a larger disc on a smaller one, takes $2^n - 1$ moves. Induction proves it: one disc takes 1 move, and $n + 1$ discs take the $n$-disc moves twice plus one move of the big disc, $2(2^n - 1) + 1 = 2^{n + 1} - 1$.",
        tags: ["game-design"],
        image: {
          src: hanoiTowerMovesImage,
          caption: "A tower of n discs takes 2ⁿ − 1 moves: 1, 3, 7, 15, each twice the last plus one.",
          alt: "Three pegs with a tower of four discs on the left, the largest disc in gold, above the move counts 1, 3, 7, 15 for one to four discs.",
        },
      },
    ],
  };
});
