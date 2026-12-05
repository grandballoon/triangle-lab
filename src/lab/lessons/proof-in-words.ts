// Proof in words. No list of examples covers every pair of odd numbers, but
// naming them 2a + 1 and 2b + 1 does: as dots, each odd number is pairs plus
// one, and the two leftover dots make one more pair. The finished figure
// shows the two odd numbers and their sum as dots, the leftovers paired up,
// beside the proof written out as numbered sentences.

import { C } from "../draw.ts";
import type { Vec } from "../geo.ts";
import { lesson } from "../scene.ts";
import handshakesOddCountImage from "../../images/handshakes-odd-count.svg";
import knightColourSwapImage from "../../images/knight-colour-swap.svg";

const M = C.cyan;
const N = C.pink;
const SPARE = C.gold;
const GAP = 0.34;
const R = 5;

const PROOF: [string, string][] = [
  ["1. Let m and n be odd.", C.ink],
  ["2. So m = 2a + 1 and n = 2b + 1,", C.ink],
  ["    for whole numbers a and b.", C.ink],
  ["3. Then m + n = 2a + 2b + 2", C.ink],
  ["    = 2(a + b + 1).", C.ink],
  ["4. a + b + 1 is whole,", C.ink],
  ["    so m + n is even.  ∎", SPARE],
];

export default lesson((s) => {
  // The sliders pick a and b; the odd numbers are 2a + 1 and 2b + 1.
  const odd = (v: number): string => String(2 * v + 1);
  const m = s.slider({ label: "first odd =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 0, max: 9, value: 3, step: 1, format: odd });
  const n = s.slider({ label: "second odd =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 0, max: 9, value: 2, step: 1, format: odd });

  return {
    idea: {
      title: "Odd plus odd is even",
      text: "Examples like $7 + 5 = 12$ make the claim believable, but no list of them covers every pair of odd numbers; letters do. Every odd number is $2a + 1$ for a whole number $a$: as dots, $a$ columns of two with one gold dot left over. Put two together and the pairs stay pairs while the two gold dots make one more pair, so $(2a + 1) + (2b + 1) = 2(a + b + 1)$, twice a whole number, which is even. Written out as sentences, each following from the ones before, that is a proof in words, and it covers every pair at once.",
    },

    draw(g) {
      const [a, b] = [m.value, n.value];
      const [mv, nv] = [2 * a + 1, 2 * b + 1];
      const x0 = -7.3;

      /** `pairs` columns of two dots from x, then one spare dot on top. */
      const dots = (x: number, y: number, pairs: number, color: string): void => {
        for (let i = 0; i < pairs; i++) {
          g.point({ x: x + i * GAP, y }, { color, r: R });
          g.point({ x: x + i * GAP, y: y - GAP }, { color, r: R });
        }
        g.point({ x: x + pairs * GAP, y }, { color: SPARE, r: R });
      };

      dots(x0, 3.4, a, M);
      g.label({ x: x0 - 0.2, y: 3.4 }, `${mv}`, { color: M, size: 16, bold: true, align: "right", dy: -6 });
      g.label({ x: x0 + a * GAP + 0.3, y: 3.4 }, `2·${a} + 1`, { color: M, size: 14, bold: true, align: "left", dy: -6 });
      dots(x0, 2.0, b, N);
      g.label({ x: x0 - 0.2, y: 2.0 }, `${nv}`, { color: N, size: 16, bold: true, align: "right", dy: -6 });
      g.label({ x: x0 + b * GAP + 0.3, y: 2.0 }, `2·${b} + 1`, { color: N, size: 14, bold: true, align: "left", dy: -6 });

      // The sum: m's pairs, n's pairs, then the two spares stood together as a pair.
      const y = -0.2;
      for (let i = 0; i < a; i++) {
        g.point({ x: x0 + i * GAP, y }, { color: M, r: R });
        g.point({ x: x0 + i * GAP, y: y - GAP }, { color: M, r: R });
      }
      for (let i = 0; i < b; i++) {
        g.point({ x: x0 + (a + i) * GAP, y }, { color: N, r: R });
        g.point({ x: x0 + (a + i) * GAP, y: y - GAP }, { color: N, r: R });
      }
      const last = x0 + (a + b) * GAP;
      g.point({ x: last, y }, { color: SPARE, r: R });
      g.point({ x: last, y: y - GAP }, { color: SPARE, r: R });
      g.polygon(
        [
          { x: last - 0.17, y: y + 0.17 },
          { x: last + 0.17, y: y + 0.17 },
          { x: last + 0.17, y: y - GAP - 0.17 },
          { x: last - 0.17, y: y - GAP - 0.17 },
        ],
        { color: SPARE, width: 2 },
      );
      g.label({ x: x0 - 0.2, y }, `${mv + nv}`, { color: C.ink, size: 16, bold: true, align: "right", dy: -6 });
      g.label({ x: x0, y: y - 0.9 }, `${a + b + 1} pairs, none left over: even`, { color: SPARE, size: 15, bold: true, align: "left" });

      // The proof, written out.
      const at: Vec = { x: 1.2, y: 3.6 };
      PROOF.forEach(([text, color], i) => {
        g.label({ x: at.x, y: at.y - i * 0.78 }, text, { color, size: 17, bold: true, align: "left" });
      });
    },

    readout() {
      const [a, b] = [m.value, n.value];
      const [mv, nv] = [2 * a + 1, 2 * b + 1];
      return [
        { label: "Named", tex: `${mv} = 2 \\cdot ${a} + 1, \\quad ${nv} = 2 \\cdot ${b} + 1` },
        { label: "Sum", tex: `${mv} + ${nv} = 2(${a} + ${b} + 1) = 2 \\cdot ${a + b + 1}`, tone: "good" },
      ];
    },

    likes: [
      {
        title: "Showing your working",
        text: "A teacher who sees only the answer cannot tell luck from understanding. Written working lets them check each line on its own, and a proof is working that leaves no line unexplained.",
      },
      {
        title: "Pairing up for a dance",
        text: "Two groups each have one person without a partner. Put the groups together and the two left-over people pair with each other, so everyone has a partner. That is the whole proof, told about people instead of dots.",
      },
    ],

    uses: [
      {
        title: "Handshakes at a party",
        text: "At any party, add up how many hands each guest shook. Every handshake is counted twice, once for each of the two people, so the total is twice the number of handshakes and is even. The even counts add to an even number, so the odd counts must too, and that takes an even number of them: the number of guests who shook an odd number of hands is always even.",
        tags: ["home"],
        image: {
          src: handshakesOddCountImage,
          caption: "Five handshakes among five guests: the counts add to 3 + 2 + 2 + 2 + 1 = 10 = 2 × 5, and 2 guests shook an odd number of hands.",
          alt: "Five circles for guests joined by five lines for handshakes, each circle showing how many hands that guest shook: 3, 2, 2, 2 and 1. The two odd counts, 3 and 1, are in gold, above the sum 3 + 2 + 2 + 2 + 1 = 10 = 2 × 5.",
        },
      },
      {
        title: "A knight changes colour",
        text: "A chess knight moves 2 squares one way and 1 the other, 3 in all, which is odd, so every move takes it to a square of the other colour. After an odd number of moves it is always on the other colour, so it can never return to its starting square in an odd number of moves. A proof settles this for every route at once.",
        tags: ["game-design"],
        image: {
          src: knightColourSwapImage,
          caption: "Each knight move covers 2 + 1 = 3 squares, an odd number, so it always lands on the other colour.",
          alt: "A chessboard corner with a knight and the eight squares it can reach, all of the opposite colour, one move drawn as a gold L of two squares and one square.",
        },
      },
    ],
  };
});
