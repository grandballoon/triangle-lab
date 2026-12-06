// Simplifying a square root with an area model. A square of area n has side
// √n. When n = k²·m, the square cuts into a k-by-k grid of squares of area m,
// each with side √m, so its side is k of them laid end to end: √n = k√m.
// The finished figure shows the grid, the k small sides and the factoring.

import { C, tint } from "../draw.ts";
import { fmt } from "../geo.ts";
import { lesson, term, type Readout } from "../scene.ts";
import pipeOffset45Image from "../../images/pipe-offset-45-travel.svg";
import squareFrameBraceImage from "../../images/square-frame-brace.svg";

const SIDE = 5.6;
const CORNER = { x: -5.4, y: -2.7 };
const CELL = C.cyan;

/** n as k²·m with k as large as it can be, so m has no square factor. */
export function squareFactor(n: number): { k: number; m: number } {
  for (let k = Math.floor(Math.sqrt(n)); k >= 1; k--) {
    if (n % (k * k) === 0) return { k, m: n / (k * k) };
  }
  return { k: 1, m: n };
}

/** √n in simplest form, as TeX. */
export function simplestTex(n: number): string {
  const { k, m } = squareFactor(n);
  if (m === 1) return String(k);
  return k === 1 ? `\\sqrt{${m}}` : `${k}\\sqrt{${m}}`;
}

export default lesson((s) => {
  const area = s.slider({ label: "n =", at: { x: -6, y: -4.3 }, width: 10, min: 2, max: 100, value: 72, step: 1 });

  return {
    idea: {
      title: "Simplifying a square root",
      text: "A square of area $n$ has side $\\sqrt{n}$. When $n = k^2 m$, the square cuts into a $k \\times k$ grid of small squares of area $m$, each with side $\\sqrt{m}$, and $k$ of those small sides line up along the gold edge. So $\\sqrt{k^2 m} = k\\sqrt{m}$, and $\\sqrt{72} = 6\\sqrt2$. Taking the largest square factor leaves the root in simplest form, with no square factor but 1 left under it.",
    },

    draw(g) {
      const n = area.value;
      const { k, m } = squareFactor(n);
      const cell = SIDE / k;
      const outline = { color: C.ink, width: 3 };
      const corners = [
        CORNER,
        { x: CORNER.x + SIDE, y: CORNER.y },
        { x: CORNER.x + SIDE, y: CORNER.y + SIDE },
        { x: CORNER.x, y: CORNER.y + SIDE },
      ];

      g.polygon(corners, { ...outline, fill: tint(CELL, 0.08) });
      for (let i = 1; i < k; i++) {
        g.segment({ x: CORNER.x + i * cell, y: CORNER.y }, { x: CORNER.x + i * cell, y: CORNER.y + SIDE }, { color: CELL, width: 1.5 });
        g.segment({ x: CORNER.x, y: CORNER.y + i * cell }, { x: CORNER.x + SIDE, y: CORNER.y + i * cell }, { color: CELL, width: 1.5 });
      }
      if (k <= 7) {
        for (let i = 0; i < k; i++) {
          for (let j = 0; j < k; j++) {
            g.label({ x: CORNER.x + (i + 0.5) * cell, y: CORNER.y + (j + 0.5) * cell }, String(m), { color: C.ink, size: k <= 4 ? 16 : 12, dy: -5 });
          }
        }
      }

      // The side, as k small sides end to end.
      const below = CORNER.y - 0.45;
      for (let i = 0; i < k; i++) {
        const a = { x: CORNER.x + i * cell + 0.06, y: below };
        const b = { x: CORNER.x + (i + 1) * cell - 0.06, y: below };
        g.segment(a, b, { color: C.gold, width: 4, term: "sides" });
      }
      g.label({ x: CORNER.x - 0.4, y: CORNER.y + SIDE / 2 }, `√${n}`, { color: C.gold, size: 16, bold: true, align: "right", dy: -6 });

      // The factoring, beside the square.
      const right = CORNER.x + SIDE + 0.8;
      g.label({ x: right, y: 2.4 }, `${n} = ${k}² × ${m}`, { color: C.ink, size: 18, bold: true, align: "left" });
      g.label({ x: right, y: 1.2 }, k === 1 ? "no square factor" : `${k} × ${k} grid of ${m}s`, { color: C.dim, size: 15, align: "left" });
      const simple = m === 1 ? String(k) : k === 1 ? `√${m}` : `${k}√${m}`;
      g.label({ x: right, y: -0.4 }, `√${n} = ${simple}`, { color: C.gold, size: 20, bold: true, align: "left" });
    },

    readout() {
      const n = area.value;
      const { k, m } = squareFactor(n);
      const rows: Readout[] = [
        { label: "The side", tex: `\\sqrt{${n}} \\approx ${fmt(Math.sqrt(n), 3)}` },
        { label: "Largest square factor", tex: `${n} = ${k * k} \\cdot ${m} = ${k}^2 \\cdot ${m}` },
      ];
      if (k > 1 && m > 1) rows.push({ label: "Check", tex: `${k} \\times ${fmt(Math.sqrt(m), 4)} \\approx ${fmt(k * Math.sqrt(m), 3)}` });
      return rows;
    },

    key() {
      const n = area.value;
      const { k, m } = squareFactor(n);
      return { label: "Small sides along the edge", tex: `\\sqrt{${n}} = ${term("sides", String(k))} \\cdot \\sqrt{${m}}`, tone: "good" };
    },

    likes: [
      {
        title: "Packing a crate",
        text: "To say how long a row of boxes is, you count the boxes and multiply by one box's length. A root in simplest form is said the same way: $6\\sqrt2$ is six lengths of $\\sqrt2$ in a row, which says far more about it than $\\sqrt{72}$ does.",
      },
      {
        title: "Taking out pairs",
        text: "Write $72 = 2 \\cdot 2 \\cdot 2 \\cdot 3 \\cdot 3$ and pull out each matched pair of factors: one pair of 2s and one of 3s come out as a single 2 and a single 3, and the odd 2 stays under the root. That gives $2 \\cdot 3 \\sqrt2 = 6\\sqrt2$, the same as the grid.",
      },
    ],

    uses: [
      {
        title: "Bracing a square frame",
        text: "The diagonal of a square with side $s$ is $\\sqrt{s^2 + s^2} = \\sqrt{2s^2} = s\\sqrt2$. A brace across a 12-foot square frame is $\\sqrt{288} = 12\\sqrt2 \\approx 16.97$ feet, about 16 feet $11\\tfrac58$ inches. If the measured diagonal is longer or shorter, the frame is out of square.",
        tags: ["carpentry", "building", "trade-tricks"],
        image: {
          src: squareFrameBraceImage,
          caption: "A diagonal brace across a 12-foot square frame is √288 = 12√2 feet long, about 16 feet 11⅝ inches.",
          alt: "A square timber frame with a diagonal brace, two sides marked 12 ft and the brace marked 12√2.",
        },
      },
      {
        title: "A 45° pipe offset",
        text: "When a pipe jogs sideways with two 45° fittings, the slanted run between them is the diagonal of a square whose side is the offset. Plumbers multiply the offset by 1.414 to get the travel: an offset of 10 inches needs $10\\sqrt2 \\approx 14.1$ inches of travel. The 1.414 is $\\sqrt2$.",
        tags: ["plumbing", "trade-tricks"],
        image: {
          src: pipeOffset45Image,
          caption: "Plumbers find the travel of a 45° offset by multiplying the offset by 1.414: the travel is the diagonal of a square, o√2.",
          alt: "Two parallel pipes joined by a slanted 45° run with round fittings at the bends, the offset between them marked o by a gold dashed line and the slanted travel marked o√2.",
        },
      },
    ],
  };
});
