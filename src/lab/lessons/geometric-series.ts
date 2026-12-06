// Geometric series. Each term is the last times a fixed ratio r. The
// finished figure lays out the sum S on cards, and under it rS: the same
// terms moved one place along. Taking rS from S strikes out every card the
// rows share, leaving the first term and the one past the last:
// S − rS = a − arⁿ, so S = a(1 − rⁿ)/(1 − r).

import { C, tint, type Draw } from "../draw.ts";
import { fmt, type Vec } from "../geo.ts";
import { listText, num, sequence } from "../kit/sequences.ts";
import { lesson, term, type Readout } from "../scene.ts";
import yearlyDepositsGrowthImage from "../../images/yearly-deposits-growth.svg";
import byteAllOnesImage from "../../images/byte-all-ones.svg";

const S_ROW = C.cyan;
const R_ROW = C.orange;
const GOLD = C.gold;

/** One term on a card; struck through once it has cancelled. */
function card(g: Draw, c: Vec, size: number, value: number, color: string, struck: boolean, id?: string): void {
  const h = size / 2;
  g.polygon(
    [{ x: c.x - h, y: c.y - h }, { x: c.x + h, y: c.y - h }, { x: c.x + h, y: c.y + h }, { x: c.x - h, y: c.y + h }],
    { color, fill: tint(color, struck ? 0.06 : 0.22), width: 2, alpha: struck ? 0.45 : 1, term: id },
  );
  const text = num(value);
  g.label(c, text, { color: struck ? C.dim : C.ink, size: Math.min(16, Math.max(11, (34 * size) / Math.max(3, text.length))), bold: true });
  if (struck) g.segment({ x: c.x - h, y: c.y - h }, { x: c.x + h, y: c.y + h }, { color: C.red, width: 2 });
}

export default lesson((s) => {
  const first = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 2.8, min: 1, max: 5, value: 1, step: 1 });
  const ratio = s.slider({ label: "r =", at: { x: -3.8, y: -4.3 }, width: 2.8, min: -3, max: 3, value: 2, step: 0.5 });
  const count = s.slider({ label: "n =", at: { x: 0, y: -4.3 }, width: 2.8, min: 2, max: 7, value: 5, step: 1 });

  /** The first n + 1 terms, and the sum of the first n. */
  const series = (): { a: number; r: number; n: number; terms: number[]; sum: number } => {
    const [a, r, n] = [first.value, ratio.value, count.value];
    const terms = sequence(a, (t) => t * r, n + 1);
    return { a, r, n, terms, sum: terms.slice(0, n).reduce((p, q) => p + q, 0) };
  };

  return {
    idea: {
      title: "Shift and subtract",
      text: "A geometric sequence is multiplied by the same ratio each time, $a, ar, ar^2, \\ldots$, so its $n$th term is $ar^{n-1}$. Multiplying the sum $S = a + ar + \\cdots + ar^{n-1}$ by $r$ gives $rS = ar + ar^2 + \\cdots + ar^n$: the same terms moved one place along, as the lower row shows. Taking one from the other strikes out every term they share and leaves $S - rS = a - ar^n$, so when $r \\ne 1$, $S = \\frac{a(1 - r^n)}{1 - r}$. Nothing in the cancelling needs $r$ to be whole or positive.",
    },

    draw(g) {
      const { a, r, n, terms } = series();
      const w = Math.min(1.7, 14.4 / (n + 1));
      const size = w * 0.82;
      const x0 = -7.2 + w / 2;
      const yS = 2.6;
      const yR = 0.9;
      const cancels = r !== 1;

      g.label({ x: x0 - w / 2, y: yS + size / 2 }, "S", { color: S_ROW, size: 16, bold: true, dy: 14, align: "left" });
      g.label({ x: x0 - w / 2, y: yR + size / 2 }, "rS", { color: R_ROW, size: 16, bold: true, dy: 14, align: "left" });
      for (let k = 0; k < n; k++) card(g, { x: x0 + k * w, y: yS }, size, terms[k], S_ROW, cancels && k > 0, "sum");
      for (let k = 1; k <= n; k++) card(g, { x: x0 + k * w, y: yR }, size, terms[k], R_ROW, cancels && k < n);

      const note = (row: number, text: string, color: string): void => {
        g.label({ x: -7.2, y: -0.5 - row * 0.8 }, text, { color, size: 18, bold: true, align: "left" });
      };
      note(0, `S = ${listText(terms.slice(0, n), 5, " + ")}`, S_ROW);
      if (cancels) {
        note(1, `S − rS = ${num(a)} − ${num(terms[n])}`, C.ink);
        note(2, `S = (${num(a)} − ${num(terms[n])}) ÷ (1 − ${num(r)})`, GOLD);
      } else {
        note(1, `r = 1: every term is ${num(a)}, nothing cancels`, C.red);
        note(2, `S = na = ${n} × ${num(a)}`, GOLD);
      }
    },

    readout() {
      const { a, r, n, terms } = series();
      const rt = r < 0 ? `(${fmt(r)})` : fmt(r);
      const rows: Readout[] = [
        { label: "Last term", tex: `ar^{${n - 1}} = ${a} \\cdot ${rt}^{${n - 1}} = ${fmt(terms[n - 1], 4)}` },
        { label: "Left after cancelling", tex: r === 1 ? "\\text{nothing cancels}" : `S - rS = ${a} - ${a} \\cdot ${rt}^{${n}}` },
      ];
      return rows;
    },

    key() {
      const { a, r, n, sum } = series();
      const rt = r < 0 ? `(${fmt(r)})` : fmt(r);
      const value = term("sum", fmt(sum, 4));
      return r === 1
        ? { label: "Geometric series", tex: `S = na = ${n} \\cdot ${a} = ${value}` }
        : { label: "Geometric series", tex: `S = \\frac{${a}(1 - ${rt}^{${n}})}{1 - ${rt}} = ${value}` };
    },

    likes: [
      {
        title: "A rumour passed on",
        text: "One person tells three friends, each of them tells three more, and so on. After five rounds of telling, $1 + 3 + 9 + 27 + 81 + 243 = \\frac{3^6 - 1}{3 - 1} = 364$ people know, and the last round alone is about two thirds of them.",
      },
      {
        title: "Folding a sheet in half",
        text: "Each fold doubles the layers: 1, 2, 4, 8, … After seven folds there are 128 layers, and the creases made along the way, one for each layer folded, number $1 + 2 + \\cdots + 64 = 127$, one fewer than the layers.",
      },
    ],

    uses: [
      {
        title: "Saving every year",
        text: "Put 1000 dollars into an account paying 5% a year, every year for 10 years. The first deposit grows for 9 more years and the last for none, so the balance is $1000(1 + 1.05 + \\cdots + 1.05^9) = 1000 \\cdot \\frac{1.05^{10} - 1}{0.05} \\approx 12\\,578$ dollars, of which 10 000 was paid in.",
        tags: ["money"],
        image: {
          src: yearlyDepositsGrowthImage,
          caption: "Ten yearly deposits of 1000 dollars at 5% grow to 1000 × (1.05¹⁰ − 1) ÷ 0.05 ≈ 12 578 dollars.",
          alt: "Ten bars for ten yearly deposits, each taller than the one after it as it has grown longer, the oldest bar in gold reading 1551 dollars and the newest 1000 dollars, beside the total of about 12 578 dollars.",
        },
      },
      {
        title: "The largest byte",
        text: "A byte is eight bits worth $1, 2, 4, \\ldots, 128$. With every bit set it holds $1 + 2 + \\cdots + 128 = 2^8 - 1 = 255$, which is why a byte counts from 0 to 255 and why a colour channel tops out at 255.",
        tags: ["computing"],
        image: {
          src: byteAllOnesImage,
          caption: "Eight bits all set are worth 1 + 2 + 4 + … + 128 = 2⁸ − 1 = 255.",
          alt: "Eight boxes each holding the digit 1, labelled 128, 64, 32, 16, 8, 4, 2 and 1, with the total 255 in gold beneath and the line 2⁸ − 1 = 255.",
        },
      },
    ],
  };
});
