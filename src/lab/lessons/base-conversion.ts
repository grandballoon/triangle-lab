// Converting to base b by repeated division. Divide n by b: the remainder is
// the ones digit and the quotient counts the bundles. Divide that by b for
// the next digit, and carry on until the quotient is 0. The finished figure
// is the whole ladder of divisions, its remainders in gold, read upward.

import { C } from "../draw.ts";
import { digits } from "../kit/integers.ts";
import { sup } from "../kit/powers.ts";
import { lesson, term } from "../scene.ts";
import stopwatchRemaindersUpwardImage from "../../images/stopwatch-remainders-upward.svg";
import printingDecimalDigitsImage from "../../images/printing-decimal-digits.svg";

const DIGIT = C.gold;

/** Each division of the ladder: [dividend, quotient, remainder], ones digit first. */
function ladder(n: number, b: number): [number, number, number][] {
  const rows: [number, number, number][] = [];
  let m = n;
  do {
    rows.push([m, Math.floor(m / b), m % b]);
    m = Math.floor(m / b);
  } while (m > 0);
  return rows;
}

export default lesson((s) => {
  const n = s.slider({ label: "n =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 0, max: 200, value: 13, step: 1 });
  const b = s.slider({ label: "base", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 2, max: 10, value: 2, step: 1 });

  return {
    idea: {
      title: "Converting by repeated division",
      text: "Divide $n$ by the base $b$: the remainder is the ones digit, since it is what will not bundle, and the quotient counts the bundles. Dividing that by $b$ gives the next digit, and so on until the quotient is 0, so the gold remainders are the digits from right to left, read upward. For 13 in base 2: $13 = 6 \\cdot 2 + 1$, $6 = 3 \\cdot 2 + 0$, $3 = 1 \\cdot 2 + 1$ and $1 = 0 \\cdot 2 + 1$, so $13 = 1101_2$.",
    },

    draw(g) {
      const [N, B] = [n.value, b.value];
      const rows = ladder(N, B);
      const gap = Math.min(0.9, 7.4 / rows.length);
      rows.forEach(([v, q, r], i) => {
        const y = 3.6 - i * gap;
        g.label({ x: -1, y }, `${v} = ${q} × ${B} + `, { color: C.ink, size: 17, align: "right" });
        g.label({ x: -0.8, y }, String(r), { color: DIGIT, size: 19, bold: true, align: "left", term: "digits" });
        g.label({ x: 0.4, y }, i === 0 ? "ones digit" : `${B}${sup(i)}s digit`, { color: C.dim, size: 13, align: "left" });
      });
      g.arrow({ x: 4.4, y: 3.6 - (rows.length - 1) * gap }, { x: 4.4, y: 3.6 }, { color: DIGIT, width: 2 });
      g.label({ x: 4.7, y: 3.6 - ((rows.length - 1) * gap) / 2 }, "read upward", { color: DIGIT, size: 13, bold: true, align: "left" });
    },

    readout() {
      const [N, B] = [n.value, b.value];
      return [{ label: "Divisions", tex: `${ladder(N, B).length}`, tone: "dim" }];
    },

    key() {
      const [N, B] = [n.value, b.value];
      return { label: `In base ${B}`, tex: `${N} = ${term("digits", digits(N, B).join(""))}_{${B}}`, tone: "good" };
    },

    likes: [
      {
        title: "Making change",
        text: "Paying 73 cents in 25-cent coins, then 5-cent coins, then cents means dividing and keeping the remainder at each stage: 2 quarters leave 23, 4 nickels leave 3, and 3 cents finish it. Converting to a base does the same with bundles of one size.",
      },
      {
        title: "Packing eggs",
        text: "Packing 150 eggs into cartons of 12 fills 12 cartons with 6 eggs over, and the 12 cartons fill 1 crate of 12 cartons with none over. The leftovers, read from the crate down, are 1, 0 and 6: 150 written in base 12.",
      },
    ],

    uses: [
      {
        title: "Seconds on a stopwatch",
        text: "A stopwatch turns 3725 seconds into hours, minutes and seconds by repeated division by 60: $3725 = 62 \\cdot 60 + 5$ and $62 = 1 \\cdot 60 + 2$. Reading the remainders upward gives 1:02:05.",
        tags: ["sport"],
        image: {
          src: stopwatchRemaindersUpwardImage,
          caption: "A stopwatch reading 1:02:05 beside the divisions 3725 ÷ 60 = 62 r 5, 62 ÷ 60 = 1 r 2 and 1 ÷ 60 = 0 r 1, read upward through their remainders.",
          alt: "A stopwatch showing 1:02:05 in gold, beside three division lines whose gold remainders 5, 2 and 1 have a dashed gold arrow pointing up through them.",
        },
      },
      {
        title: "Printing a number",
        text: "A computer keeps numbers in binary, so to print 77 on screen it divides by 10 and keeps the remainders, $77 = 7 \\cdot 10 + 7$ and $7 = 0 \\cdot 10 + 7$, to find the decimal digits 7 and 7. To show it in binary instead it divides by 2, and gets 1001101.",
        tags: ["computing"],
        image: {
          src: printingDecimalDigitsImage,
          caption: "A computer storing 1001101 divides by 10 twice, 77 ÷ 10 = 7 r 7 and 7 ÷ 10 = 0 r 7, and the remainders are the digits it prints.",
          alt: "A monitor showing 77 in gold, labelled stored as 1001101, beside the divisions 77 ÷ 10 = 7 r 7 and 7 ÷ 10 = 0 r 7 with a gold arrow up through the remainders.",
        },
      },
    ],
  };
});
