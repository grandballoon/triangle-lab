// Expected value. The expected value is each outcome times its probability,
// summed: the balance point of the outcomes weighted by their chances. The
// finished figure is a game drawn as a beam, a weight for losing the stake
// and one for winning the prize, balanced on a fulcrum at E. A game is fair
// when E is 0. That expectations add is its own lesson, expectations-add.

import { C, tint, type Draw } from "../draw.ts";
import { fmt, type Vec } from "../geo.ts";
import { box } from "../kit/proportions.ts";
import { lesson, term } from "../scene.ts";
import fourthDownChoiceImage from "../../images/fourth-down-choice.svg";
import insuranceExpectedClaimImage from "../../images/insurance-expected-claim.svg";

const MEAN = C.gold;
const WIN = C.green;
const LOSE = C.red;

/** A balance point under a beam at `y`. */
function fulcrum(g: Draw, x: number, y: number, text: string): void {
  const tip: Vec = { x, y: y - 0.02 };
  g.polygon([tip, { x: x - 0.32, y: y - 0.6 }, { x: x + 0.32, y: y - 0.6 }], { color: MEAN, fill: tint(MEAN, 0.5), width: 2, term: "expected" });
  g.label({ x, y: y - 0.6 }, text, { color: MEAN, size: 14, bold: true, dy: -14 });
}

export default lesson((s) => {
  const p = s.slider({ label: "win chance", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 0.05, max: 0.95, value: 0.25, step: 0.05, format: (v) => fmt(v, 2) });
  const prize = s.slider({ label: "prize", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 0, max: 9, value: 2, step: 0.5, format: (v) => fmt(v, 1) });

  return {
    idea: {
      title: "The balance point of a game",
      text: "The expected value of a random quantity is each value times its probability, all added: $E = \\sum x \\cdot P(x)$. In a game that pays the prize $W$ with probability $p$ and otherwise loses a stake of 1, $E = pW - (1 - p)$: the point where weights of $p$ at $W$ and $1 - p$ at $-1$ balance, the gold fulcrum. No single game ends at $E$, but over many games the average result settles there, and a game whose expected value is 0 is fair.",
    },

    draw(g) {
      // The game: lose 1 or win the prize, weights by chance.
      const [P, W] = [p.value, prize.value];
      const E = P * W - (1 - P);
      const [lo, hi] = [-1, 9];
      const x0 = -6.6;
      const per = 13.2 / (hi - lo);
      const xOf = (v: number): number => x0 + (v - lo) * per;
      const y = -1.0;
      g.segment({ x: xOf(lo) - 0.2, y }, { x: xOf(hi) + 0.2, y }, { color: C.ink, width: 3 });
      for (let v = lo; v <= hi; v++) {
        g.segment({ x: xOf(v), y: y - 0.12 }, { x: xOf(v), y: y + 0.12 }, { color: C.dim, width: 1.5 });
        g.label({ x: xOf(v), y }, String(v).replace("-", "−"), { color: C.dim, size: 12, dy: -18 });
      }
      const weight = (v: number, chance: number, color: string, name: string, term: string): void => {
        const h = chance * 3.6;
        box(g, { x: xOf(v) - 0.32, y }, { x: xOf(v) + 0.32, y: y + h }, { color, fill: tint(color, 0.5), width: 2, term });
        g.label({ x: xOf(v), y: y + h }, name, { color, size: 13, bold: true, dy: 12 });
      };
      weight(-1, 1 - P, LOSE, `lose 1: ${fmt(1 - P, 2)}`, "lose");
      weight(W, P, WIN, `win ${fmt(W, 1)}: ${fmt(P, 2)}`, "win");
      fulcrum(g, xOf(E), y - 0.55, `E = ${fmt(E, 3)}`);

      const verdict = Math.abs(E) < 1e-9 ? "fair" : E < 0 ? "loses on average" : "wins on average";
      g.label({ x: 0, y: 4.2 }, `this game ${verdict}`, { color: Math.abs(E) < 1e-9 ? MEAN : E < 0 ? LOSE : WIN, size: 17, bold: true });
    },

    readout() {
      const [P, W] = [p.value, prize.value];
      return [{ label: "Weights", tex: `${term("win", fmt(P, 2))} \\text{ at } ${fmt(W, 1)}, \\quad ${term("lose", fmt(1 - P, 2))} \\text{ at } -1` }];
    },

    key() {
      const [P, W] = [p.value, prize.value];
      const E = P * W - (1 - P);
      return { label: "Expected value", tex: `E = ${fmt(P, 2)} \\cdot ${fmt(W, 1)} - ${fmt(1 - P, 2)} \\cdot 1 = ${term("expected", fmt(E, 3))}` };
    },

    likes: [
      {
        title: "Points per turn",
        text: "A player who scores 0, 2 or 10 on a turn, 10 only once in five turns, can work out a typical haul over many turns without playing them: the scores weighted by how often they come. One turn is never exactly average, but a long game is.",
      },
      {
        title: "A seesaw",
        text: "A heavy child near the middle balances a light child far out. Expected value is that balance point, with probabilities for weights: a large prize at a small chance can balance a small loss at a large chance.",
      },
    ],

    uses: [
      {
        title: "Pricing insurance",
        text: "If a house has a 1 in 200 chance a year of a claim of 30000, the expected claim is $\\frac{1}{200} \\times 30000 = 150$ a year. An insurer covering many houses pays out close to 150 each on average, so it must charge more than that to cover its costs.",
        tags: ["money", "home"],
        image: {
          src: insuranceExpectedClaimImage,
          caption: "A 1 in 200 chance of a 30000 claim is an expected claim of 30000 ÷ 200 = 150 a year.",
          alt: "A grid of 200 small houses, one in gold marked claim 30000, beside the line 1/200 × 30000 = 150 a year.",
        },
      },
      {
        title: "Going for it on fourth down",
        text: "A football coach can kick a field goal worth 3 points that succeeds 90% of the time, or try for a touchdown worth 7 that succeeds half the time. The expected points are $0.9 \\times 3 = 2.7$ and $0.5 \\times 7 = 3.5$, so on average going for the touchdown is worth more.",
        tags: ["sport"],
        image: {
          src: fourthDownChoiceImage,
          caption: "A field goal: 0.9 × 3 = 2.7 expected points; going for a touchdown: 0.5 × 7 = 3.5.",
          alt: "Two options side by side, a goal post labelled 0.9 × 3 = 2.7 and an end zone labelled 0.5 × 7 = 3.5 in gold.",
        },
      },
    ],
  };
});
