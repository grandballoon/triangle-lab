// Probability as favourable over possible. When every outcome is equally
// likely, the probability of an event is the number of outcomes in it over
// the number of outcomes. Two dice have 36 equally likely ordered outcomes,
// so their sums are not equally likely. The finished figure is the grid of
// pairs with those making the chosen sum in gold, beside bars of the ways to
// make every sum.

import { C, tint } from "../draw.ts";
import { cellAt, diceGrid, texFracReduced, waysToSum, type DiceGrid } from "../kit/probability.ts";
import { box } from "../kit/proportions.ts";
import { lesson, term } from "../scene.ts";
import raffleTicketChanceImage from "../../images/raffle-ticket-chance.svg";
import twoDiceSumCountsImage from "../../images/two-dice-sum-counts.svg";

const HIT = C.gold;
const BAR = C.violet;

const GRID: DiceGrid = { origin: { x: -7.2, y: -2.6 }, cell: 0.85 };

export default lesson((s) => {
  const sum = s.slider({ label: "sum =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 2, max: 12, value: 7, step: 1 });

  return {
    idea: {
      title: "Favourable over possible",
      text: "When every outcome is equally likely, the probability of an event is the number of outcomes in it over the number of outcomes. Two dice, told apart as first and second, land in 36 equally likely pairs, and the gold cells are the pairs that make the chosen sum: 6 of them make 7, so $P(7) = \\frac{6}{36} = \\frac{1}{6}$. The 11 sums are not equally likely, as the bars show: only $(1, 1)$ makes 2, so $P(2) = \\frac{1}{36}$, not $\\frac{1}{11}$.",
    },

    draw(g) {
      const S = sum.value;
      const ways = waysToSum(S);
      diceGrid(g, GRID, (a, b) => (a + b === S ? HIT : null), { text: (a, b) => String(a + b) });
      for (let a = 1; a <= 6; a++) {
        const b = S - a;
        if (b >= 1 && b <= 6) g.circle(cellAt(GRID, a, b), 0.36, { color: HIT, width: 2, term: "ways" });
      }

      // The ways to make each sum, out of 36, the chosen one in gold.
      const [x0, y0, w, per] = [-0.2, -2.6, 0.7, 0.62];
      for (let t = 2; t <= 12; t++) {
        const x = x0 + (t - 2) * w;
        const color = t === S ? HIT : BAR;
        box(g, { x: x + 0.08, y: y0 }, { x: x + w - 0.08, y: y0 + waysToSum(t) * per }, { color, fill: tint(color, 0.35), width: 1.5 });
        g.label({ x: x + w / 2, y: y0 }, String(t), { color: t === S ? HIT : C.dim, size: 12, bold: true, dy: -14 });
        g.label({ x: x + w / 2, y: y0 + waysToSum(t) * per }, String(waysToSum(t)), { color: t === S ? HIT : C.dim, size: 12, bold: true, dy: 10 });
      }
      g.label({ x: x0, y: 2.6 }, `sum ${S}: ${ways} of 36 pairs`, { color: HIT, size: 18, bold: true, align: "left", term: "ways" });
      g.label({ x: x0, y: 1.9 }, "ways to make each sum", { color: C.dim, size: 13, bold: true, align: "left" });
    },

    readout() {
      const S = sum.value;
      return [
        { label: "Probability", tex: "P(E) = \\frac{\\text{outcomes in } E}{\\text{all outcomes}}" },
        { label: "In lowest terms", tex: `P(${S}) = ${texFracReduced(waysToSum(S), 36)}`, tone: "dim" },
      ];
    },

    key() {
      const S = sum.value;
      return { label: `Sum ${S}`, tex: `P(${S}) = \\frac{${term("ways", `${waysToSum(S)}`)}}{36}` };
    },

    likes: [
      {
        title: "Drawing a name from a hat",
        text: "With 20 names in a hat and yours on 1 slip, your chance is $\\frac{1}{20}$; put your name on 3 slips and it is $\\frac{3}{20}$. The slips are the equally likely outcomes, and yours are the favourable ones.",
      },
      {
        title: "A shuffled playlist",
        text: "A playlist of 12 songs, 4 of them by one band, picks the first song at random. Each song is equally likely to come first, so the chance it is by that band is $\\frac{4}{12} = \\frac{1}{3}$.",
      },
    ],

    uses: [
      {
        title: "Why 7 comes up most",
        text: "Board games that move by the sum of two dice rely on 7 being the commonest roll: 6 of the 36 pairs make it, against 1 each for 2 and 12. A designer who puts the most valuable square or resource on 7, and the rarest on 2 and 12, is pricing them by these counts.",
        tags: ["game-design"],
        image: {
          src: twoDiceSumCountsImage,
          caption: "Of the 36 ways two dice can land, 6 make a sum of 7 and only 1 each makes 2 or 12.",
          alt: "A bar chart of the number of ways to roll each sum from 2 to 12 with two dice, rising 1, 2, 3, 4, 5 to a gold bar of 6 at 7 and falling back to 1 at 12.",
        },
      },
      {
        title: "Raffle tickets",
        text: "In a raffle of 200 tickets drawn fairly, each ticket is an equally likely outcome. Buying 5 of them gives a chance of $\\frac{5}{200} = \\frac{1}{40}$ of winning: favourable tickets over all tickets.",
        tags: ["money"],
        image: {
          src: raffleTicketChanceImage,
          caption: "5 tickets out of 200: a 1 in 40 chance of winning the draw.",
          alt: "A grid of 200 small raffle tickets in grey with 5 of them in gold, beside the line 5 / 200 = 1 / 40.",
        },
      },
    ],
  };
});
