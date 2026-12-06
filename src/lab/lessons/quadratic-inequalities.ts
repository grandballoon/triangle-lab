// Quadratic inequalities. Whether x² + bx + c is positive or negative at x
// is whether the parabola is above or below the axis there, and it can only
// change sides at a root. An upward parabola is negative strictly between
// its two roots and positive outside them, and with no real roots the
// expression keeps one sign for every x. The finished figure colours the
// curve by its sign and shades the solutions of the inequality picked.

import { C } from "../draw.ts";
import { fmt } from "../geo.ts";
import { plot, onStage, texQuadratic, type Graph } from "../kit/algebra.ts";
import { texShiftSquared } from "../kit/coordinates.ts";
import { endpoint, num, numberLine, shade, type NumberLine } from "../kit/inequalities.ts";
import { lesson, type Readout } from "../scene.ts";
import ballAboveFifteenImage from "../../images/ball-above-fifteen.svg";
import stoppingWithinFortyImage from "../../images/stopping-within-forty.svg";

const GOLD = C.gold;
const ABOVE = C.green;
const BELOW = C.red;
const GRAPH: Graph = { origin: { x: 0, y: 0.4 }, unit: { x: 1, y: 0.75 } };
const AXIS: NumberLine = { y: 0.4, from: -7, to: 7, unit: 1 };
const SIGNS = ["< 0", "> 0", "≤ 0", "≥ 0"] as const;
type Sign = (typeof SIGNS)[number];

/** The solution set of (x − h)² + k compared with 0, as runs [lo, hi] with closed ends or not. */
function solutions(h: number, k: number, sign: Sign): { lo: number; hi: number; closed: boolean }[] {
  const strict = sign === "< 0" || sign === "> 0";
  const below = sign === "< 0" || sign === "≤ 0";
  if (k > 0) return below ? [] : [{ lo: -Infinity, hi: Infinity, closed: false }];
  if (k === 0) {
    if (below) return strict ? [] : [{ lo: h, hi: h, closed: true }];
    return strict ? [{ lo: -Infinity, hi: h, closed: false }, { lo: h, hi: Infinity, closed: false }] : [{ lo: -Infinity, hi: Infinity, closed: false }];
  }
  const r = Math.sqrt(-k);
  if (below) return [{ lo: h - r, hi: h + r, closed: !strict }];
  return [{ lo: -Infinity, hi: h - r, closed: !strict }, { lo: h + r, hi: Infinity, closed: !strict }];
}

/** The solution set in LaTeX. */
function texSet(h: number, k: number, sign: Sign): string {
  const runs = solutions(h, k, sign);
  if (runs.length === 0) return "\\text{no } x";
  const r = (v: number): string => fmt(v, 2);
  const parts = runs.map(({ lo, hi, closed }) => {
    const lt = closed ? "\\le" : "<";
    const gt = closed ? "\\ge" : ">";
    if (lo === -Infinity && hi === Infinity) return "\\text{every } x";
    if (lo === hi) return `x = ${r(lo)}`;
    if (lo === -Infinity) return `x ${lt} ${r(hi)}`;
    if (hi === Infinity) return `x ${gt} ${r(lo)}`;
    return `${r(lo)} ${lt} x ${lt} ${r(hi)}`;
  });
  return parts.join(" \\text{ or } ");
}

export default lesson((s) => {
  const sign = s.choice("Solve", SIGNS);
  const h = s.slider({ label: "h =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: -3, max: 3, value: 1, step: 0.5, format: (v) => num(v) });
  const k = s.slider({ label: "k =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: -4, max: 4, value: -4, step: 0.25, format: (v) => num(v, 2) });

  return {
    idea: {
      title: "The sign of a quadratic",
      text: "Where the parabola $y = (x - h)^2 + k$ is above the axis, drawn green, the expression is positive; where it is below, drawn red, negative. It can only change sides at a root, so an upward parabola is negative strictly between its two roots and positive outside them, and the gold runs on the axis are the $x$ that solve the inequality picked, with the roots kept for $\\le$ and $\\ge$. When it misses the axis it keeps one sign for every $x$: $(x - 1)^2 + 4 > 0$ always holds.",
    },

    draw(g) {
      const [H, K, S] = [h.value, k.value, sign.value];
      const fn = (x: number): number => (x - H) ** 2 + K;
      const roots = K < 0 ? [H - Math.sqrt(-K), H + Math.sqrt(-K)] : K === 0 ? [H] : [];

      numberLine(g, AXIS, { every: 1 });
      // The curve, green above the axis and red below.
      if (K < 0) {
        plot(g, GRAPH, fn, { color: ABOVE, width: 3, to: roots[0] });
        plot(g, GRAPH, fn, { color: BELOW, width: 3, from: roots[0], to: roots[1] });
        plot(g, GRAPH, fn, { color: ABOVE, width: 3, from: roots[1] });
      } else plot(g, GRAPH, fn, { color: ABOVE, width: 3 });
      g.point(onStage(GRAPH, { x: H, y: K }), { color: C.ink, r: 4 });

      for (const run of solutions(H, K, S)) {
        if (run.lo === run.hi) {
          endpoint(g, AXIS, run.lo, true, GOLD);
          continue;
        }
        shade(g, AXIS, run.lo, run.hi, GOLD);
        if (Number.isFinite(run.lo)) endpoint(g, AXIS, run.lo, run.closed, GOLD);
        if (Number.isFinite(run.hi)) endpoint(g, AXIS, run.hi, run.closed, GOLD);
      }
      g.label({ x: -7.6, y: 4.4 }, `(x − ${num(H)})² + ${num(K, 2)} ${S}`.replace("− −", "+ ").replace("+ −", "− "), { color: C.ink, size: 18, bold: true, align: "left" });
      for (const r of roots) g.label({ x: r, y: AXIS.y }, num(r, 2), { color: C.ink, size: 13, bold: true, dy: 16 });
    },

    readout() {
      const [H, K, S] = [h.value, k.value, sign.value];
      const rows: Readout[] = [
        { label: "Vertex form", tex: `y = ${texShiftSquared("x", H)}${K === 0 ? "" : K > 0 ? ` + ${fmt(K, 2)}` : ` - ${fmt(-K, 2)}`}` },
        { label: "Multiplied out", tex: `y = ${texQuadratic(1, -2 * H, H * H + K)}` },
      ];
      if (K < 0) {
        const r = Math.sqrt(-K);
        const fac = (v: number): string => (Math.abs(v) < 1e-9 ? "x" : `(x ${v > 0 ? "-" : "+"} ${fmt(Math.abs(v), 2)})`);
        rows.push({ label: "Roots", tex: `y = ${fac(H - r)}${fac(H + r)}` });
      } else {
        rows.push({ label: K === 0 ? "One double root" : "No real roots", tex: K === 0 ? `x = ${fmt(H)}` : `y \\ge ${fmt(K, 2)} > 0`, tone: "dim" });
      }
      rows.push({ label: `Solution of y ${S}`, tex: texSet(H, K, S), tone: "good" });
      return rows;
    },

    likes: [
      {
        title: "A road over hills and dips",
        text: "A road that runs over a hill and down into a valley is above sea level until it crosses that level, and below it until it crosses back. To know which stretches are under water you only need the crossing points, and which side the road is on between them.",
      },
      {
        title: "Two switches in a row",
        text: "Each factor is like a switch that is either up or down, flipping at its own root. Their product is negative when exactly one is down. Walking along the line past each root flips one switch, so the sign of the product changes at every crossing.",
      },
    ],

    uses: [
      {
        title: "How long a ball stays high",
        text: "A ball thrown straight up at 20 m/s is $h = 20t - 5t^2$ metres up after $t$ seconds. It is above 15 m when $20t - 5t^2 > 15$, that is $t^2 - 4t + 3 < 0$, or $(t - 1)(t - 3) < 0$. That holds between the roots: from 1 second to 3 seconds.",
        tags: ["sport"],
        image: {
          src: ballAboveFifteenImage,
          caption: "A ball thrown up at 20 m/s is above 15 m when (t − 1)(t − 3) < 0, between 1 and 3 seconds.",
          alt: "The height of a thrown ball plotted against time as a parabola, with a dashed line at 15 m and the arc above it in gold between t = 1 and t = 3.",
        },
      },
      {
        title: "Fast enough to stop in time",
        text: "Take a driver who reacts in 1 second and a car that brakes at 10 m/s². At $v$ m/s it covers $v$ metres before braking and $\\frac{v^2}{20}$ while braking. To stop within 40 m, $v + \\frac{v^2}{20} \\le 40$, which is $v^2 + 20v - 800 \\le 0$, or $(v + 40)(v - 20) \\le 0$. Speeds are positive, so $v \\le 20$ m/s, which is 72 km/h.",
        tags: ["travel"],
        image: {
          src: stoppingWithinFortyImage,
          caption: "Reaction distance v plus braking distance v²/20 is at most 40 m when (v + 40)(v − 20) ≤ 0: up to 20 m/s, or 72 km/h.",
          alt: "A car on a road with a 40 m mark ahead, split into a reaction stretch of 20 m and a braking stretch of 20 m, with v ≤ 20 m/s in gold.",
        },
      },
    ],
  };
});
