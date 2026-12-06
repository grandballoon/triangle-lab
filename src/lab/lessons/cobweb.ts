// Following a cobweb. For aₙ₊₁ = m·aₙ + c, draw the line y = mx + c and the
// diagonal y = x. From a₁ go up to the line to read a₂, across to the
// diagonal to make it the next input, and up again: the gold cobweb walks the
// terms. Where the two lines cross, the fixed point L = c/(1 − m), the walk
// spirals or staircases in when the line is shallower than the diagonal.

import { C } from "../draw.ts";
import { fmt, type Vec } from "../geo.ts";
import { num, sequence } from "../kit/sequences.ts";
import { lesson, term, type Readout } from "../scene.ts";
import calculatorCosCobwebImage from "../../images/calculator-cos-cobweb.svg";

const DOTS = C.cyan;
const LINE = C.violet;
const GOLD = C.gold;
/** How many terms the cobweb follows. */
const SHOWN = 8;

export default lesson((s) => {
  const start = s.slider({ label: "a₁ =", at: { x: -7.6, y: -4.3 }, width: 2.8, min: -4, max: 8, value: 0, step: 0.5, format: (v) => num(v, 1) });
  const mult = s.slider({ label: "m =", at: { x: -3.8, y: -4.3 }, width: 2.8, min: -1.5, max: 2, value: 0.5, step: 0.1, format: (v) => num(v, 1) });
  const add = s.slider({ label: "c =", at: { x: 0, y: -4.3 }, width: 2.8, min: -4, max: 4, value: 2, step: 0.5, format: (v) => num(v, 1) });

  const fixed = (): number | null => (Math.abs(1 - mult.value) > 1e-9 ? add.value / (1 - mult.value) : null);

  return {
    idea: {
      title: "A cobweb to the fixed point",
      text: "The rule $a_{n+1} = m a_n + c$ can be followed on a picture: from $a_1$ on the axis go up to the line $y = mx + c$ to read $a_2$, across to the diagonal $y = x$ to make it the next input, and up to the line again. The gold cobweb walks the terms this way, and it closes in on where the two lines cross, the fixed point $L = mL + c$. When the line is shallower than the diagonal, $-1 < m < 1$, the walk staircases or spirals in to $L$; when it is steeper, the walk is thrown out.",
    },

    draw(g) {
      const [m, c] = [mult.value, add.value];
      const terms = sequence(start.value, (t) => m * t + c, SHOWN);
      const L = fixed();
      const pts = [...terms, ...(L !== null ? [L] : []), 0];
      let [lo, hi] = [Math.min(...pts), Math.max(...pts)];
      const pad = Math.max((hi - lo) * 0.15, 1);
      [lo, hi] = [lo - pad, hi + pad];
      const u = 7.4 / (hi - lo);
      const at = (x: number, y: number): Vec => ({ x: -1.6 + (x - (lo + hi) / 2) * u, y: 0.4 + (y - (lo + hi) / 2) * u });
      g.segment(at(lo, 0), at(hi, 0), { color: C.dim, width: 1.5 });
      g.segment(at(0, lo), at(0, hi), { color: C.dim, width: 1.5 });
      g.segment(at(lo, lo), at(hi, hi), { color: C.dim, width: 2 });
      g.label(at(hi, hi), "y = x", { color: C.dim, size: 13, bold: true, dx: 6, align: "left" });
      g.segment(at(lo, m * lo + c), at(hi, m * hi + c), { color: LINE, width: 2.5 });
      g.label(at(hi, Math.max(lo, Math.min(hi, m * hi + c))), "y = mx + c", { color: LINE, size: 13, bold: true, dx: 6, dy: -12, align: "left" });
      const web: Vec[] = [at(terms[0], 0)];
      for (let i = 0; i + 1 < terms.length; i++) web.push(at(terms[i], terms[i + 1]), at(terms[i + 1], terms[i + 1]));
      g.path(web, { color: GOLD, width: 2 });
      g.point(at(terms[0], 0), { color: DOTS, r: 5, label: "a₁" });
      if (L !== null) g.point(at(L, L), { color: C.ink, r: 6, label: "L", term: "fixed" });
    },

    readout() {
      const [m, c] = [mult.value, add.value];
      const terms = sequence(start.value, (t) => m * t + c, SHOWN);
      const rows: Readout[] = [
        { label: "The terms", tex: terms.slice(0, 5).map((t) => fmt(t, 3)).join(",\\ ") + ",\\ \\ldots" },
        { label: "Slope of the line", tex: Math.abs(m) < 1 - 1e-9 ? `|m| = ${fmt(Math.abs(m))} < 1:\\ \\text{the web closes in}` : `|m| = ${fmt(Math.abs(m))} \\ge 1:\\ \\text{the web is thrown out}`, tone: Math.abs(m) < 1 - 1e-9 ? "good" : "warn" },
      ];
      return rows;
    },

    key() {
      const L = fixed();
      if (L === null) return { label: "Where the lines cross", tex: "m = 1:\\ \\text{the lines are parallel or the same}", tone: "warn" };
      return { label: "Where the lines cross", tex: `L = \\frac{c}{1 - m} = ${term("fixed", fmt(L, 3))}` };
    },

    likes: [
      {
        title: "Tuning by ear",
        text: "A guitarist tuning a string turns the peg so the note goes most of the way toward the right pitch, listens, and turns again. Each try starts from where the last one ended and closes part of the gap, so the pitch creeps in on the right note, like the cobweb closing in on the crossing.",
      },
    ],

    uses: [
      {
        title: "Pressing the same calculator key",
        text: "Type any number into a calculator in radians and press cos again and again: the display settles on 0.739085…, where $\\cos x = x$. Each press feeds the last answer back in, a cobweb between $y = \\cos x$ and $y = x$, which is how many programs solve equations they cannot rearrange.",
        tags: ["computing"],
        image: {
          src: calculatorCosCobwebImage,
          caption: "Pressing cos again and again feeds each answer back in, a cobweb between the cosine curve and the line y = x that closes in on 0.739.",
          alt: "A calculator showing 0.739 with its cos key ringed in gold, beside a graph of a blue cosine curve and a grey diagonal line, with a dashed gold cobweb spiralling in to a gold dot where they cross.",
        },
      },
    ],
  };
});
