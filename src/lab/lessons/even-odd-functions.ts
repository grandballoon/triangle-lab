// Even and odd functions. f is even when f(−x) = f(x): its graph is its own
// mirror image in the y-axis. f is odd when f(−x) = −f(x): half a turn about
// the origin carries its graph onto itself. The finished figure draws both
// images of the graph at once, the mirror image dashed green and the
// half-turn dashed cyan, with the points they make of (a, f(a)) ringed: an
// even graph lies on its mirror image, an odd one on its half-turn, and a
// graph that is neither lies on neither.

import { C } from "../draw.ts";
import { fmt } from "../geo.ts";
import { axes } from "../kit/algebra.ts";
import { num } from "../kit/coordinates.ts";
import { at, curve, GRAPH, parity, shown, WINDOW, type Fn } from "../kit/functions.ts";
import { lesson, type Idea, type Readout } from "../scene.ts";
import archMirrorHalfImage from "../../images/arch-mirror-half.svg";

const P_COLOR = C.gold;
const Q_COLOR = C.violet;
const MIRROR = C.green;
const TURN = C.cyan;

const RULES = ["x² − 2", "x³ − 3x", "x²/4 + x", "x³ − 3x + 1"] as const;
type Rule = (typeof RULES)[number];

const FNS: Record<Rule, Fn> = {
  "x² − 2": (x) => x * x - 2,
  "x³ − 3x": (x) => x ** 3 - 3 * x,
  "x²/4 + x": (x) => (x * x) / 4 + x,
  "x³ − 3x + 1": (x) => x ** 3 - 3 * x + 1,
};

const TEX: Record<Rule, string> = {
  "x² − 2": "x^2 - 2",
  "x³ − 3x": "x^3 - 3x",
  "x²/4 + x": "\\tfrac{1}{4}x^2 + x",
  "x³ − 3x + 1": "x^3 - 3x + 1",
};

const IDEAS: Record<Rule, Idea> = {
  "x² − 2": {
    title: "Even: a mirror in the y-axis",
    text: "A function is even when $f(-x) = f(x)$ for every $x$: the inputs $a$ and $-a$ give the same output. Then the graph is its own mirror image in the $y$-axis, and the dashed green mirror image lies right on it. For $f(x) = x^2 - 2$, $f(-a) = (-a)^2 - 2 = a^2 - 2 = f(a)$; any function built from even powers of $x$ is even.",
  },
  "x³ − 3x": {
    title: "Odd: half a turn about the origin",
    text: "A function is odd when $f(-x) = -f(x)$: the outputs at $a$ and $-a$ are opposite. Then $(a, f(a))$ and $(-a, -f(a))$ are both on the graph with the origin halfway between, and half a turn about the origin carries the graph onto itself: the dashed cyan half-turn lies right on it. For $x^3 - 3x$, $f(2) = 2$ and $f(-2) = -2$; an odd function defined at $0$ has $f(0) = 0$.",
  },
  "x²/4 + x": {
    title: "Neither even nor odd",
    text: "Most functions are neither even nor odd. For $\\tfrac{1}{4}x^2 + x$, $f(2) = 3$ but $f(-2) = -1$, which is neither $3$ nor $-3$, and one such input settles it: the dashed green mirror image and the dashed cyan half-turn both miss the graph.",
  },
  "x³ − 3x + 1": {
    title: "A constant spoils oddness",
    text: "The odd function $x^3 - 3x$ lifted by $1$ is no longer odd: $f(0) = 1$, not $0$, and $f(-a) = -f(a) + 2$. Its dashed cyan half-turn is the graph moved down two units, and the dashed green mirror image misses too, so $x^3 - 3x + 1$ is neither even nor odd.",
  },
};

export default lesson((s) => {
  const rule = s.choice("f(x) =", RULES, "x² − 2");
  const a = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 0, max: 3.5, value: 1.5, step: 0.25, format: (v) => num(v, 2) });

  return {
    idea: () => IDEAS[rule.value],

    draw(g) {
      const fn = FNS[rule.value];
      const mirror: Fn = (x) => fn(-x);
      const turned: Fn = (x) => -fn(-x);
      axes(g, GRAPH, { xName: "x", yName: "y" });
      const A = a.value;

      g.segment(at(0, WINDOW.ymin), at(0, WINDOW.ymax), { color: MIRROR, width: 4, alpha: 0.35 });
      g.point(at(0, 0), { color: TURN, r: 6 });
      curve(g, fn, { color: g.accent, width: 3 });
      curve(g, mirror, { color: MIRROR, width: 2, dash: [8, 6] });
      curve(g, turned, { color: TURN, width: 2, dash: [8, 6] });

      // Where (a, f(a)) goes under each symmetry: across the y-axis, or half a turn about the origin.
      const [yp, yq] = [fn(A), fn(-A)];
      if (shown(A, yp) && shown(-A, yp)) {
        g.segment(at(A, yp), at(-A, yp), { color: MIRROR, width: 2, dash: [3, 5] });
        g.circle(at(-A, yp), g.px(10), { color: MIRROR, width: 2 });
      }
      if (shown(A, yp) && shown(-A, -yp)) {
        g.segment(at(A, yp), at(-A, -yp), { color: TURN, width: 2, dash: [3, 5] });
        g.circle(at(-A, -yp), g.px(10), { color: TURN, width: 2 });
      }
      if (shown(A, yp)) {
        g.point(at(A, yp), { color: P_COLOR, r: 7 });
        g.label(at(A, yp), `f(${num(A, 2)}) = ${num(yp, 2)}`, { color: P_COLOR, size: 14, bold: true, dx: 12, dy: 14, align: "left" });
      }
      if (shown(-A, yq) && A > 0) {
        g.point(at(-A, yq), { color: Q_COLOR, r: 7 });
        g.label(at(-A, yq), `f(${num(-A, 2)}) = ${num(yq, 2)}`, { color: Q_COLOR, size: 14, bold: true, dx: -12, dy: 14, align: "right" });
      }
    },

    readout() {
      const fn = FNS[rule.value];
      const A = a.value;
      const kind = parity(fn);
      const verdict = kind === "even" ? "\\text{even: } f(-x) = f(x)" : kind === "odd" ? "\\text{odd: } f(-x) = -f(x)" : "\\text{neither even nor odd}";
      const rows: Readout[] = [
        { label: "Function", tex: `f(x) = ${TEX[rule.value]}` },
        { label: "At a and −a", tex: `f(${fmt(A, 2)}) = ${fmt(fn(A), 3)},\\quad f(${fmt(-A, 2)}) = ${fmt(fn(-A), 3)}` },
        { label: "Symmetry", tex: verdict, tone: kind === "neither" ? "warn" : "good" },
      ];
      return rows;
    },

    likes: [
      {
        title: "A butterfly's wings",
        text: "A butterfly's left wing is the mirror image of its right, so knowing one tells you the other. An even function's graph is like that across the $y$-axis: draw the right half and the left half follows.",
      },
      {
        title: "A playing card's face",
        text: "Many playing cards look the same after you turn them upside down: each pip in the top half has a twin in the bottom half, opposite through the centre. An odd function's graph has that half-turn symmetry about the origin.",
      },
    ],

    uses: [
      {
        title: "Building half an arch",
        text: "An arch whose profile is an even function of the distance from its centre line is the same on both sides, so a mason cuts the curved template for one half and turns it over for the other. With the centre on the $y$-axis, $h(-x) = h(x)$: the height 1.5 m left of centre equals the height 1.5 m right of it.",
        tags: ["building", "carpentry"],
        image: {
          src: archMirrorHalfImage,
          caption: "An arch's profile is even about its centre line, h(−x) = h(x), so one template, flipped, cuts both halves.",
          alt: "A stone arch over a doorway with a dashed vertical centre line, the right half of its curve traced in gold and a template shape flipped across to the left half, with the label h(−x) = h(x).",
        },
      },
    ],
  };
});
