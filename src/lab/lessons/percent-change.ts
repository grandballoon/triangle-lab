// Percent changes multiply. Raising an amount by p% multiplies it by
// 1 + p/100, and cutting it by p% by 1 − p/100. The finished figure starts
// from a bar of $80, changes it by p%, then by q%: the second change is taken
// of the new amount, so the factors multiply, and +20% then −20% lands below
// where it started.

import { C, tint } from "../draw.ts";
import { fmt } from "../geo.ts";
import { box, texNum } from "../kit/proportions.ts";
import { lesson, term, type Readout } from "../scene.ts";
import saleOnSaleImage from "../../images/sale-on-sale.svg";

const FIRST = C.pink;
const SECOND = C.violet;
/** The price the bars start from, in dollars. */
const PRICE = 80;
/** Room for the longest bar, in stage units: the bars are scaled to fit it. */
const ROOM = 12;
const BAR_X = -6.5;
const BAR_H = 0.7;

const signed = (v: number): string => (v < 0 ? `−${Math.abs(v)}%` : `+${v}%`);
/** A percent change for TeX: +20\%, -20\%. */
const texChange = (v: number): string => `${v < 0 ? "-" : "+"}${fmt(Math.abs(v), 2)}\\%`;
/** The multiplier for a change of v percent, for TeX. */
const texFactor = (v: number): string => fmt(1 + v / 100, 2);

export default lesson((s) => {
  const p = s.slider({ label: "p =", format: signed, at: { x: -7.6, y: -4.3 }, width: 3.4, min: -50, max: 50, value: 20, step: 5 });
  const q = s.slider({ label: "then q =", format: signed, at: { x: 1.6, y: -4.3 }, width: 3.4, min: -50, max: 50, value: -20, step: 5 });

  const amounts = (): { once: number; twice: number; factor: number } => {
    const once = PRICE * (1 + p.value / 100);
    const twice = once * (1 + q.value / 100);
    return { once, twice, factor: (1 + p.value / 100) * (1 + q.value / 100) };
  };

  return {
    idea: {
      title: "Changes multiply",
      text: "Raising an amount by $p\\%$ adds $\\frac{p}{100}$ of it, which is the same as multiplying it by $1 + \\frac{p}{100}$; cutting it by $p\\%$ multiplies it by $1 - \\frac{p}{100}$. A second change is taken of the new amount, so changes one after another multiply rather than add. Raising $80$ by $20\\%$ gives $96$, and cutting that by $20\\%$ gives $96 \\times 0.8 = 76.8$, not $80$: in all $1.2 \\times 0.8 = 0.96$, a $4\\%$ loss.",
    },

    draw(g) {
      const { once, twice } = amounts();
      const per = Math.min(0.12, ROOM / Math.max(PRICE, once, twice));
      const bar = (y: number, amount: number, color: string, text: string, id?: string): void => {
        box(g, { x: BAR_X, y }, { x: BAR_X + amount * per, y: y + BAR_H }, { color, fill: tint(color, 0.3), width: 2, term: id });
        g.label({ x: BAR_X, y: y + BAR_H }, text, { color, size: 14, bold: true, dy: 12, align: "left" });
      };
      g.segment({ x: BAR_X + PRICE * per, y: -1.2 }, { x: BAR_X + PRICE * per, y: 3.9 }, { color: C.faint, width: 1.5, dash: [4, 5] });
      bar(2.6, PRICE, C.dim, "$80");
      bar(0.9, once, FIRST, `${signed(p.value)}: × ${fmt(1 + p.value / 100, 2)} = ${texNum(once)}`);
      bar(-0.8, twice, SECOND, `then ${signed(q.value)}: × ${fmt(1 + q.value / 100, 2)} = ${texNum(twice)}`, "after");
    },

    readout() {
      const { factor } = amounts();
      const net = (factor - 1) * 100;
      const rows: Readout[] = [
        { label: "Factors", tex: `${texFactor(p.value)} \\times ${texFactor(q.value)} = ${fmt(factor, 4)},\\ \\text{a change of } ${texChange(net)}` },
        { label: "Not the sum", tex: `${texChange(p.value)} ${texChange(q.value)} = ${texChange(p.value + q.value)}`, tone: "dim" },
      ];
      return rows;
    },

    key() {
      const { factor, twice } = amounts();
      return { label: "In all", tex: `80 \\times ${fmt(factor, 4)} = ${term("after", texNum(twice))}` };
    },

    likes: [
      {
        title: "Shrinking and enlarging a photo",
        text: "Shrink a photo to 50% and then enlarge the copy to 150%: it ends up at 75% of the original size, since $0.5 \\times 1.5 = 0.75$. Each copy works on the one before it, so the settings multiply.",
      },
    ],

    uses: [
      {
        title: "A sale on a sale",
        text: "A $\\text{\\textdollar}100$ coat marked 20% off, with another 10% off at the till, costs $100 \\times 0.8 \\times 0.9 = \\text{\\textdollar}72$: 28% off in all, not 30%. The second discount is taken from the already lower price.",
        tags: ["money"],
        image: {
          src: saleOnSaleImage,
          caption: "20% off and then another 10% off is 28% off in all, not 30%: the price is multiplied by 0.8 and then 0.9.",
          alt: "Three price tags in a row, $100 crossed out, $80 crossed out and a gold $72, joined by gold arrows marked × 0.8 and × 0.9, above 0.8 × 0.9 = 0.72 and 28% off, not 30%.",
        },
      },
    ],
  };
});
