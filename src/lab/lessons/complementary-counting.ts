// Complementary counting. To count the rolls of two dice with at least one
// top face, count the rolls with none, a square of (n − 1)², and subtract
// from the total. The finished figure is the grid of rolls: the blue square
// that misses the top face, and the gold L that is left.

import { C, tint } from "../draw.ts";
import { lesson, term } from "../scene.ts";
import passwordAtLeastDigitImage from "../../images/password-at-least-digit.svg";
import pinRepeatedDigitImage from "../../images/pin-repeated-digit.svg";

const WANT = C.gold;
const NONE = C.blue;
const FIRST = C.cyan;
const SECOND = C.pink;

export default lesson((s) => {
  const n = s.slider({ label: "faces", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 2, max: 8, value: 6, step: 1 });

  return {
    idea: {
      title: "Counting the complement",
      text: "Of the $6 \\times 6 = 36$ ways two dice can land, the blue square of $5 \\times 5 = 25$ shows no six at all: one easy product. Every other outcome, the gold L, shows at least one six, so there are $36 - 25 = 11$, with no need to watch for the double six counted twice. When the outcomes wanted are messy and the rest are simple, count the rest and subtract: wanted equals total minus unwanted. With $k$ dice of $n$ faces the same subtraction gives $n^k - (n-1)^k$.",
    },

    draw(g) {
      const N = n.value;
      const size = Math.min(0.78, 6.2 / N);
      const x0 = -5.8;
      const y0 = 3.4;
      for (let i = 0; i < N; i++) {
        g.label({ x: x0 + (i + 0.5) * size, y: y0 + 0.35 }, String(i + 1), { color: FIRST, size: 13, bold: true });
        g.label({ x: x0 - 0.3, y: y0 - (i + 0.5) * size }, String(i + 1), { color: SECOND, size: 13, bold: true, align: "right" });
      }
      for (let i = 0; i < N; i++) {
        for (let j = 0; j < N; j++) {
          const top = i === N - 1 || j === N - 1;
          const color = top ? WANT : NONE;
          const p = { x: x0 + i * size, y: y0 - j * size };
          g.polygon([p, { x: p.x + size, y: p.y }, { x: p.x + size, y: p.y - size }, { x: p.x, y: p.y - size }], {
            color,
            fill: tint(color, top ? 0.3 : 0.18),
            width: 1.5,
            term: top ? "wanted" : "none",
          });
        }
      }
      g.label({ x: x0 + (N * size) / 2, y: y0 + 0.85 }, "first die", { color: FIRST, size: 13, bold: true });
      // Two short lines left of the row numbers, clear of them and of the stage edge.
      const mid = y0 - (N * size) / 2;
      g.label({ x: x0 - 0.75, y: mid + 0.17 }, "second", { color: SECOND, size: 13, bold: true, align: "right" });
      g.label({ x: x0 - 0.75, y: mid - 0.17 }, "die", { color: SECOND, size: 13, bold: true, align: "right" });

      const tx = 3.4;
      g.label({ x: tx, y: 2.4 }, `all outcomes: ${N}² = ${N * N}`, { color: C.ink, size: 17, bold: true, term: "total" });
      g.label({ x: tx, y: 1.5 }, `no ${N}: ${N - 1}² = ${(N - 1) ** 2}`, { color: NONE, size: 17, bold: true, term: "none" });
      g.label({ x: tx, y: -0.6 }, `at least one ${N}: ${2 * N - 1}`, { color: WANT, size: 21, bold: true, term: "wanted" });
    },

    readout() {
      const N = n.value;
      return [
        { label: "All outcomes", tex: `${N}^2 = ${term("total", `${N * N}`)}` },
        { label: "No top face", tex: `${N - 1}^2 = ${term("none", `${(N - 1) ** 2}`)}` },
      ];
    },

    key() {
      const N = n.value;
      return {
        label: "At least one top face",
        tex: `${N * N} - ${(N - 1) ** 2} = ${term("wanted", `${2 * N - 1}`)}`,
      };
    },

    likes: [
      {
        title: "Who is missing from class",
        text: "A teacher with 30 pupils does not count the ones who came in; she counts the 2 empty desks and says 28 are here. Counting the few you do not want and subtracting is quicker than counting the many you do.",
      },
      {
        title: "Every room but one",
        text: "Asked how many rooms in a house are not the kitchen, nobody lists them; they take the kitchen off the total. Complementary counting is the same move when the thing left out is easier to count than what is left.",
      },
    ],

    uses: [
      {
        title: "Passwords that need a digit",
        text: "Six characters from 26 lower-case letters and 10 digits give $36^6 = 2{,}176{,}782{,}336$ passwords. Those with no digit at all number $26^6 = 308{,}915{,}776$, so $36^6 - 26^6 = 1{,}867{,}866{,}560$ contain at least one digit. A rule demanding a digit removes only about one password in seven.",
        tags: ["computing"],
        image: {
          src: passwordAtLeastDigitImage,
          caption: "Six characters from 36: 36⁶ − 26⁶ = 1 867 866 560 passwords have at least one digit, about six in seven.",
          alt: "Six password boxes, one showing a gold digit, above a bar split into a small grey part, 26⁶, and a large gold part, at least one digit, over the line 36⁶ − 26⁶ = 1 867 866 560.",
        },
      },
      {
        title: "PINs with a repeated digit",
        text: "A 4-digit PIN can be any of $10^4 = 10{,}000$ codes. Counting those with a repeated digit directly means sorting out pairs, triples and two pairs, but those with four different digits are one product: $10 \\cdot 9 \\cdot 8 \\cdot 7 = 5040$. So $10{,}000 - 5040 = 4960$ PINs repeat a digit, almost exactly half, which is why a code like 3831 is nothing unusual.",
        tags: ["money"],
        image: {
          src: pinRepeatedDigitImage,
          caption: "Four digits: 10⁴ − 10·9·8·7 = 10 000 − 5040 = 4960 PINs repeat a digit, almost half.",
          alt: "Four PIN boxes showing 3 8 3 1 with both 3s in gold, above a bar split almost in half into all different, 10·9·8·7 = 5040, and a digit repeats, 4960, over the line 10⁴ − 5040 = 4960.",
        },
      },
    ],
  };
});
