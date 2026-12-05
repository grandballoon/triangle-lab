// Dividing in a ratio. To share an amount in the ratio a : b, cut it into
// a + b equal parts and give a parts to one side and b to the other. The
// finished figure draws the amount as a tape of a + b equal parts, each
// labelled with its worth, the two shares coloured and totalled above.

import { C, tint } from "../draw.ts";
import { box, texMoney, texNum } from "../kit/proportions.ts";
import { lesson, term, type Readout } from "../scene.ts";
import concreteMixRatioImage from "../../images/concrete-mix-ratio.svg";

const FIRST = C.cyan;
const SECOND = C.pink;

export default lesson((s) => {
  const whole = s.slider({ label: "amount:", format: (v) => `$${v}`, at: { x: -7.6, y: -4.3 }, width: 3.4, min: 10, max: 120, value: 60, step: 10 });
  const left = s.slider({ label: "a =", at: { x: -2.4, y: -4.3 }, width: 2.4, min: 1, max: 6, value: 2, step: 1 });
  const right = s.slider({ label: "b =", at: { x: 2.0, y: -4.3 }, width: 2.4, min: 1, max: 6, value: 3, step: 1 });

  const shares = (): { a: number; b: number; total: number; part: number } => {
    const [a, b, total] = [left.value, right.value, whole.value];
    return { a, b, total, part: total / (a + b) };
  };

  return {
    idea: {
      title: "Equal parts, shared unequally",
      text: "To share an amount in the ratio $a : b$, cut it into $a + b$ equal parts, each worth $\\frac{1}{a + b}$ of the whole. One side takes $a$ of the parts and the other $b$, so the shares are $\\frac{a}{a + b}$ and $\\frac{b}{a + b}$ of the whole. As the tape shows, the shares still stand in the ratio $a : b$, and together they make up the whole amount.",
    },

    draw(g) {
      const { a, b, total, part } = shares();
      const n = a + b;
      const [x0, x1, low, high] = [-6.5, 6.5, 0.2, 1.6];
      const w = (x1 - x0) / n;
      for (let i = 0; i < n; i++) {
        const color = i < a ? FIRST : SECOND;
        box(g, { x: x0 + i * w, y: low }, { x: x0 + (i + 1) * w, y: high }, { color, fill: tint(color, 0.22), width: 2, term: i === 0 ? "part" : undefined });
        g.label({ x: x0 + (i + 0.5) * w, y: (low + high) / 2 }, `$${texNum(part)}`, { color: C.ink, size: 13, bold: true });
      }
      const split = x0 + a * w;
      g.segment({ x: x0, y: high + 0.5 }, { x: split - 0.05, y: high + 0.5 }, { color: FIRST, width: 3 });
      g.segment({ x: split + 0.05, y: high + 0.5 }, { x: x1, y: high + 0.5 }, { color: SECOND, width: 3 });
      g.label({ x: (x0 + split) / 2, y: high + 0.5 }, `${a} parts: $${texNum(part * a)}`, { color: FIRST, size: 15, bold: true, dy: 16 });
      g.label({ x: (split + x1) / 2, y: high + 0.5 }, `${b} parts: $${texNum(part * b)}`, { color: SECOND, size: 15, bold: true, dy: 16 });
      g.label({ x: 0, y: low }, `$${total} in ${n} equal parts`, { color: C.dim, size: 14, bold: true, dy: -18 });
    },

    readout() {
      const { a, b, total, part } = shares();
      const rows: Readout[] = [
        { label: "Shares", tex: `${a} \\cdot ${texNum(part)} = ${texMoney(part * a)},\\quad ${b} \\cdot ${texNum(part)} = ${texMoney(part * b)}`, tone: "good" },
        { label: "Together", tex: `${texMoney(part * a)} + ${texMoney(part * b)} = ${texMoney(total)}` },
      ];
      return rows;
    },

    key() {
      const { a, b, total, part } = shares();
      return { label: "Each part", tex: `\\frac{${total}}{${a} + ${b}} = ${term("part", texNum(part))}` };
    },

    likes: [
      {
        title: "Splitting a bill fairly",
        text: "Two friends who put in $\\text{\\textdollar}20$ and $\\text{\\textdollar}30$ toward a $\\text{\\textdollar}50$ prize ticket might share a $\\text{\\textdollar}200$ win in the same $2 : 3$ ratio. Five equal parts of $\\text{\\textdollar}40$ give $\\text{\\textdollar}80$ and $\\text{\\textdollar}120$.",
      },
    ],

    uses: [
      {
        title: "Mixing concrete",
        text: "A concrete mix of cement, sand and gravel in the ratio $1 : 2 : 3$ has $1 + 2 + 3 = 6$ equal parts. For 300 kg of dry mix each part is 50 kg: 50 kg of cement, 100 kg of sand and 150 kg of gravel.",
        tags: ["building", "trade-tricks"],
        image: {
          src: concreteMixRatioImage,
          caption: "Cement, sand and gravel in the ratio 1 : 2 : 3 make six equal buckets, one of cement, two of sand and three of gravel.",
          alt: "Six identical buckets in dashed gold groups of one, two and three, labelled 1, 2 and 3: one filled with pale cement, two with sand and three with grey gravel.",
        },
      },
    ],
  };
});
