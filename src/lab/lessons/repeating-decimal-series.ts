// Repeating decimals as geometric series. 0.272727… is 0.27 + 0.0027 +
// 0.000027 + ⋯, a geometric series whose first term is the repeating block
// over 100 and whose ratio is 1/100. Its sum is block/99. The finished
// figure writes the terms out one under another and draws the total as a
// gold bar on a line from 0 to 1, the first term's share of it outlined.

import { C, tint } from "../draw.ts";
import { fmt } from "../geo.ts";
import { lesson, term, type Readout } from "../scene.ts";
import calculatorRepeatingBlockImage from "../../images/calculator-repeating-block.svg";

const TERMS = C.cyan;
const GOLD = C.gold;
const BAR_X = -6.5;
const BAR_W = 13;
const BAR_Y = -2.2;

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

export default lesson((s) => {
  const block = s.slider({ label: "block =", at: { x: -7.6, y: -4.3 }, width: 4.4, min: 1, max: 99, value: 27, step: 1 });

  const series = (): { b: number; k: number; tenK: number; value: number; text: string } => {
    const b = block.value;
    const k = b < 10 ? 1 : 2;
    const tenK = 10 ** k;
    return { b, k, tenK, value: b / (tenK - 1), text: String(b).padStart(k, "0") };
  };

  return {
    idea: {
      title: "A repeating decimal is a geometric series",
      text: "A decimal whose block of $k$ digits repeats for ever is a geometric series: $0.\\overline{27} = 0.27 + 0.0027 + 0.000027 + \\cdots$, with first term $a = \\frac{27}{100}$ and ratio $r = \\frac{1}{100}$, each term the last moved two places along. Since $|r| < 1$ it adds to $\\frac{a}{1 - r} = \\frac{27/100}{99/100} = \\frac{27}{99} = \\frac{3}{11}$, the gold bar. In general the block over $10^k - 1$, $k$ nines, is the fraction, so $0.\\overline{9} = \\frac{9}{9} = 1$: $0.999\\ldots$ and $1$ are the same number.",
    },

    draw(g) {
      const { k, tenK, value, text } = series();
      // The terms, each the block moved k more places along.
      for (let i = 0; i < 3; i++) {
        const zeros = "0".repeat(i * k);
        g.label({ x: -6.5, y: 3.8 - i * 0.9 }, `${i === 0 ? "  " : "+ "}0.${zeros}${text}`, { color: TERMS, size: 18, bold: true, align: "left" });
      }
      g.label({ x: -6.5, y: 3.8 - 3 * 0.9 }, "+ …", { color: TERMS, size: 18, bold: true, align: "left" });
      g.label({ x: 0.5, y: 3.8 }, `a = ${text}/${tenK}`, { color: C.ink, size: 17, bold: true, align: "left" });
      g.label({ x: 0.5, y: 2.9 }, `r = 1/${tenK}`, { color: C.ink, size: 17, bold: true, align: "left" });
      g.label({ x: 0.5, y: 2.0 }, `sum = ${text}/${tenK - 1}`, { color: GOLD, size: 17, bold: true, align: "left" });

      // The number line from 0 to 1, the sum in gold.
      const first = Number(text) / tenK;
      g.polygon(
        [{ x: BAR_X, y: BAR_Y }, { x: BAR_X + BAR_W * value, y: BAR_Y }, { x: BAR_X + BAR_W * value, y: BAR_Y + 0.8 }, { x: BAR_X, y: BAR_Y + 0.8 }],
        { color: GOLD, fill: tint(GOLD, 0.45), width: 2, term: "value" },
      );
      g.polygon(
        [{ x: BAR_X, y: BAR_Y }, { x: BAR_X + BAR_W * first, y: BAR_Y }, { x: BAR_X + BAR_W * first, y: BAR_Y + 0.8 }, { x: BAR_X, y: BAR_Y + 0.8 }],
        { color: TERMS, width: 2.5, dash: [5, 4] },
      );
      g.segment({ x: BAR_X, y: BAR_Y - 0.2 }, { x: BAR_X + BAR_W, y: BAR_Y - 0.2 }, { color: C.dim, width: 2 });
      g.label({ x: BAR_X, y: BAR_Y - 0.2 }, "0", { color: C.dim, size: 13, dy: -14 });
      g.label({ x: BAR_X + BAR_W, y: BAR_Y - 0.2 }, "1", { color: C.dim, size: 13, dy: -14 });
      g.label({ x: BAR_X + BAR_W * value, y: BAR_Y + 0.8 }, fmt(value, 6), { color: GOLD, size: 14, bold: true, dy: 12 });
    },

    readout() {
      const { b, tenK } = series();
      const d = gcd(b, tenK - 1);
      const rows: Readout[] = [
        { label: "Sum of the series", tex: `\\frac{a}{1 - r} = \\frac{${b}/${tenK}}{1 - 1/${tenK}} = \\frac{${b}}{${tenK - 1}}` },
        { label: "In lowest terms", tex: `\\frac{${b}}{${tenK - 1}} = \\frac{${b / d}}{${(tenK - 1) / d}}`, tone: "good" },
      ];
      return rows;
    },

    key() {
      const { b, tenK, value, text } = series();
      return { label: "The decimal's value", tex: `0.\\overline{${text}} = \\frac{${b}}{${tenK - 1}} = ${term("value", fmt(value, 6))}` };
    },

    likes: [
      {
        title: "Change that never quite runs out",
        text: "Pay 27 cents of every dollar, then 27 hundredths of a cent, then 27 hundredths of that, for ever. The payments shrink a hundredfold each time, and together they come to $\\frac{27}{99}$ of a dollar, never more: each payment is a term of the series.",
      },
    ],

    uses: [
      {
        title: "Exact answers from a calculator",
        text: "A calculator showing 0.4545454545 has probably divided something by 11: the block 45 over 99 is $\\frac{45}{99} = \\frac{5}{11}$. Reading a repeating block back as a fraction turns a rounded display into the exact value, which matters when the result is used again in a long calculation.",
        tags: ["computing", "trade-tricks"],
        image: {
          src: calculatorRepeatingBlockImage,
          caption: "The repeating block 45 on a calculator's display reads back as 45 over 99, which is exactly 5 over 11.",
          alt: "A calculator whose display reads 0.4545454545, each repeating 45 boxed in dashed gold, with 45/99 = 5/11 written in gold below the display.",
        },
      },
    ],
  };
});
