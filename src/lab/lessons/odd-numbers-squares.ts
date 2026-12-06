// The odd numbers add up to squares. The finished figure builds an n × n
// square from L-shaped layers, the k-th holding 2k − 1 cells: each layer is
// the difference of two squares, (k)² − (k − 1)², which is the next odd number.

import { C, tint } from "../draw.ts";
import type { Vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import rampBallOddStepsImage from "../../images/ramp-ball-odd-steps.svg";
import squarePlantingOddRowsImage from "../../images/square-planting-odd-rows.svg";

const ODD = C.cyan;
const EVEN = C.orange;
const O: Vec = { x: -7, y: -3.2 };

export default lesson((s) => {
  const n = s.slider({ label: "n =", at: { x: -7.6, y: -4.3 }, width: 5, min: 1, max: 9, value: 5, step: 1 });

  return {
    idea: {
      title: "Odd numbers make squares",
      text: "Each L-shaped layer of the square wraps one more row and column round the square inside it, so it holds $k^2 - (k - 1)^2 = 2k - 1$ cells, the next odd number. Stacked from the corner, the first $n$ layers fill an $n \\times n$ square: $1 + 3 + 5 + \\cdots + (2n - 1) = n^2$.",
    },

    draw(g) {
      const count = n.value;
      const v = Math.min(6.6 / count, 0.9);
      const cell = (p: number, q: number): Vec[] => [
        { x: O.x + p * v, y: O.y + q * v },
        { x: O.x + (p + 1) * v, y: O.y + q * v },
        { x: O.x + (p + 1) * v, y: O.y + (q + 1) * v },
        { x: O.x + p * v, y: O.y + (q + 1) * v },
      ];
      for (let k = 1; k <= count; k++) {
        const color = k % 2 ? ODD : EVEN;
        // The layer's cells: the top row of the k × k square and its right column.
        for (let i = 0; i < k; i++) {
          g.polygon(cell(i, k - 1), { color, fill: tint(color, 0.4), width: 1.5 });
          if (i < k - 1) g.polygon(cell(k - 1, i), { color, fill: tint(color, 0.4), width: 1.5 });
        }
        g.label({ x: O.x + (k - 0.5) * v, y: O.y + (k - 0.5) * v }, String(2 * k - 1), { color: C.ink, size: 13, bold: true });
      }
      const corners = [O, { x: O.x + count * v, y: O.y }, { x: O.x + count * v, y: O.y + count * v }, { x: O.x, y: O.y + count * v }];
      g.polygon(corners, { color: C.gold, width: 3, term: "square", feature: "area" });
      g.label({ x: 1, y: 2.2 }, "1 + 3 + 5 + ⋯ + (2n − 1) = n²", { color: C.ink, size: 18, bold: true, align: "left" });
      g.label({ x: 1, y: 1.3 }, "k² − (k − 1)² = 2k − 1", { color: C.dim, size: 16, bold: true, align: "left" });
    },

    readout() {
      const count = n.value;
      return [
        { label: "The last layer", tex: `${count}^2 - ${count - 1}^2 = ${2 * count - 1}` },
        { label: "The odd numbers", tex: Array.from({ length: count }, (_, i) => 2 * i + 1).join(" + ") },
      ];
    },

    key() {
      const count = n.value;
      return { label: "Their sum", tex: `${count}^2 = ${term("square", String(count * count))}`, tone: "good" };
    },

    likes: [
      {
        title: "Growing a square garden bed",
        text: "To grow a square bed of paving slabs by one slab each way, lay a row along one side, a row along the other, and one in the corner. A 3 by 3 bed needs $3 + 3 + 1 = 7$ more slabs to become 4 by 4, the fourth odd number.",
      },
    ],

    uses: [
      {
        title: "Falling distances",
        text: "Galileo found that a ball rolling from rest covers distances in the ratio 1, 3, 5, 7, … in equal ticks of time. The totals after each tick are 1, 4, 9, 16: the squares. That is why the distance fallen grows as the square of the time.",
        tags: ["nature"],
        image: {
          src: rampBallOddStepsImage,
          caption: "A ball rolling down a ramp covers 1, 3, 5 and 7 units in equal ticks of time, so after four ticks it has gone 16 units, four squared.",
          alt: "A ball shown at successive positions down a wooden ramp, with the gaps between positions labelled 1, 3, 5 and 7, beside 1 + 3 + 5 + 7 = 4².",
        },
      },
      {
        title: "Laying out a square planting",
        text: "A gardener setting out a square block of plants adds an odd number with each new row and column: 3 plants to go from 1 to 4, 5 to go to 9, 7 to go to 16. Counting the odd numbers tells them how many plants each larger square needs.",
        tags: ["gardening"],
        image: {
          src: squarePlantingOddRowsImage,
          caption: "A 3 by 3 block of plants grows to 4 by 4 by adding an L of 7 plants along one side and the bottom, the next odd number.",
          alt: "A bed of sixteen plants in a 4 by 4 grid, with the outer L of seven plants outlined in gold, beside 9 + 7 = 16.",
        },
      },
    ],
  };
});
