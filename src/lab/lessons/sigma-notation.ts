// Σ notation. The index k steps from the bottom number to the top one, each
// value of k gives a term, and Σ adds them. The finished figure writes out
// the sign, then a card for each value of k with the running total under
// it, so the last running total is the sum. (Splitting a sum term by term is
// Splitting a Σ.)

import { C, tint } from "../draw.ts";
import { num } from "../kit/sequences.ts";
import { lesson, term as mark, type Readout } from "../scene.ts";
import crateLayersPyramidImage from "../../images/crate-layers-pyramid.svg";
import monthlyRainfallTotalImage from "../../images/monthly-rainfall-total.svg";

const CARD = C.cyan;
const GOLD = C.gold;

const TERMS = ["k", "2k − 1", "k²", "2ᵏ"] as const;
type Term = (typeof TERMS)[number];

const value = (t: Term, k: number): number => (t === "k" ? k : t === "2k − 1" ? 2 * k - 1 : t === "k²" ? k * k : 2 ** k);
const tex = (t: Term): string => (t === "k" ? "k" : t === "2k − 1" ? "(2k - 1)" : t === "k²" ? "k^2" : "2^k");

export default lesson((s) => {
  const term = s.choice("Term", TERMS, "k²");
  const lower = s.slider({ label: "from k =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 0, max: 5, value: 1, step: 1 });
  const upper = s.slider({ label: "to", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 0, max: 10, value: 5, step: 1 });

  const ks = (): number[] => {
    const out: number[] = [];
    for (let k = lower.value; k <= upper.value; k++) out.push(k);
    return out;
  };
  const total = (): number => ks().reduce((p, k) => p + value(term.value, k), 0);

  return {
    idea: {
      title: "Reading the sign",
      text: "$\\sum_{k=1}^{5} k^2$ says: let $k$ run through the whole numbers from $1$ up to $5$, work out $k^2$ for each, and add. Each card is one term, labelled with its $k$, and the gold running total under it reaches the sum at the last card: $1 + 4 + 9 + 16 + 25 = 55$. From $k = m$ to $k = n$ there are $n - m + 1$ terms, and a sum whose top is below its bottom has no terms and is $0$.",
    },

    draw(g) {
      const t = term.value;
      const list = ks();
      const [m, n] = [lower.value, upper.value];
      const vals = list.map((k) => value(t, k));

      // The sign itself.
      g.label({ x: -6.6, y: 3.0 }, "Σ", { color: C.ink, size: 64, bold: true });
      g.label({ x: -6.6, y: 4.35 }, String(n), { color: GOLD, size: 16, bold: true });
      g.label({ x: -6.6, y: 1.7 }, `k = ${m}`, { color: GOLD, size: 16, bold: true });
      g.label({ x: -5.7, y: 3.0 }, t, { color: CARD, size: 28, bold: true, align: "left" });

      // One card per value of k, with the running total under it.
      const slots = Math.max(list.length, 6);
      const w = Math.min(1.5, 14.4 / slots);
      const size = w * 0.8;
      const x0 = -7.2 + w / 2;
      let running = 0;
      list.forEach((k, i) => {
        running += vals[i];
        const c = { x: x0 + i * w, y: 0.2 };
        const h = size / 2;
        g.polygon([{ x: c.x - h, y: c.y - h }, { x: c.x + h, y: c.y - h }, { x: c.x + h, y: c.y + h }, { x: c.x - h, y: c.y + h }], { color: CARD, fill: tint(CARD, 0.22), width: 2, term: "sum" });
        g.label(c, num(vals[i]), { color: C.ink, size: 15, bold: true });
        g.label({ x: c.x, y: c.y + h }, `k=${k}`, { color: C.dim, size: 12, bold: true, dy: 11 });
        g.label({ x: c.x, y: c.y - h }, num(running), { color: GOLD, size: 13, bold: true, dy: -12 });
      });
      if (list.length === 0) g.label({ x: 0, y: 0.2 }, "no terms: the sum is 0", { color: C.red, size: 16, bold: true });
      g.label({ x: -7.2, y: -1.15 }, "running total", { color: C.dim, size: 12, bold: true, align: "left", dy: -6 });

      const shownSum = list.length > 6 ? `${vals.slice(0, 4).map((v) => num(v)).join(" + ")} + … + ${num(vals[vals.length - 1])}` : vals.map((v) => num(v)).join(" + ");
      g.label({ x: -1.6, y: 3.0 }, `= ${list.length ? shownSum : "0"} = ${num(total())}`, { color: C.ink, size: 18, bold: true, align: "left" });
    },

    readout() {
      const [m, n] = [lower.value, upper.value];
      const count = Math.max(0, n - m + 1);
      const rows: Readout[] = [
        { label: "How many terms", tex: n < m ? `${n} < ${m}:\\ \\text{no terms}` : `${n} - ${m} + 1 = ${count}` },
      ];
      return rows;
    },

    key() {
      const [m, n] = [lower.value, upper.value];
      return { label: "Sum", tex: `\\sum_{k=${m}}^{${n}} ${tex(term.value)} = ${mark("sum", String(total()))}` };
    },

    likes: [
      {
        title: "A loop in a program",
        text: "Σ reads like a counting loop: start a total at 0, let k run from the bottom value to the top, and add the term each time round. The sign is just a short way to write the loop.",
      },
      {
        title: "Totting up a shopping list",
        text: "A receipt lists item 1, item 2, and so on, with a total at the bottom. Writing the total as the sum of the price of item k, from k = 1 to the number of items, says the same thing in one line.",
      },
    ],

    uses: [
      {
        title: "Crates stacked as a pyramid",
        text: "A stack of crates with 1 on top, then a 2 by 2 layer, then 3 by 3, down to a 5 by 5 base holds $\\sum_{k=1}^{5} k^2 = \\frac{5 \\cdot 6 \\cdot 11}{6} = 55$ crates. A warehouse with a 10 by 10 base would hold 385.",
        tags: ["building"],
        image: {
          src: crateLayersPyramidImage,
          caption: "Square layers of 1, 4, 9, 16 and 25 crates hold 5 × 6 × 11 ÷ 6 = 55 crates in all.",
          alt: "A stepped pyramid of crates seen from the side, five layers from 1 on top to 5 across at the base, the base layer in gold, beside the line Σ k² from k = 1 to 5 = 55.",
        },
      },
      {
        title: "A year of rainfall",
        text: "A gardener notes the rain each month, $r_1$ for January up to $r_{12}$ for December. The year's rain is $\\sum_{k=1}^{12} r_k$, and the summer months alone are $\\sum_{k=6}^{8} r_k$: the bounds pick out which terms to add.",
        tags: ["gardening", "nature"],
        image: {
          src: monthlyRainfallTotalImage,
          caption: "Twelve months of rain add to a year's total; the bounds k = 6 to 8 pick out June to August.",
          alt: "Twelve bars of monthly rainfall in millimetres, the June, July and August bars in gold adding to 135 mm, beside the year's total of 600 mm.",
        },
      },
    ],
  };
});
