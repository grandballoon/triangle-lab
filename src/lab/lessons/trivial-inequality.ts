// The trivial inequality. The square of any real number is at least 0, and
// is 0 only for 0 itself, so a sum of squares is 0 only when each square is.
// The finished figure is y = x² with the squares of a and b as heights.

import { C } from "../draw.ts";
import { fmt } from "../geo.ts";
import { plot, onStage, type Graph } from "../kit/algebra.ts";
import { num } from "../kit/inequalities.ts";
import { lesson, term } from "../scene.ts";
import squaredErrorsCancelImage from "../../images/squared-errors-cancel.svg";

const SA = C.cyan;
const SB = C.pink;
const GOLD = C.gold;
const GRAPH: Graph = { origin: { x: 0, y: -1.6 }, unit: { x: 1, y: 0.5 } };
export default lesson((s) => {
  const a = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: -3.5, max: 3.5, value: 3, step: 0.5, format: (v) => num(v) });
  const b = s.slider({ label: "b =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: -3.5, max: 3.5, value: 2, step: 0.5, format: (v) => num(v) });

  return {
    idea: {
      title: "Squares are never negative",
      text: "For every real number $x$, $x^2 \\ge 0$: a positive times a positive is positive, a negative times a negative is positive too, and $0^2 = 0$. So the curve $y = x^2$ never dips below the axis, and touches it only at $x = 0$. This is the trivial inequality, and it means squares cannot cancel: $a^2 + b^2$, the cyan height and the pink one together, is $0$ only when $a = 0$ and $b = 0$.",
    },

    draw(g) {
      const [A, B] = [a.value, b.value];
      g.segment(onStage(GRAPH, { x: -7.6, y: 0 }), onStage(GRAPH, { x: 7.6, y: 0 }), { color: C.dim, width: 2 });
      g.segment({ x: 0, y: -2.8 }, { x: 0, y: 4.8 }, { color: C.dim, width: 2 });
      for (let v = -7; v <= 7; v++) if (v) g.label(onStage(GRAPH, { x: v, y: 0 }), String(v).replace("-", "−"), { color: C.dim, size: 11, dy: -14 });
      plot(g, GRAPH, (x) => x * x, { color: g.accent, width: 3 });
      for (const [v, color] of [[A, SA], [B, SB]] as const) {
        const p = onStage(GRAPH, { x: v, y: v * v });
        g.segment(onStage(GRAPH, { x: v, y: 0 }), p, { color, width: 4, term: "sum" });
        g.point(p, { color, r: 6 });
        g.label(p, `${num(v)}² = ${num(v * v, 2)}`, { color, size: 15, bold: true, dx: v >= 0 ? 12 : -12, align: v >= 0 ? "left" : "right" });
      }
      const zero = A === 0 && B === 0;
      g.label({ x: 0, y: -2.4 }, zero ? "a = b = 0: the only way to get 0" : "a² + b² > 0", { color: zero ? GOLD : C.ink, size: 15, bold: true, dx: 10, align: "left" });
    },

    readout() {
      const [A, B] = [a.value, b.value];
      return [
        { label: "Square of a", tex: `${fmt(A)}^2 = ${fmt(A * A, 2)} ${A === 0 ? "= 0" : "> 0"}` },
        { label: "Square of b", tex: `${fmt(B)}^2 = ${fmt(B * B, 2)} ${B === 0 ? "= 0" : "> 0"}` },
      ];
    },

    key() {
      const [A, B] = [a.value, b.value];
      return { label: "Sum of squares", tex: `a^2 + b^2 = ${term("sum", fmt(A * A + B * B, 2))} \\ge 0`, tone: "good" };
    },

    likes: [
      {
        title: "Debts cannot hide in a square",
        text: "Add up gains and losses and a loss can cancel a gain, leaving 0. Square each one first and every entry becomes a gain, so the total is 0 only if every entry was 0. Squares keep track of size and throw away direction.",
      },
    ],

    uses: [
      {
        title: "Why errors are squared",
        text: "Two measurements that are 2 too high and 2 too low have errors adding to $2 + (-2) = 0$, as if both were right. Their squares add to $4 + 4 = 8$. A sum of squared errors is $0$ only when every error is $0$, which is why fitting a line or model to data makes the sum of squares as small as it can.",
        tags: ["computing"],
        image: {
          src: squaredErrorsCancelImage,
          caption: "Errors of +2 and −2 add to 0 and hide both mistakes; their squares add to 4 + 4 = 8.",
          alt: "Two data points above and below a line by 2, with the sums 2 + (−2) = 0 and 2² + (−2)² = 8, the squares drawn as boxes on the gaps and the 8 in gold.",
        },
      },
    ],
  };
});
