// Sequences given by a rule. aₙ₊₁ = m·aₙ + c makes each term from the last:
// arithmetic when m = 1, geometric when c = 0. The finished figure plots ten
// terms against n with the fixed point L = c/(1 − m) dashed in gold and the
// gap from each term to L drawn: the gap is multiplied by m every time, so
// the terms settle on L exactly when |m| < 1. (The same settling, drawn as a
// cobweb, is Following a Cobweb; a rule reaching two terms back is The
// Fibonacci Numbers.)

import { C } from "../draw.ts";
import { fmt, type Vec } from "../geo.ts";
import { listText, num, sequence } from "../kit/sequences.ts";
import { lesson, term, type Readout } from "../scene.ts";
import pondStockSettlesImage from "../../images/pond-stock-settles.svg";

const DOTS = C.cyan;
const GOLD = C.gold;
const COUNT = 10;

export default lesson((s) => {
  const start = s.slider({ label: "a₁ =", at: { x: -7.6, y: -4.3 }, width: 2.8, min: -4, max: 8, value: 1, step: 0.5, format: (v) => num(v, 1) });
  const mult = s.slider({ label: "m =", at: { x: -3.8, y: -4.3 }, width: 2.8, min: -1.5, max: 2, value: 0.5, step: 0.1, format: (v) => num(v, 1) });
  const add = s.slider({ label: "c =", at: { x: 0, y: -4.3 }, width: 2.8, min: -4, max: 4, value: 2, step: 0.5, format: (v) => num(v, 1) });

  const terms = (): number[] => sequence(start.value, (t) => mult.value * t + add.value, COUNT);
  /** The fixed point c/(1 − m), or null when m = 1. */
  const fixed = (): number | null => (Math.abs(1 - mult.value) > 1e-9 ? add.value / (1 - mult.value) : null);

  return {
    idea: {
      title: "Each term from the last",
      text: "A recursive rule gives each term from the one before, with a start: here $a_{n+1} = m a_n + c$, which adds $c$ each time when $m = 1$ (an arithmetic sequence) and multiplies by $m$ when $c = 0$ (a geometric one). If the terms settle, they settle on the fixed point where $L = mL + c$, that is $L = \\frac{c}{1 - m}$, the dashed gold line. Taking one equation from the other gives $a_{n+1} - L = m(a_n - L)$: each gold gap is $m$ times the last, so the gaps shrink to nothing exactly when $-1 < m < 1$, hopping from side to side of $L$ when $m$ is negative.",
    },

    draw(g) {
      const list = terms();
      const L = fixed();
      const [m, c] = [mult.value, add.value];
      const vals = [...list, 0, ...(L !== null ? [L] : [])];
      const [lo, hi] = [Math.min(...vals), Math.max(...vals)];
      const uy = 5.0 / Math.max(hi - lo, 1e-6);
      const ux = 1.3;
      const at = (n: number, v: number): Vec => ({ x: -7.2 + n * ux, y: -2.6 + (v - lo) * uy });
      g.segment(at(0.5, 0), at(COUNT + 0.5, 0), { color: C.dim, width: 1.5 });
      for (let n = 1; n <= COUNT; n++) g.label(at(n, 0), String(n), { color: C.dim, size: 11, dy: -13 });
      if (L !== null) {
        g.segment(at(0.5, L), at(COUNT + 0.5, L), { color: GOLD, width: 2, dash: [6, 5], term: "fixed" });
        g.label(at(COUNT + 0.5, L), "L", { color: GOLD, size: 15, bold: true, dx: 8, align: "left" });
        list.forEach((v, i) => g.segment(at(i + 1, L), at(i + 1, v), { color: GOLD, width: 2, alpha: 0.8 }));
      }
      list.forEach((v, i) => {
        if (i > 0) g.segment(at(i, list[i - 1]), at(i + 1, v), { color: DOTS, width: 1.5, alpha: 0.4 });
        g.point(at(i + 1, v), { color: DOTS, r: 5 });
      });

      const note = (row: number, text: string, color: string): void => {
        g.label({ x: -7.2, y: 4.3 - row * 0.75 }, text, { color, size: 17, bold: true, align: "left" });
      };
      note(0, `aₙ₊₁ = ${num(m, 1)}aₙ + ${num(c, 1)}`.replace("+ −", "− "), C.ink);
      note(1, listText(list, 6), DOTS);
      const still = L === null && Math.abs(c) < 1e-9;
      note(2, still ? "m = 1, c = 0: every term is a₁" : L === null ? "m = 1: no fixed point" : Math.abs(m) < 1 - 1e-9 ? "|m| < 1: the gaps shrink to 0" : "|m| ≥ 1: the gaps do not shrink", L !== null && Math.abs(m) >= 1 - 1e-9 ? C.red : GOLD);
    },

    readout() {
      const [a1, m] = [start.value, mult.value];
      const list = terms();
      const L = fixed();
      const t = (v: number): string => num(v, 3).replace("−", "-");
      const kind = Math.abs(m - 1) < 1e-9 ? `\\text{arithmetic, } d = ${t(add.value)}` : Math.abs(add.value) < 1e-9 ? `\\text{geometric, } r = ${t(m)}` : "\\text{neither arithmetic nor geometric}";
      const rows: Readout[] = [{ label: "Kind", tex: kind }];
      if (L !== null) {
        const p = L < 0 ? `(${t(L)})` : t(L);
        rows.push({ label: "Tenth term", tex: `a_{10} = L + m^{9}(a_1 - L) = ${t(L)} + (${t(m)})^{9}(${t(a1)} - ${p}) = ${t(list[9])}` });
      } else {
        rows.push({ label: "Tenth term", tex: `a_{10} = ${t(list[9])}` });
      }
      return rows;
    },

    key() {
      const L = fixed();
      if (L === null) {
        return Math.abs(add.value) < 1e-9
          ? { label: "Fixed point", tex: "m = 1,\\ c = 0: \\text{every value is fixed}" }
          : { label: "Fixed point", tex: "m = 1,\\ c \\ne 0: \\text{none}", tone: "warn" };
      }
      return { label: "Fixed point", tex: `L = \\frac{c}{1 - m} = ${term("fixed", fmt(L, 3))}` };
    },

    likes: [
      {
        title: "Directions from where you are",
        text: "\"Walk to the next corner, then the next\" is a recursive rule: each step starts from where the last one ended. A street address is explicit: it says where to go without the steps in between.",
      },
      {
        title: "A thermostat",
        text: "Each minute a heater closes part of the gap between the room and the setting. The gap shrinks by the same fraction each time, so the temperature creeps toward the setting and settles there, like the terms closing in on their fixed point.",
      },
    ],

    uses: [
      {
        title: "Stocking a pond",
        text: "Each year 80% of a pond's fish survive and 100 young fish are added: $p_{n+1} = 0.8p_n + 100$. Whatever the start, the stock heads for $L = \\frac{100}{1 - 0.8} = 500$ fish. Starting from 100, the gap of 400 shrinks to $400 \\cdot 0.8^{9} \\approx 54$ by the tenth year.",
        tags: ["nature"],
        image: {
          src: pondStockSettlesImage,
          caption: "With 80% surviving and 100 added each year, a pond's stock settles at 100 ÷ (1 − 0.8) = 500 fish.",
          alt: "A graph of a pond's fish stock over ten years, the dots rising from 100 through 180, 244 and 295 toward a gold dashed line at 500, beside the rule p next = 0.8p + 100.",
        },
      },
    ],
  };
});
