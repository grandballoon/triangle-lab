// Divisibility tricks. Write a four-digit number as its digits times
// powers of ten. Ten is a multiple of 2 and 5, a hundred of 4 and a
// thousand of 8, so the last digits decide those; each power of ten is one
// more than a multiple of 9, so the digit sum decides 3 and 9; and they
// alternate round multiples of 11, so the alternating sum decides 11. The
// finished figure shows the test picked, with every divisor it decides.

import { C, tint } from "../draw.ts";
import { box } from "../kit/proportions.ts";
import { lesson, type Idea, type Readout } from "../scene.ts";
import barcodeCheckDigitImage from "../../images/barcode-check-digit.svg";
import chairsRowsNineImage from "../../images/chairs-rows-nine.svg";

const DIGIT = C.ink;
const KEY = C.gold;
const YES = C.green;
const NO = C.red;
const PLACES = ["1000s", "100s", "10s", "1s"];

/** One divisor's test: the part of the number that decides it, and what that part is called. */
type Rule = { d: number; part: number; name: string };

const TESTS = ["last digits", "digit sum", "alternating sum"] as const;
type Test = (typeof TESTS)[number];

/** What each test says, as a finished fact about the figure. */
const SAYS: Record<Test, string> = {
  "last digits":
    "Since 10 is a multiple of 2, 5 and 10, every place but the ones is too, so the last digit decides them. A hundred is a multiple of 4, so the last two digits decide 4, and a thousand is a multiple of 8, so the last three decide 8: the lit boxes.",
  "digit sum":
    "Each power of ten is one more than a multiple of 9, $10 = 9 + 1$, $100 = 99 + 1$, $1000 = 999 + 1$, so a number differs from the sum of its digits by a multiple of 9. A number is divisible by 9, or by 3, exactly when its digit sum is: $1 + 2 + 3 + 3 = 9$, so $9 \\mid 1233$.",
  "alternating sum":
    "Powers of ten are alternately one less and one more than multiples of 11, $10 = 11 - 1$, $100 = 99 + 1$, $1000 = 1001 - 1$, so adding and subtracting the digits in turn from the right, the signs under the boxes, leaves a multiple of 11 out. A number is divisible by 11 exactly when that alternating sum is: for 1232, $2 - 3 + 2 - 1 = 0$, and $1232 = 11 \\cdot 112$.",
};

export default lesson((s) => {
  const test = s.choice("Test", TESTS);
  const sliders = PLACES.map((label, i) =>
    s.slider({ label, at: { x: -7.6 + i * 3.8, y: -4.3 }, width: 2.8, min: 0, max: 9, value: [1, 2, 3, 3][i], step: 1 }),
  );
  const read = (): number[] => sliders.map((d) => d.value);

  const idea = (): Idea => ({
    title: "Divisibility at a glance",
    text: `A number is its digits times powers of ten, $1233 = 1 \\cdot 1000 + 2 \\cdot 100 + 3 \\cdot 10 + 3$, so what each power of ten leaves over decides a test. ${SAYS[test.value]}`,
  });

  return {
    idea,

    draw(g) {
      const ds = read();
      const n = ds.reduce((acc, d) => acc * 10 + d, 0);
      const which = test.value;

      // The digits in boxes across the top, the deciding ones lit.
      const cw = 1.3;
      const x0 = -2 * cw;
      const lit = (i: number): boolean => (which === "last digits" ? i >= 1 : true);
      ds.forEach((d, i) => {
        const lo = { x: x0 + i * cw + 0.08, y: 2.4 };
        const hi = { x: lo.x + cw - 0.16, y: 3.7 };
        const on = lit(i);
        box(g, lo, hi, { color: on ? KEY : C.dim, fill: on ? tint(KEY, 0.15) : undefined, width: 2 });
        g.label({ x: (lo.x + hi.x) / 2, y: (lo.y + hi.y) / 2 }, String(d), { color: DIGIT, size: 26, bold: true });
        const sign = which === "alternating sum" ? ((3 - i) % 2 === 0 ? "+" : "−") : which === "digit sum" ? "+" : "";
        if (sign) g.label({ x: (lo.x + hi.x) / 2, y: lo.y }, sign, { color: KEY, size: 18, bold: true, dy: -16 });
      });
      g.label({ x: x0 + 4 * cw, y: 3.05 }, `= ${n}`, { color: C.dim, size: 18, dx: 12, align: "left" });

      const sum = ds.reduce((a, d) => a + d, 0);
      const alt = ds.reduce((a, d, i) => a + ((3 - i) % 2 === 0 ? d : -d), 0);
      const lastTwo = ds[2] * 10 + ds[3];
      const lastThree = ds[1] * 100 + lastTwo;
      const rules: Record<Test, Rule[]> = {
        "last digits": [
          { d: 2, part: ds[3], name: `last digit ${ds[3]}` },
          { d: 5, part: ds[3], name: `last digit ${ds[3]}` },
          { d: 10, part: ds[3], name: `last digit ${ds[3]}` },
          { d: 4, part: lastTwo, name: `last two ${String(lastTwo).padStart(2, "0")}` },
          { d: 8, part: lastThree, name: `last three ${String(lastThree).padStart(3, "0")}` },
        ],
        "digit sum": [
          { d: 3, part: sum, name: `digit sum ${sum}` },
          { d: 9, part: sum, name: `digit sum ${sum}` },
        ],
        "alternating sum": [{ d: 11, part: alt, name: `alternating sum ${alt}` }],
      };
      rules[which].forEach((rule, i) => {
        const y = 1.1 - i * 0.85;
        const ok = n % rule.d === 0;
        g.label({ x: -4.2, y }, `÷ ${rule.d}`, { color: KEY, size: 17, bold: true, align: "right" });
        g.label({ x: -3.8, y }, `${rule.name}  →  ${rule.part} ${ok ? "is" : "is not"} a multiple of ${rule.d}`, { color: C.ink, size: 15, align: "left" });
        g.label({ x: 6.2, y }, ok ? "yes" : "no", { color: ok ? YES : NO, size: 16, bold: true, align: "left" });
      });
    },

    readout() {
      const ds = read();
      const n = ds.reduce((acc, d) => acc * 10 + d, 0);
      const sum = ds.reduce((a, d) => a + d, 0);
      const alt = ds.reduce((a, d, i) => a + ((3 - i) % 2 === 0 ? d : -d), 0);
      const row: Readout =
        test.value === "last digits"
          ? { label: "Expanded", tex: `${n} = ${ds.map((d, i) => `${d} \\cdot ${10 ** (3 - i)}`).join(" + ")}` }
          : test.value === "digit sum"
            ? { label: "Number minus digit sum", tex: `${n} - ${sum} = ${n - sum} = 9 \\cdot ${(n - sum) / 9}`, tone: "good" }
            : { label: "Number minus alternating sum", tex: `${n} - (${alt}) = ${n - alt} = 11 \\cdot ${(n - alt) / 11}`, tone: "good" };
      return [row];
    },

    likes: [
      {
        title: "Casting out nines",
        text: "Bookkeepers once checked sums by replacing each number with its digit sum, over and over, down to one digit. Since that keeps the remainder mod 9, a correct sum must still add up after the swap; a mismatch shows a mistake, though some slips, like swapped digits, get through.",
      },
      {
        title: "Splitting a bill",
        text: "Before splitting a bill of 432 dollars three ways, add the digits: $4 + 3 + 2 = 9$, a multiple of 3, so it splits exactly, 144 dollars each.",
      },
    ],

    uses: [
      {
        title: "Check digits on barcodes",
        text: "The last digit of a shop barcode is chosen so a weighted sum of all the digits is a multiple of 10. For 12345678901, three times the odd-place digits plus the even-place ones gives $3 \\cdot 26 + 20 = 98$, so the check digit is 2, making 100. A scanner that misreads one digit gets a sum that is not a multiple of 10 and asks for a rescan.",
        tags: ["computing"],
        image: {
          src: barcodeCheckDigitImage,
          caption: "A barcode's last digit makes a weighted digit sum a multiple of 10: 3 × 26 + 20 + 2 = 100, so a misread digit is caught.",
          alt: "A barcode with the digits 1 23456 78901 2 under it, the final 2 in a gold box, and the line 3 × 26 + 20 + 2 = 100.",
        },
      },
      {
        title: "Chairs in equal rows",
        text: "Can 1233 chairs be set out in 9 equal rows? Its digits add to $1 + 2 + 3 + 3 = 9$, so yes, 137 in each row, worked out without a calculator. But not in 2 rows, since it is odd, nor in 11, since $3 - 3 + 2 - 1 = 1$.",
        tags: ["trade-tricks"],
        image: {
          src: chairsRowsNineImage,
          caption: "1233 chairs fill 9 equal rows of 137, as the digit sum 1 + 2 + 3 + 3 = 9 shows.",
          alt: "Rows of folding chairs, nine to a row, numbered 1, 2 and on to 137, with the lines 1 + 2 + 3 + 3 = 9 in gold and 1233 = 137 × 9.",
        },
      },
    ],
  };
});
