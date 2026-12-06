// Multiplying probabilities. A unit square stands for every outcome, with
// area as probability. An event A takes a strip of width p; an independent
// event B cuts every column at the same height q, so A and B together take a
// rectangle of area pq, and neither happening the corner (1 − p)(1 − q). The
// finished figure is the square cut into those four pieces. When the second
// chance depends on the first is its own lesson, dependent-events.

import { C, tint, type Draw } from "../draw.ts";
import { fmt, type Vec } from "../geo.ts";
import { box } from "../kit/proportions.ts";
import { lesson, term } from "../scene.ts";
import backupPumpFailureImage from "../../images/backup-pump-failure.svg";
import fourRollsNoSixImage from "../../images/four-rolls-no-six.svg";

const A = C.cyan;
const B = C.pink;
const BOTH = C.gold;
const NONE = C.violet;

const O: Vec = { x: -7.2, y: -2.6 };
const SIDE = 5.6;

const at = (u: number, v: number): Vec => ({ x: O.x + u * SIDE, y: O.y + v * SIDE });

/** The part of the unit square from (u0, v0) to (u1, v1). */
function piece(g: Draw, u0: number, v0: number, u1: number, v1: number, color: string, name: string, term?: string): void {
  if (u1 - u0 < 1e-9 || v1 - v0 < 1e-9) return;
  box(g, at(u0, v0), at(u1, v1), { color, fill: tint(color, 0.4), width: 2, term });
  if ((u1 - u0) * SIDE > 1.2 && (v1 - v0) * SIDE > 0.5) {
    g.label(at((u0 + u1) / 2, (v0 + v1) / 2), name, { color: C.ink, size: 14, bold: true });
  }
}

export default lesson((s) => {
  const p = s.slider({ label: "P(A) =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 0, max: 1, value: 0.5, step: 0.05, format: (v) => fmt(v, 2) });
  const q = s.slider({ label: "P(B) =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 0, max: 1, value: 0.4, step: 0.05, format: (v) => fmt(v, 2) });

  return {
    idea: {
      title: "Independent events multiply",
      text: "Let a unit square stand for every possible outcome, so that the probability of an event is the area it covers: $A$ takes a column of width $p$, and $B$ a band of height $q$. Events are independent when one happening does not change the chance of the other, so $B$ takes the same share $q$ of every column, and $A$ and $B$ together fill the gold $p \\times q$ rectangle: $P(A \\text{ and } B) = P(A) \\cdot P(B)$. The same rule gives the violet corner where neither happens, $(1 - p)(1 - q)$.",
    },

    draw(g) {
      const [P, Q] = [p.value, q.value];
      box(g, at(0, 0), at(1, 1), { color: C.dim, width: 2 });
      g.label(at(0, 0), "0", { color: C.dim, size: 12, dy: -14 });
      g.label(at(1, 0), "1", { color: C.dim, size: 12, dy: -14 });
      g.label(at(0, 1), "1", { color: C.dim, size: 12, dx: -12 });

      // A by columns, B by rows.
      piece(g, 0, 0, P, Q, BOTH, "A and B", "both");
      piece(g, 0, Q, P, 1, A, "A only");
      piece(g, P, 0, 1, Q, B, "B only");
      piece(g, P, Q, 1, 1, NONE, "neither", "neither");
      g.label(at(P / 2, 0), `p = ${fmt(P, 2)}`, { color: A, size: 13, bold: true, dy: -28, term: "p" });
      g.label(at(1, Q / 2), `q = ${fmt(Q, 2)}`, { color: B, size: 13, bold: true, dx: 10, align: "left", term: "q" });

      const note = (row: number, text: string, color: string): void => {
        g.label({ x: -0.2, y: 3.4 - row * 0.8 }, text, { color, size: 17, bold: true, align: "left" });
      };
      note(0, `A and B: ${fmt(P, 2)} × ${fmt(Q, 2)} = ${fmt(P * Q, 4)}`, BOTH);
      note(1, "B takes the same share of each column", C.dim);
    },

    readout() {
      const [P, Q] = [p.value, q.value];
      return [
        { label: "Neither", tex: `(1 - ${fmt(P, 2)})(1 - ${fmt(Q, 2)}) = ${term("neither", fmt((1 - P) * (1 - Q), 4))}` },
      ];
    },

    key() {
      const [P, Q] = [p.value, q.value];
      return {
        label: "Both",
        tex: `P(A \\text{ and } B) = ${term("p", fmt(P, 2))} \\cdot ${term("q", fmt(Q, 2))} = ${term("both", fmt(P * Q, 4))}`,
        tone: "good",
      };
    },

    likes: [
      {
        title: "Two traffic lights",
        text: "If one light is green half the time and the next, timed on its own, is green 40% of the time, you meet both green on 20% of trips. If the lights are timed together, the second chance depends on the first and the plain product no longer applies.",
      },
      {
        title: "A coin and a die",
        text: "Flip a coin and roll a die. Half the time the coin lands heads, and whichever way it lands the die shows 6 one time in six, so heads with a 6 happens one time in twelve: $\\frac{1}{2} \\cdot \\frac{1}{6} = \\frac{1}{12}$.",
      },
    ],

    uses: [
      {
        title: "A backup pump",
        text: "A sump with two pumps, each failing on a given day with probability 0.01 and independently of the other, floods only when both fail: $0.01 \\times 0.01 = 0.0001$, once in 10000 days rather than once in 100. The product holds only if the failures are independent; a shared power supply would make them fail together.",
        tags: ["plumbing", "machines"],
        image: {
          src: backupPumpFailureImage,
          caption: "Two independent pumps, each failing with probability 0.01, both fail with probability 0.01 × 0.01 = 0.0001.",
          alt: "Two pumps side by side in a sump, each labelled fails 0.01, joined by a gold line to the result both fail 0.0001, one day in 10000.",
        },
      },
      {
        title: "A gambler's old question",
        text: "A seventeenth-century gambler bet on at least one 6 in four rolls of a die. No 6 in a roll has probability $\\frac{5}{6}$, the rolls are independent, so no 6 in four has probability $\\left(\\frac{5}{6}\\right)^4 = \\frac{625}{1296}$, and at least one has $1 - \\frac{625}{1296} = \\frac{671}{1296} \\approx 0.518$: a bet that wins slightly more often than it loses.",
        tags: ["game-design", "money"],
        image: {
          src: fourRollsNoSixImage,
          caption: "At least one 6 in four rolls: 1 − (5/6)⁴ = 671/1296, about 0.518.",
          alt: "Four dice in a row, each labelled no six 5/6, with the line (5/6)⁴ = 625/1296 and the gold result 1 − 625/1296 ≈ 0.518.",
        },
      },
    ],
  };
});
