// Odds against probability. A bag holds a favourable marbles and b others.
// The probability of drawing a favourable one compares part to whole,
// a/(a + b); the odds compare part to part, a : b in favour and b : a
// against. The finished figure is the bag and a bar of it split part to
// part, with the whole marked under it. Fair bets are expected-value's.

import { C, tint } from "../draw.ts";
import { fmt } from "../geo.ts";
import { gcd } from "../kit/integers.ts";
import { texFrac } from "../kit/probability.ts";
import { box } from "../kit/proportions.ts";
import { lesson, term } from "../scene.ts";
import cardHeartOddsImage from "../../images/card-heart-odds.svg";
import oddsAgainstImpliedImage from "../../images/odds-against-implied.svg";

const FOR = C.gold;
const AGAINST = C.cyan;

/** a : b in lowest terms. */
const ratio = (a: number, b: number): string => {
  const d = gcd(a, b) || 1;
  return `${a / d} : ${b / d}`;
};

export default lesson((s) => {
  const fav = s.slider({ label: "gold =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 1, max: 12, value: 1, step: 1 });
  const other = s.slider({ label: "blue =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 1, max: 12, value: 3, step: 1 });

  return {
    idea: {
      title: "Odds and probability",
      text: "A bag holds $a$ gold marbles and $b$ blue ones, and every marble is equally likely to be drawn. The probability of gold compares the gold part of the bar with the whole, $P(\\text{gold}) = \\frac{a}{a + b}$; the odds compare the two parts, $a : b$ in favour of gold and $b : a$ against. With 1 gold and 3 blue the probability is $\\frac{1}{4}$ and the odds are $1 : 3$ in favour, not $1 : 4$.",
    },

    draw(g) {
      const [a, b] = [fav.value, other.value];
      const n = a + b;
      // The bag, gold first.
      const perRow = 12;
      const r = 0.26;
      for (let i = 0; i < n; i++) {
        const [col, row] = [i % perRow, Math.floor(i / perRow)];
        const color = i < a ? FOR : AGAINST;
        g.circle({ x: -6.6 + col * 0.66, y: 3.9 - row * 0.66 }, r, { color, fill: tint(color, 0.6), width: 2 });
      }

      // A bar of the whole bag, split part to part.
      const [x0, x1, y0, h] = [-6.9, 6.9, 0.8, 0.8];
      const xa = x0 + (x1 - x0) * (a / n);
      box(g, { x: x0, y: y0 }, { x: xa, y: y0 + h }, { color: FOR, fill: tint(FOR, 0.45), width: 2, term: "gold" });
      box(g, { x: xa, y: y0 }, { x: x1, y: y0 + h }, { color: AGAINST, fill: tint(AGAINST, 0.35), width: 2, term: "blue" });
      g.label({ x: (x0 + xa) / 2, y: y0 + h / 2 }, String(a), { color: C.ink, size: 15, bold: true });
      g.label({ x: (xa + x1) / 2, y: y0 + h / 2 }, String(b), { color: C.ink, size: 15, bold: true });

      // The whole, under the bar.
      const y = y0 - 0.45;
      g.arrow({ x: 0, y }, { x: x0, y }, { color: C.ink, width: 2, term: "whole" });
      g.arrow({ x: 0, y }, { x: x1, y }, { color: C.ink, width: 2, term: "whole" });
      g.label({ x: 0, y }, `whole: ${n}`, { color: C.ink, size: 14, bold: true, dy: -16 });

      g.label({ x: 0, y: -1.5 }, `P(gold) = ${a} / ${n} = ${fmt(a / n, 3)}`, { color: C.ink, size: 18, bold: true });
      g.label({ x: 0, y: -2.3 }, `odds in favour  ${a} : ${b}`, { color: FOR, size: 18, bold: true });
      g.label({ x: 0, y: -3.1 }, `odds against  ${b} : ${a}`, { color: AGAINST, size: 18, bold: true });
    },

    readout() {
      const [a, b] = [fav.value, other.value];
      const n = a + b;
      return [
        { label: "Probability", tex: `P = \\frac{${a}}{${term("whole", `${a} + ${b}`)}} = ${texFrac(a, n)}` },
        { label: "Odds against", tex: `${b} : ${a}` },
        { label: "In lowest terms", tex: `${ratio(a, b)} \\text{ in favour}`, tone: "dim" },
      ];
    },

    key() {
      const [a, b] = [fav.value, other.value];
      return { label: "Odds in favour", tex: `${term("gold", `${a}`)} : ${term("blue", `${b}`)}` };
    },

    likes: [
      {
        title: "A team's record",
        text: "A team that has won 3 games and lost 1 has a win-to-loss ratio of $3 : 1$, but it has won $\\frac{3}{4}$ of its games, not $\\frac{3}{1}$. Odds are like the record, part to part; probability is like the share won, part to whole.",
      },
      {
        title: "Mixing paint",
        text: "Paint mixed 1 part red to 3 parts white is a quarter red. The recipe $1 : 3$ is a ratio of parts, like odds; the fraction of the can that is red, $\\frac{1}{4}$, is like a probability.",
      },
    ],

    uses: [
      {
        title: "Odds at the racetrack",
        text: "Racing odds are quoted against: a horse at $4 : 1$ wins 4 for each 1 staked, and the stake comes back too. Read as a probability, $4 : 1$ against means $\\frac{1}{1 + 4} = \\frac{1}{5}$, a 20% chance. The probabilities read from all the horses in a race add to more than 1, and that excess is the bookmaker's margin.",
        tags: ["sport", "money"],
        image: {
          src: oddsAgainstImpliedImage,
          caption: "Odds of 4 : 1 against: 1 chance to win for every 4 to lose, a probability of 1/5 = 20%.",
          alt: "A row of five boxes, one gold labelled win and four grey labelled lose, under the heading 4 : 1 against, with the line 1 / (1 + 4) = 20%.",
        },
      },
      {
        title: "Drawing a heart",
        text: "A shuffled pack of 52 cards has 13 hearts and 39 other cards. The probability of drawing a heart is $\\frac{13}{52} = \\frac{1}{4}$, and the odds are $13 : 39 = 1 : 3$ in favour, or $3 : 1$ against.",
        tags: ["game-design"],
        image: {
          src: cardHeartOddsImage,
          caption: "13 hearts and 39 other cards: probability 13/52 = 1/4, odds 13 : 39 = 1 : 3 in favour.",
          alt: "Four rows of 13 small cards, one row of hearts in gold and three rows in grey, with the lines P = 13/52 = 1/4 and odds 13 : 39 = 1 : 3.",
        },
      },
    ],
  };
});
