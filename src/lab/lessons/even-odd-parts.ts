// Every function is an even part plus an odd part. E(x) = (f(x) + f(−x))/2
// is even and O(x) = (f(x) − f(−x))/2 is odd, and they add back to f. The
// finished figure draws f with its even part in green and its odd part in
// cyan, and at x = a the two dots stack up to the gold point on f.

import { C } from "../draw.ts";
import { fmt } from "../geo.ts";
import { axes } from "../kit/algebra.ts";
import { num } from "../kit/coordinates.ts";
import { at, curve, evenPart, GRAPH, oddPart, shown, type Fn } from "../kit/functions.ts";
import { lesson, type Readout } from "../scene.ts";
import midSideStereoImage from "../../images/mid-side-stereo.svg";

const EVEN = C.green;
const ODD = C.cyan;
const GOLD = C.gold;

const RULES = ["x²/4 + x", "x³ − 3x + 1", "x² − 2"] as const;
type Rule = (typeof RULES)[number];

const FNS: Record<Rule, Fn> = {
  "x²/4 + x": (x) => (x * x) / 4 + x,
  "x³ − 3x + 1": (x) => x ** 3 - 3 * x + 1,
  "x² − 2": (x) => x * x - 2,
};

const TEX: Record<Rule, { f: string; even: string; odd: string }> = {
  "x²/4 + x": { f: "\\tfrac{1}{4}x^2 + x", even: "\\tfrac{1}{4}x^2", odd: "x" },
  "x³ − 3x + 1": { f: "x^3 - 3x + 1", even: "1", odd: "x^3 - 3x" },
  "x² − 2": { f: "x^2 - 2", even: "x^2 - 2", odd: "0" },
};

export default lesson((s) => {
  const rule = s.choice("f(x) =", RULES, "x²/4 + x");
  const a = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: -3.5, max: 3.5, value: 2, step: 0.25, format: (v) => num(v, 2) });

  return {
    idea: {
      title: "Even part plus odd part",
      text: "Every function splits as $f(x) = E(x) + O(x)$, where $E(x) = \\frac{f(x) + f(-x)}{2}$ is even and $O(x) = \\frac{f(x) - f(-x)}{2}$ is odd: swapping $x$ for $-x$ leaves $E$ alone and turns $O$ to $-O$. The green even part and the cyan odd part add up, at every $x$, to the height of the graph. For a polynomial the even part is its even powers and the odd part its odd powers, so $\\tfrac{1}{4}x^2 + x$ splits into $\\tfrac{1}{4}x^2$ and $x$.",
    },

    draw(g) {
      const fn = FNS[rule.value];
      const A = a.value;
      axes(g, GRAPH, { xName: "x", yName: "y" });
      curve(g, evenPart(fn), { color: EVEN, width: 2.5 });
      curve(g, oddPart(fn), { color: ODD, width: 2.5 });
      curve(g, fn, { color: g.accent, width: 3.5 });
      g.label({ x: -7.4, y: 4.4 }, "even part E", { color: EVEN, size: 15, bold: true, align: "left" });
      g.label({ x: -7.4, y: 3.7 }, "odd part O", { color: ODD, size: 15, bold: true, align: "left" });

      // At x = a, the odd part stacked on top of the even part reaches f(a).
      const [e, o, y] = [evenPart(fn)(A), oddPart(fn)(A), fn(A)];
      if (shown(A, e) && shown(A, y)) g.arrow(at(A, e), at(A, y), { color: ODD, width: 2, dash: [4, 4] });
      if (shown(A, e)) g.point(at(A, e), { color: EVEN, r: 5 });
      if (shown(A, o)) g.point(at(A, o), { color: ODD, r: 5 });
      if (shown(A, y)) {
        g.point(at(A, y), { color: GOLD, r: 7 });
        g.label(at(A, y), `f(${num(A, 2)}) = ${num(y, 2)}`, { color: GOLD, size: 14, bold: true, dx: 12, dy: 14, align: "left" });
      }
    },

    readout() {
      const fn = FNS[rule.value];
      const A = a.value;
      const tex = TEX[rule.value];
      const rows: Readout[] = [
        { label: "Function", tex: `f(x) = ${tex.f}` },
        { label: "Even part", tex: `E(x) = ${tex.even}` },
        { label: "Odd part", tex: `O(x) = ${tex.odd}` },
        {
          label: "At x = a",
          tex: `E(${fmt(A, 2)}) + O(${fmt(A, 2)}) = ${fmt(evenPart(fn)(A), 3)} + ${fmt(oddPart(fn)(A), 3)} = ${fmt(fn(A), 3)}`.replace("+ -", "- "),
          tone: "good",
        },
      ];
      return rows;
    },

    likes: [
      {
        title: "Average and half-difference",
        text: "Two friends earn 50 and 30. Their average, 40, stays the same if they swap jobs; half the difference, 10, only changes sign. Each pay is the average plus or minus that half-difference, $50 = 40 + 10$ and $30 = 40 - 10$, just as $f(a)$ and $f(-a)$ are $E(a) \\pm O(a)$.",
      },
    ],

    uses: [
      {
        title: "Mid and side in stereo sound",
        text: "Sound engineers split a stereo recording with left channel $L$ and right channel $R$ into mid $M = \\frac{L + R}{2}$ and side $S = \\frac{L - R}{2}$. Swapping left and right leaves $M$ alone and flips the sign of $S$: they are the even and odd parts under that swap, and $L = M + S$, $R = M - S$ rebuild the original.",
        tags: ["music", "electrical"],
        image: {
          src: midSideStereoImage,
          caption: "Mid (L + R)/2 is unchanged when left and right swap, and side (L − R)/2 changes sign, so L = M + S and R = M − S.",
          alt: "Two loudspeakers labelled L and R feeding two boxes, mid (L + R)/2 and side (L − R)/2, with a note that swapping L and R keeps M and turns S to −S.",
        },
      },
    ],
  };
});
