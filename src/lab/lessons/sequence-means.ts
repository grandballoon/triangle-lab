// Sequences and means. Fill k terms in between a and b and the sequence is
// arithmetic if the gaps are equal, geometric if the ratios are. The finished
// figure draws both fillings on two number lines at once, equal gaps above
// and equal ratios below. With one term between, the middle terms are the
// arithmetic mean (a + b)/2 and the geometric mean √(ab). (Which of the two
// is bigger is the AM–GM inequality.)

import { C } from "../draw.ts";
import type { Vec } from "../geo.ts";
import { num } from "../kit/sequences.ts";
import { lesson, type Readout } from "../scene.ts";
import octaveGeometricMeanImage from "../../images/octave-geometric-mean.svg";
import fStopRatioStepsImage from "../../images/f-stop-ratio-steps.svg";

const ARITH = C.cyan;
const GEO = C.orange;
const GOLD = C.gold;

export default lesson((s) => {
  const lo = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 2.8, min: 1, max: 16, value: 2, step: 1 });
  const hi = s.slider({ label: "b =", at: { x: -3.8, y: -4.3 }, width: 2.8, min: 1, max: 32, value: 18, step: 1 });
  const between = s.slider({ label: "terms between:", at: { x: 0, y: -4.3 }, width: 2.8, min: 1, max: 5, value: 1, step: 1 });

  return {
    idea: {
      title: "Equal gaps or equal ratios",
      text: "To fit $k$ terms between $a$ and $b$ in an arithmetic sequence, cut the gap $b - a$ into $k + 1$ equal parts, $d = \\frac{b - a}{k + 1}$, as the upper line does. For a geometric sequence the parts are equal ratios instead, $k + 1$ of them multiplying $a$ up to $b$, so $r = \\left(\\frac{b}{a}\\right)^{1/(k+1)}$, as on the lower line. With one term between, these are the arithmetic mean $\\frac{a + b}{2}$ and the geometric mean $\\sqrt{ab}$: between $2$ and $18$ come $10$ and $6$. So $x, y, z$ are in arithmetic sequence exactly when $y = \\frac{x + z}{2}$, and positive $x, y, z$ in geometric sequence exactly when $y^2 = xz$.",
    },

    draw(g) {
      const [a, b, k] = [lo.value, hi.value, between.value];
      const top = Math.max(a, b);
      const u = 14 / top;
      const x = (v: number): number => -7 + v * u;
      const line = (y: number, values: number[], color: string): void => {
        g.segment({ x: -7, y }, { x: 7, y }, { color: C.dim, width: 1.5 });
        g.label({ x: -7, y }, "0", { color: C.dim, size: 11, dy: -13 });
        values.forEach((v, i) => {
          const p: Vec = { x: x(v), y };
          const end = i === 0 || i === values.length - 1;
          g.point(p, { color: end ? C.ink : color, r: end ? 6 : 5 });
          g.label(p, num(v, 2), { color: end ? C.ink : color, size: 12, bold: true, dy: i % 2 ? -16 : 16 });
          if (i > 0) g.segment({ x: x(values[i - 1]), y: y + 0.12 }, { x: p.x, y: y + 0.12 }, { color, width: 3, alpha: 0.5 });
        });
      };
      const d = (b - a) / (k + 1);
      const arith = Array.from({ length: k + 2 }, (_, i) => a + i * d);
      const r = (b / a) ** (1 / (k + 1));
      const geo = Array.from({ length: k + 2 }, (_, i) => a * r ** i);
      line(1.2, arith, ARITH);
      g.label({ x: 7, y: 1.2 }, "arithmetic", { color: ARITH, size: 13, bold: true, dy: 30, align: "right" });
      line(-1.4, geo, GEO);
      g.label({ x: 7, y: -1.4 }, "geometric", { color: GEO, size: 13, bold: true, dy: 30, align: "right" });

      const note = (row: number, text: string, color: string): void => {
        g.label({ x: -7.2, y: 4.3 - row * 0.75 }, text, { color, size: 17, bold: true, align: "left" });
      };
      note(0, `d = (${b} − ${a}) ÷ ${k + 1} = ${num(d)}`, ARITH);
      note(1, `r = (${b} ÷ ${a})^(1/${k + 1}) = ${num(r)}`, GEO);
      if (k === 1) note(2, `means: ${num((a + b) / 2)} and ${num(Math.sqrt(a * b))}`, GOLD);
    },

    readout() {
      const [a, b, k] = [lo.value, hi.value, between.value];
      const rows: Readout[] = [
        { label: "Common difference", tex: `d = \\frac{${b} - ${a}}{${k + 1}} = ${num((b - a) / (k + 1)).replace("−", "-")}` },
        { label: "Common ratio", tex: `r = \\left(\\frac{${b}}{${a}}\\right)^{1/${k + 1}} = ${num((b / a) ** (1 / (k + 1)))}` },
      ];
      return rows;
    },

    likes: [
      {
        title: "Meeting halfway",
        text: "Two friends 18 km apart who walk toward each other at the same speed meet at the arithmetic mean of their positions. Splitting a price difference down the middle is the same average.",
      },
      {
        title: "Growth that compounds",
        text: "A town that grows from 2000 to 18 000 people in two decades, by the same factor each decade, had 6000 at the halfway mark, the geometric mean, not the 10 000 halfway between.",
      },
    ],

    uses: [
      {
        title: "Notes between octaves",
        text: "Each A on a piano is twice the frequency of the A below it. The 11 notes between are geometric means, so the 12 equal steps from 220 Hz to 440 Hz are each a ratio of $2^{1/12} \\approx 1.0595$. The note in the middle, six steps up, is $\\sqrt{220 \\cdot 440} \\approx 311.1$ Hz, not the arithmetic mean 330 Hz.",
        tags: ["music"],
        image: {
          src: octaveGeometricMeanImage,
          caption: "Halfway up the octave from 220 Hz to 440 Hz, six equal steps of 2^(1/12), is √(220 × 440) ≈ 311.1 Hz.",
          alt: "A piano keyboard of one octave with the A keys marked 220 Hz and 440 Hz and the key six steps up from the lower A in gold, marked 311.1 Hz, beside the line √(220 × 440) ≈ 311.1.",
        },
      },
      {
        title: "Camera stops",
        text: "Each full stop on a camera lens lets in half the light of the one before, and the f-numbers 1, 1.4, 2, 2.8, 4, 5.6, … go up by a ratio of $\\sqrt{2}$. So each is the geometric mean of its neighbours: 2.8 is about $\\sqrt{2 \\cdot 4} \\approx 2.83$.",
        tags: ["light", "art"],
        image: {
          src: fStopRatioStepsImage,
          caption: "Camera f-numbers go up by √2 each stop, so 2.8 ≈ √(2 × 4) is the geometric mean of its neighbours.",
          alt: "A row of lens openings shrinking from left to right, labelled f/1.4, f/2, f/2.8, f/4 and f/5.6, the f/2.8 opening in gold, beside the line √(2 × 4) ≈ 2.83.",
        },
      },
    ],
  };
});
