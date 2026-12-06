// The quadratic formula, read off the graph. Every parabola y = ax² + bx + c
// is symmetric about the line x = −b/2a, so its roots sit the same distance
// either side of it. Completing the square finds that distance, √D / 2|a|
// with D = b² − 4ac, and the sign of D says whether there are two roots, one,
// or no crossing at all. The finished figure draws the mirror line, the reach
// either side and the count D gives.

import { C } from "../draw.ts";
import { fmt } from "../geo.ts";
import { axes, EPS, onStage, plot, realRoots, texQuadratic, type Graph } from "../kit/algebra.ts";
import { par } from "../kit/coordinates.ts";
import { lesson, term, type Readout } from "../scene.ts";
import ballOverFenceImage from "../../images/ball-over-fence.svg";
import gateBraceImage from "../../images/gate-brace.svg";

const AXIS = C.violet;
const ROOT = C.gold;
const REACH = C.cyan;
const GRAPH: Graph = { origin: { x: 0, y: 0 }, unit: { x: 1, y: 2 } };

export default lesson((s) => {
  const a = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 3.4, min: -3, max: 3, value: 1, step: 0.5, format: (v) => fmt(v) });
  const b = s.slider({ label: "b =", at: { x: -2.4, y: -4.3 }, width: 3.4, min: -8, max: 8, value: -2, step: 0.5, format: (v) => fmt(v) });
  const c = s.slider({ label: "c =", at: { x: 2.8, y: -4.3 }, width: 3.4, min: -8, max: 8, value: -2, step: 0.5, format: (v) => fmt(v) });

  const discriminant = (): number => {
    const raw = b.value * b.value - 4 * a.value * c.value;
    return Math.abs(raw) < EPS ? 0 : raw;
  };

  return {
    idea: {
      title: "The quadratic formula",
      text: "Every parabola $y = ax^2 + bx + c$ is symmetric about the violet mirror line $x = -\\frac{b}{2a}$, so its roots sit the same cyan reach either side of it. Completing the square finds that reach: $\\left(x + \\frac{b}{2a}\\right)^2 = \\frac{b^2 - 4ac}{4a^2}$, so $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$. The discriminant $D = b^2 - 4ac$ counts the roots: two when $D > 0$, one double root where the parabola touches the axis when $D = 0$, and no real root when $D < 0$.",
    },

    draw(g) {
      const [A, B, Cc] = [a.value, b.value, c.value];
      axes(g, GRAPH, { xName: "x" });
      plot(g, GRAPH, (x) => A * x * x + B * x + Cc, { color: g.accent });
      if (A === 0) {
        g.label({ x: -7.7, y: 4.5 }, "a = 0: a line, not a quadratic", { color: C.red, size: 17, bold: true, align: "left" });
        return;
      }

      const mid = -B / (2 * A);
      const vertex = onStage(GRAPH, { x: mid, y: A * mid * mid + B * mid + Cc });
      const foot = onStage(GRAPH, { x: mid, y: 0 });
      g.line(foot, { x: foot.x, y: foot.y + 1 }, { color: AXIS, width: 2, dash: [8, 6], term: "mirror" });
      g.point(vertex, { color: AXIS, r: 5 });
      g.label(foot, `x = ${fmt(mid, 2)}`.replace("-", "−"), { color: AXIS, size: 13, dx: 8, dy: vertex.y > foot.y ? -16 : 16, align: "left" });

      const roots = realRoots(A, B, Cc);
      for (const r of roots) g.point(onStage(GRAPH, { x: r, y: 0 }), { color: ROOT, r: 7 });
      if (roots.length === 2) {
        for (const r of roots) g.arrow(foot, onStage(GRAPH, { x: r, y: 0 }), { color: REACH, width: 3, term: "reach" });
        g.label(onStage(GRAPH, { x: roots[1], y: 0 }), fmt(roots[1], 3).replace("-", "−"), { color: ROOT, size: 13, dy: vertex.y > foot.y ? 18 : -18 });
        g.label(onStage(GRAPH, { x: roots[0], y: 0 }), fmt(roots[0], 3).replace("-", "−"), { color: ROOT, size: 13, dy: vertex.y > foot.y ? 18 : -18 });
      }
      const D = discriminant();
      const count = D > 0 ? "two real roots" : D === 0 ? "one double root" : "no real roots";
      g.label({ x: -7.7, y: 4.5 }, `D = ${fmt(D, 3)}`.replace("-", "−") + `: ${count}`, { color: D < 0 ? C.dim : ROOT, size: 18, bold: true, align: "left", term: "disc" });
    },

    readout() {
      const [A, B, Cc] = [a.value, b.value, c.value];
      const equation: Readout = { label: "Equation", tex: `${texQuadratic(A, B, Cc)} = 0` };
      if (A === 0) return [equation, { label: "Not a quadratic", tex: "a = 0", tone: "warn" }];
      const D = discriminant();
      const mid = -B / (2 * A);
      const reach = Math.sqrt(Math.abs(D)) / (2 * Math.abs(A));
      const rows: Readout[] = [
        { label: "Mirror line", tex: `${term("mirror", "x = -\\frac{b}{2a}")} = ${fmt(mid, 3)}` },
        {
          label: "Completed square",
          tex: `\\left(x + ${par(B / (2 * A), 3)}\\right)^2 = ${fmt(-Cc / A, 3)} + ${fmt((B / (2 * A)) ** 2, 4)} = ${fmt(D / (4 * A * A), 4)}`,
        },
      ];
      if (D >= 0) {
        rows.push({
          label: D === 0 ? "One double root" : "Roots",
          // A double root has no reach to point at.
          tex: `x = ${fmt(mid, 3)} \\pm ${D > 0 ? term("reach", "\\frac{\\sqrt{D}}{2|a|}") : "\\frac{\\sqrt{D}}{2|a|}"} = ${fmt(mid, 3)} \\pm ${fmt(reach, 3)}`,
          tone: "good",
        });
      } else {
        rows.push({ label: "No real roots", tex: `\\sqrt{D}\\ \\text{is not real}`, tone: "dim" });
      }
      return rows;
    },

    key() {
      const [A, B, Cc] = [a.value, b.value, c.value];
      return { label: "Discriminant", tex: `D = ${par(B)}^2 - 4(${fmt(A)})(${fmt(Cc)}) = ${term("disc", fmt(discriminant(), 3))}` };
    },

    likes: [
      {
        title: "Watching a thrown ball pass a window",
        text: "A ball tossed up to a friend rises and falls along an arc that is the same on both sides of its highest point. So it passes any given height twice, equally far either side of the top: the mirror line, plus or minus a reach. Ask about exactly the top and the two passes merge into one, $D = 0$; ask about a height above the top and the ball never gets there, $D < 0$.",
      },
      {
        title: "Hanging a picture on two hooks",
        text: "To hang a picture centred on a wall, you find the middle first, then measure the same distance out to each side for the two hooks. The formula places the roots the same way: the middle is $-\\frac{b}{2a}$, and $\\frac{\\sqrt{b^2 - 4ac}}{2a}$ is how far to measure out.",
      },
    ],

    uses: [
      {
        title: "A diagonal brace for a gate",
        text: "A gate is to be 0.6 m wider than it is tall, and the diagonal brace you have is 2 m long. Pythagoras gives $h^2 + (h + 0.6)^2 = 4$, or $2h^2 + 1.2h - 3.64 = 0$, which does not factor nicely. The formula gives $h \\approx 1.08$: the gate is about 1.08 m tall and 1.68 m wide.",
        tags: ["carpentry", "building"],
        image: {
          src: gateBraceImage,
          caption: "A gate wider than it is tall with a 2 m diagonal brace: Pythagoras gives a quadratic that does not factor, and the formula gives a gate about 1.08 m tall.",
          alt: "A wooden gate between two posts with a diagonal brace, the brace and the gate's bottom and side shown as a gold dashed right triangle.",
        },
      },
      {
        title: "Will the ball get that high?",
        text: "A ball kicked upward at 10 m/s from 1 m up has height $-4.9t^2 + 10t + 1$ metres. Does it ever reach 3 m, the top of a fence? Setting the height to 3 gives $-4.9t^2 + 10t - 2 = 0$, with discriminant $100 - 4(4.9)(2) = 60.8 > 0$: yes, without working out when.",
        tags: ["sport"],
        image: {
          src: ballOverFenceImage,
          caption: "A ball kicked towards a fence: the discriminant of the height equation is positive, so the ball does rise above the 3 m fence top.",
          alt: "A child kicking a ball towards a wooden fence, with a gold dashed line level with the fence top marked 3 and the ball's gold dashed parabola rising above it.",
        },
      },
    ],
  };
});
