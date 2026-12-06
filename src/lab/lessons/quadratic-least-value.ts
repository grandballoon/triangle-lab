// The least value of a quadratic. Completing the square writes
// x² − 2ax + a² + b as (x − a)² + b, and the square is never negative, so the
// whole is at least b, reached only at x = a. The finished figure draws the
// curve, its lowest point and the floor y = b it never goes below.

import { C } from "../draw.ts";
import { fmt } from "../geo.ts";
import { plot, onStage, texQuadratic, type Graph } from "../kit/algebra.ts";
import { texShiftSquared } from "../kit/coordinates.ts";
import { num } from "../kit/inequalities.ts";
import { lesson, term } from "../scene.ts";
import fuelCheapestSpeedImage from "../../images/fuel-cheapest-speed.svg";

const GOLD = C.gold;
const GRAPH: Graph = { origin: { x: 0, y: -1.6 }, unit: { x: 1, y: 0.5 } };

export default lesson((s) => {
  const a = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: -3.5, max: 3.5, value: 3, step: 0.5, format: (v) => num(v) });
  const b = s.slider({ label: "b =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: -3, max: 5, value: 2, step: 0.5, format: (v) => num(v) });

  return {
    idea: {
      title: "The least value of a quadratic",
      text: "Completing the square writes a quadratic as a square plus a constant: $x^2 - 6x + 11 = (x - 3)^2 + 2$. The square is never negative, so the whole is at least $2$, and it is exactly $2$ only where the square is $0$, at $x = 3$. In general $y = (x - a)^2 + b$ never goes below the gold floor $y = b$, and touches it only at its lowest point, $x = a$.",
    },

    draw(g) {
      const [A, B] = [a.value, b.value];
      g.segment(onStage(GRAPH, { x: -7.6, y: 0 }), onStage(GRAPH, { x: 7.6, y: 0 }), { color: C.dim, width: 2 });
      g.segment({ x: 0, y: -2.8 }, { x: 0, y: 4.8 }, { color: C.dim, width: 2 });
      for (let v = -7; v <= 7; v++) if (v) g.label(onStage(GRAPH, { x: v, y: 0 }), String(v).replace("-", "−"), { color: C.dim, size: 11, dy: -14 });
      plot(g, GRAPH, (x) => (x - A) ** 2 + B, { color: g.accent, width: 3 });
      const v = onStage(GRAPH, { x: A, y: B });
      g.segment(onStage(GRAPH, { x: -7.6, y: B }), onStage(GRAPH, { x: 7.6, y: B }), { color: GOLD, width: 2, dash: [8, 6], term: "least" });
      g.point(v, { color: GOLD, r: 6 });
      g.label(v, `least value ${num(B)} at x = ${num(A)}`, { color: GOLD, size: 15, bold: true, dy: -22 });
    },

    readout() {
      const [A, B] = [a.value, b.value];
      return [
        { label: "Multiplied out", tex: `y = ${texQuadratic(1, -2 * A, A * A + B)}` },
        { label: "Completed square", tex: `y = ${texShiftSquared("x", A)} ${B < 0 ? "-" : "+"} ${fmt(Math.abs(B))}` },
      ];
    },

    key() {
      return { label: "Least value", tex: `y \\ge ${term("least", fmt(b.value))}`, tone: "good" };
    },

    likes: [
      {
        title: "The bottom of a bowl",
        text: "A marble dropped into a round bowl rolls to the lowest point and stays there. Writing a quadratic as $(x - a)^2 + b$ is finding the bottom of its bowl: $b$ is the lowest height, at $x = a$, because the square can only add to it.",
      },
    ],

    uses: [
      {
        title: "The cheapest speed",
        text: "Suppose a car's fuel use at $v$ km/h is $0.002v^2 - 0.32v + 18.8$ litres per 100 km. Completing the square gives $0.002(v - 80)^2 + 6$, which is at least 6, and equals 6 only at 80 km/h. Driving at 50 or at 110 km/h both cost $0.002 \\cdot 900 + 6 = 7.8$ litres.",
        tags: ["travel"],
        image: {
          src: fuelCheapestSpeedImage,
          caption: "Fuel use 0.002(v − 80)² + 6 litres per 100 km is least, 6 litres, at 80 km/h.",
          alt: "A bowl-shaped curve of fuel use against speed from 40 to 120 km/h, its lowest point in gold at 80 km/h and 6 litres, with 7.8 marked at 50 and 110.",
        },
      },
    ],
  };
});
