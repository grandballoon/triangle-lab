// Operations as tables. An operation is a rule taking two inputs, in order,
// to one output. On a small set the whole of it fits in a table: the row
// gives the first input and the column the second. The finished figure
// outlines the chosen pair's cell and, dashed, its mirror cell, which holds
// the answer with the inputs swapped.

import { C, tint } from "../draw.ts";
import { cellAt, cellBox, drawTable, num, texNum, type Operation } from "../kit/operations.ts";
import { lesson, term } from "../scene.ts";
import xorParityImage from "../../images/xor-parity-table.svg";
import paintMixAverageImage from "../../images/paint-mix-average.svg";

const SET = [0, 1, 2, 3, 4] as const;
const A = C.cyan;
const B = C.pink;
const OUT = C.gold;

interface Rule extends Operation {
  /** The working for one pair, as text. */
  work: (a: number, b: number) => string;
}

const RULES = {
  "2a + b": { name: "2a + b", tex: "2a + b", of: (a, b) => 2 * a + b, work: (a, b) => `2·${a} + ${b}` },
  "a + b + ab": { name: "a + b + ab", tex: "a + b + ab", of: (a, b) => a + b + a * b, work: (a, b) => `${a} + ${b} + ${a}·${b}` },
  "a − b": { name: "a − b", tex: "a - b", of: (a, b) => a - b, work: (a, b) => `${a} − ${b}` },
  larger: { name: "the larger", tex: "\\text{the larger of } a, b", of: (a, b) => Math.max(a, b), work: (a, b) => `larger of ${a}, ${b}` },
  "ab mod 5": { name: "ab mod 5", tex: "ab \\bmod 5", of: (a, b) => (a * b) % 5, work: (a, b) => `${a}·${b} mod 5` },
} satisfies Record<string, Rule>;
type RuleName = keyof typeof RULES;

export default lesson((s) => {
  const rule = s.choice("a ∗ b =", Object.keys(RULES) as RuleName[], "2a + b");
  const a = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 0, max: 4, value: 3, step: 1 });
  const b = s.slider({ label: "b =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 0, max: 4, value: 1, step: 1 });

  return {
    idea: {
      title: "An operation as a table",
      text: "An operation is a rule that takes two numbers, in order, and gives back one, as $a \\ast b = 2a + b$ does. On a small set the whole operation fits in a table: the row gives the first input and the column the second, so row $a$, column $b$ holds $a \\ast b$, outlined in gold. The dashed cell in row $b$, column $a$ holds $b \\ast a$, the same inputs swapped, and for most rules the two differ: which input comes first can matter.",
    },

    draw(g) {
      const op = RULES[rule.value];
      const [X, Y] = [a.value, b.value];
      const V = op.of(X, Y);
      const W = op.of(Y, X);

      const table = { at: { x: -7.4, y: 3.4 }, cell: 0.95, set: SET };
      drawTable(g, {
        ...table,
        of: op.of,
        symbol: "∗",
        fill: (r, c) => (r === X ? tint(A, 0.12) : c === Y ? tint(B, 0.12) : undefined),
        size: 16,
      });
      // The chosen pair's cell, its mirror, and the headers that name them.
      if (X !== Y) g.polygon(cellBox(table, Y, X, 0.1), { color: C.dim, width: 2.5, dash: [5, 4], term: "swapped" });
      g.polygon(cellBox(table, X, Y, 0.04), { color: OUT, width: 3, term: "cell" });
      g.label({ x: table.at.x + table.cell / 2 - 0.62, y: cellAt(table, X, Y).y }, "a", { color: A, size: 14, bold: true });
      g.label({ x: cellAt(table, X, Y).x, y: table.at.y + 0.32 }, "b", { color: B, size: 14, bold: true });

      const note = (row: number, text: string, color: string, size = 18): void => {
        g.label({ x: 0.6, y: 3 - row * 0.9 }, text, { color, size, bold: true, align: "left" });
      };
      note(0, `a ∗ b = ${op.name}`, C.ink);
      note(1, `${X} ∗ ${Y} = ${op.work(X, Y)} = ${num(V)}`, OUT, 16);
      note(2, `${Y} ∗ ${X} = ${op.work(Y, X)} = ${num(W)}`, C.dim, 16);
      note(3, "row: first input", A, 15);
      note(3.7, "column: second input", B, 15);
    },

    readout() {
      const op = RULES[rule.value];
      const [X, Y] = [a.value, b.value];
      const W = op.of(Y, X);
      const swapped = X === Y ? texNum(W) : term("swapped", texNum(W));
      return [
        { label: "Rule", tex: `a \\ast b = ${op.tex}` },
        { label: "Swapped", tex: `${Y} \\ast ${X} = ${swapped}`, tone: W === op.of(X, Y) ? "good" : "dim" },
      ];
    },

    key() {
      const op = RULES[rule.value];
      const [X, Y] = [a.value, b.value];
      return { label: "This pair", tex: `${X} \\ast ${Y} = ${term("cell", texNum(op.of(X, Y)))}` };
    },

    likes: [
      {
        title: "A recipe card",
        text: "A recipe takes ingredients and gives one dish, and the card says exactly what to do with them. Write a new card and you have a new dish; write a new rule for two numbers and you have a new operation.",
      },
      {
        title: "A mileage chart",
        text: "The distance chart in a road atlas is a table of an operation: find one town's row and the other's column, and the box where they cross holds the answer. Every pair has its box, so nothing needs working out on the road.",
      },
    ],

    uses: [
      {
        title: "Parity bits",
        text: "Computers combine bits with exclusive or: $a \\oplus b$ is 1 when exactly one of $a$ and $b$ is 1, and 0 otherwise. Its table on $\\{0, 1\\}$ is closed, and it is addition mod 2. A parity bit is the exclusive or of all the data bits, so flipping any single bit changes it and the error shows.",
        tags: ["computing"],
        image: {
          src: xorParityImage,
          caption: "Exclusive or on the bits 0 and 1 gives a bit back: 1 when exactly one input is 1. The parity bit of 1011 is 1 ⊕ 0 ⊕ 1 ⊕ 1 = 1.",
          alt: "A two-by-two table for exclusive or with rows and columns 0 and 1 and entries 0, 1, 1, 0, beside the bits 1 0 1 1 and a gold parity bit 1.",
        },
      },
      {
        title: "Mixing paint by halves",
        text: "Mix equal amounts of two greys and the shade lands halfway: on a scale from 0 (white) to 100 (black), $a \\ast b = \\frac{a + b}{2}$. Shades 20 and 60 make 40. Mixing is closed, since the result is always a grey between the two, and the order the tins are poured makes no difference.",
        tags: ["art", "home"],
        image: {
          src: paintMixAverageImage,
          caption: "Equal parts of shade 20 and shade 60 make shade 40, halfway between: mixing is the operation a ∗ b = (a + b) ÷ 2.",
          alt: "Two paint tins of light and dark grey labelled 20 and 60 pour into a gold-rimmed tin labelled 40, above a scale from 0 to 100 with 40 marked halfway between 20 and 60.",
        },
      },
    ],
  };
});
