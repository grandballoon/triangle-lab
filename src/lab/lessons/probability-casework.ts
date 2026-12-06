// Casework. Split the outcomes of an event into cases that do not overlap,
// count or weigh each case, and add. On the grid of two dice: the first die
// beating the second, by the first die's value; a prime sum, by the sum; an
// even product, by whether the first die is even. The finished figure colours
// the grid by case beside the count for each. Cases with different
// probabilities are their own lesson, weighted-cases.

import { C, type Draw } from "../draw.ts";
import { cellAt, diceGrid, texFracReduced, type DiceGrid } from "../kit/probability.ts";
import { lesson, term } from "../scene.ts";
import bestOfThreeCasesImage from "../../images/best-of-three-cases.svg";

const CASE_COLORS = [C.cyan, C.pink, C.violet, C.green, C.orange];
const GOLD = C.gold;

const GRID: DiceGrid = { origin: { x: -7.2, y: -2.6 }, cell: 0.85 };

interface Case {
  name: string;
  holds: (a: number, b: number) => boolean;
}

interface Event {
  name: string;
  cases: Case[];
}

const EVENTS: Record<string, Event> = {
  "first beats second": {
    name: "first > second",
    cases: [2, 3, 4, 5, 6].map((k) => ({ name: `first is ${k}`, holds: (a: number, b: number) => a === k && b < k })),
  },
  "prime sum": {
    name: "sum is prime",
    cases: [2, 3, 5, 7, 11].map((p) => ({ name: `sum is ${p}`, holds: (a: number, b: number) => a + b === p })),
  },
  "even product": {
    name: "product is even",
    cases: [
      { name: "first even", holds: (a: number) => a % 2 === 0 },
      { name: "first odd, second even", holds: (a: number, b: number) => a % 2 === 1 && b % 2 === 0 },
    ],
  },
};

const countOf = (c: Case): number => {
  let n = 0;
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (c.holds(a, b)) n++;
  return n;
};

export default lesson((s) => {
  const which = s.choice("Event", Object.keys(EVENTS) as (keyof typeof EVENTS)[], "first beats second");

  const note = (g: Draw, row: number, text: string, color: string): void => {
    g.label({ x: -1.0, y: 3.4 - row * 0.72 }, text, { color, size: 16, bold: true, align: "left" });
  };

  return {
    idea: {
      title: "Adding cases",
      text: "To count the outcomes in an event, split them into cases that do not overlap and between them cover the event, one colour for each case. Because no outcome is in two cases, the counts add: for the first die beating the second, split by what the first die shows, $1 + 2 + 3 + 4 + 5 = 15$ of the 36 outcomes, so the probability is $\\frac{15}{36} = \\frac{5}{12}$. Cases that overlapped would count the shared outcomes twice, which is why an even product splits into first die even, and first die odd with the second even.",
    },

    draw(g) {
      const ev = EVENTS[which.value];
      diceGrid(
        g,
        GRID,
        (a, b) => {
          const i = ev.cases.findIndex((c) => c.holds(a, b));
          return i < 0 ? null : CASE_COLORS[i % CASE_COLORS.length];
        },
        { text: (a, b) => (which.value === "even product" ? String(a * b) : which.value === "prime sum" ? String(a + b) : "") },
      );
      // The cells in the event, marked for the total they add up to.
      for (let a = 1; a <= 6; a++)
        for (let b = 1; b <= 6; b++) {
          if (!ev.cases.some((c) => c.holds(a, b))) continue;
          const c = cellAt(GRID, a, b);
          g.circle({ x: c.x + 0.26, y: c.y + 0.26 }, 0.07, { color: GOLD, fill: GOLD, stroke: null, term: "total" });
        }
      g.label({ x: -1.0, y: 4.2 }, ev.name, { color: C.ink, size: 17, bold: true, align: "left" });
      const counts = ev.cases.map(countOf);
      ev.cases.forEach((c, i) => note(g, i, `${c.name}: ${counts[i]}`, CASE_COLORS[i % CASE_COLORS.length]));
      const total = counts.reduce((a, b) => a + b, 0);
      note(g, ev.cases.length, `${counts.join(" + ")} = ${total} of 36`, GOLD);
    },

    readout() {
      const counts = EVENTS[which.value].cases.map(countOf);
      const total = counts.reduce((a, b) => a + b, 0);
      return [
        { label: "Cases", tex: `${counts.join(" + ")} = ${term("total", `${total}`)}` },
        { label: "Probability", tex: `P = ${texFracReduced(total, 36)}`, tone: "good" },
      ];
    },

    likes: [
      {
        title: "Sorting laundry",
        text: "Sort a basket into whites, colours and darks, with every item in exactly one pile, and the item count is the sum of the piles. Put a striped shirt in two piles and the total comes out one too many.",
      },
      {
        title: "Counting a crowd by gates",
        text: "A stadium with four gates counts the crowd by adding the four turnstile totals. Every fan comes in through exactly one gate, so nobody is missed and nobody is counted twice.",
      },
    ],

    uses: [
      {
        title: "Winning a best of three",
        text: "A player who wins each game with probability 0.6, independently, wins a best-of-three match in three cases: win, win; win, lose, win; or lose, win, win. They add to $0.36 + 0.144 + 0.144 = 0.648$, so the stronger player's edge grows over a match.",
        tags: ["sport"],
        image: {
          src: bestOfThreeCasesImage,
          caption: "Winning a best of three at 0.6 a game: WW 0.36, WLW 0.144 and LWW 0.144, 0.648 in all.",
          alt: "Three rows of game results, W W, W L W and L W W, with their probabilities 0.36, 0.144 and 0.144, and a gold total of 0.648.",
        },
      },
    ],
  };
});
