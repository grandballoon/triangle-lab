// Square roots of a complex number. Writing the root as x + yi and squaring
// gives two real equations, x² − y² = a and 2xy = b, which the length
// x² + y² = |w| makes easy to solve. The finished figure shows w and both
// roots, opposite each other at half w's angle on the dashed circle.

import { C } from "../draw.ts";
import { angleOf, both, fmt, inBox, snapToGrid, toDeg, TAU } from "../geo.ts";
import { cx, norm, plane, roots, size, texCx, texTerm, textCx, times, vector } from "../kit/complex.ts";
import { lesson, term } from "../scene.ts";
import mandelbrotOutlineImage from "../../images/mandelbrot-outline.svg";

const W = C.pink;
const ROOT = C.cyan;
const OTHER = C.violet;

/** A number for TeX, as an exact root where it is one. */
function exact(v: number): string {
  if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v));
  const sq = v * v;
  if (Math.abs(sq - Math.round(sq)) < 1e-9) return `${v < 0 ? "-" : ""}\\sqrt{${Math.round(sq)}}`;
  return fmt(v, 3);
}

export default lesson((s) => {
  const w = s.point(3, 4, { label: "w", color: W, constrain: both(snapToGrid(1), inBox(-6, 6, -4, 4)) });

  return {
    idea: {
      title: "Square roots of a complex number",
      text: "A square root $x + yi$ of $w = a + bi$ squares to $x^2 - y^2 + 2xyi$, so matching parts gives $x^2 - y^2 = a$ and $2xy = b$, and matching lengths gives $x^2 + y^2 = |w|$. Adding and subtracting those first and last equations give $x^2$ and $y^2$, and $2xy = b$ fixes the signs: for $w = 3 + 4i$ the roots are $\\pm(2 + i)$. Every nonzero $w$ has exactly two square roots, opposite each other, each with half $w$'s angle (the inner arc) or half a turn more.",
    },

    draw(g) {
      plane(g);
      const ww = cx(w.x, w.y);
      const [r1, r2] = roots(ww);
      if (size(ww) > 1e-9) {
        const a = ((angleOf(ww) % TAU) + TAU) % TAU;
        const half = ((angleOf(r1) % TAU) + TAU) % TAU;
        g.arc({ x: 0, y: 0 }, 1.6, 0, a, { color: W, width: 2 });
        g.arc({ x: 0, y: 0 }, 1.1, 0, half, { color: ROOT, width: 2.5 });
        g.circle({ x: 0, y: 0 }, size(r1), { color: C.faint, width: 1.5, dash: [3, 5] });
      }
      vector(g, ww, { color: W, label: `w = ${textCx(ww)}` });
      vector(g, r1, { color: ROOT, label: textCx(r1), term: "root" });
      vector(g, r2, { color: OTHER, label: textCx(r2) });
    },

    readout() {
      const ww = cx(w.x, w.y);
      const [a, b] = [w.x, w.y];
      const [r1] = roots(ww);
      const len = Math.sqrt(norm(ww));
      const rows = [
        { label: "Real and imaginary parts", tex: `x^2 - y^2 = ${a},\\quad 2xy = ${b}` },
        { label: "From the length", tex: `x^2 + y^2 = \\sqrt{${texTerm(a)}^2 + ${texTerm(b)}^2} = ${exact(len)}` },
        { label: "So", tex: `x^2 = ${fmt((len + a) / 2, 3)},\\quad y^2 = ${fmt((len - a) / 2, 3)}` },
        { label: "Check", tex: `(${texCx(r1, 3)})^2 = ${texCx(times(r1, r1), 3)}` },
      ];
      if (size(ww) > 1e-9) {
        rows.push({ label: "Angles", tex: `\\tfrac12 \\times ${fmt(toDeg(((angleOf(ww) % TAU) + TAU) % TAU), 1)}^\\circ = ${fmt(toDeg(((angleOf(r1) % TAU) + TAU) % TAU), 1)}^\\circ` });
      }
      return rows;
    },

    key() {
      const [r1] = roots(cx(w.x, w.y));
      // Both parts printed in full, so the key keeps its shape as w moves.
      const parts = `${fmt(r1.x, 3)} ${r1.y < 0 ? "-" : "+"} ${fmt(Math.abs(r1.y), 3)}i`;
      return { label: "The two roots", tex: `\\sqrt{w} = \\pm(${term("root", parts)})`, tone: "good" };
    },

    likes: [
      {
        title: "Halving a journey round a roundabout",
        text: "If going twice round part of a roundabout brings you to a certain exit, then once is half that turn. But a full lap brings you back where you began, so half a lap more also works when doubled. That is why there are two square roots, half a turn apart.",
      },
      {
        title: "Guess and check",
        text: "Finding $\\sqrt{-5 + 12i}$ is like finding two numbers from their product and difference of squares. Try $x = 2$, $y = 3$: $2^2 - 3^2 = -5$ and $2 \\cdot 2 \\cdot 3 = 12$. So $\\sqrt{-5 + 12i} = 2 + 3i$, as guessing a factor pair solves a puzzle about whole numbers.",
      },
    ],

    uses: [
      {
        title: "The Mandelbrot set",
        text: "Pick a complex number $c$, start from $z = 0$, and keep replacing $z$ by $z^2 + c$. For $c = -1$ the values go $0, -1, 0, -1, \\ldots$ forever; for $c = 1$ they go $0, 1, 2, 5, 26, \\ldots$ off to infinity. The numbers $c$ that stay bounded make the Mandelbrot set, whose famous pictures are drawn by testing each pixel this way.",
        tags: ["art", "computing"],
        image: {
          src: mandelbrotOutlineImage,
          caption: "The Mandelbrot set: the numbers c for which repeating z → z² + c, starting from 0, never runs off to infinity.",
          alt: "The dark heart-shaped main body and round side bulb of the Mandelbrot set outlined in blue on a pair of axes, with the thin line out to −2 and the cusp marked 1/4.",
        },
      },
    ],
  };
});
