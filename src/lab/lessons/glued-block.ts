// People who must stand together. Glue Ann and Ben into one block: that
// leaves n − 1 things to line up, in (n − 1)! ways, and the block itself
// reads Ann–Ben or Ben–Ann, so there are 2 · (n − 1)! rows. The finished
// figure shows the block as one wide gold seat in a row of n − 1 seats, the
// shrinking choices under each, and the ×2 for the swap inside the block.

import { C, tint } from "../draw.ts";
import type { Vec } from "../geo.ts";
import { factorial, ordering } from "../kit/counting.ts";
import { lesson, term } from "../scene.ts";
import weddingTableCoupleImage from "../../images/wedding-table-couple.svg";
import bookSetShelfImage from "../../images/book-set-shelf.svg";

const PEOPLE = ["Ann", "Ben", "Cal", "Dee", "Eve", "Fay", "Gus"];
const COLORS = [C.gold, C.cyan, C.pink, C.green, C.violet, C.orange, C.blue];
const GOLD = C.gold;
const BOX = 1.35;
const GAP = 0.25;
const ROW_Y = 1.2;

export default lesson((s) => {
  const n = s.slider({ label: "people", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 2, max: 7, value: 5, step: 1 });

  return {
    idea: {
      title: "Gluing a block",
      text: "When Ann and Ben must stand together, glue them into one gold block. That leaves $n - 1$ things to line up, in $(n-1)!$ ways, and the block itself reads Ann then Ben or Ben then Ann, the $\\times 2$. So there are $2 \\cdot (n-1)!$ rows with the two side by side: for 5 people, $2 \\cdot 4! = 48$ of the $5! = 120$.",
    },

    draw(g, f) {
      const N = n.value;
      const total = 2 * factorial(N - 1);
      // One of the rows at a time, changing every few seconds.
      const k = Math.floor(f.time / 1.4) % total;
      const flip = k % 2 === 1;
      const units = ordering([-1, ...Array.from({ length: N - 2 }, (_, i) => i + 2)], Math.floor(k / 2));

      // Everyone, along the top, Ann and Ben joined by a gold bar.
      const top = Array.from({ length: N }, (_, i) => ({ x: (i - (N - 1) / 2) * (BOX + GAP), y: 3.7 }));
      g.segment(top[0], top[1], { color: GOLD, width: 4 });
      top.forEach((p, i) => {
        g.point(p, { color: COLORS[i], r: 8 });
        g.label(p, PEOPLE[i], { color: COLORS[i], size: 12, bold: true, dy: -18 });
      });

      const seat = (p: Vec, w: number, gold: boolean): void => {
        g.polygon(
          [
            { x: p.x - w / 2, y: p.y - 0.62 },
            { x: p.x + w / 2, y: p.y - 0.62 },
            { x: p.x + w / 2, y: p.y + 0.62 },
            { x: p.x - w / 2, y: p.y + 0.62 },
          ],
          { color: gold ? GOLD : C.dim, fill: tint(gold ? GOLD : C.ink, 0.06), width: gold ? 2.5 : 1.5, term: gold ? "block" : undefined },
        );
      };
      const person = (p: Vec, who: number): void => {
        g.point({ x: p.x, y: p.y + 0.12 }, { color: COLORS[who], r: 9 });
        g.label({ x: p.x, y: p.y - 0.36 }, PEOPLE[who], { color: COLORS[who], size: 13, bold: true });
      };

      const widths = units.map((u) => (u === -1 ? 2 * BOX + 0.1 : BOX));
      const span = widths.reduce((t, w) => t + w, 0) + GAP * (units.length - 1);
      let x = -span / 2;
      const spots: Vec[] = [];
      units.forEach((u, i) => {
        const w = widths[i];
        const p = { x: x + w / 2, y: ROW_Y };
        spots.push(p);
        if (u === -1) {
          seat(p, w, true);
          (flip ? [1, 0] : [0, 1]).forEach((who, j) => person({ x: p.x + (j - 0.5) * (BOX * 0.95), y: p.y }, who));
        } else {
          seat(p, w, false);
          person(p, u);
        }
        x += w + GAP;
      });
      spots.forEach((p, i) => {
        g.label({ x: p.x, y: p.y - 1.15 }, String(N - 1 - i), { color: C.ink, size: 18, bold: true });
        if (i > 0) g.label({ x: (p.x + spots[i - 1].x) / 2, y: p.y - 1.15 }, "×", { color: C.dim, size: 16, bold: true });
      });
      const block = spots[units.indexOf(-1)];
      g.label({ x: block.x, y: ROW_Y + 1.0 }, "× 2", { color: GOLD, size: 16, bold: true, term: "swap" });
      g.label({ x: 0, y: -1.5 }, `2 × ${N - 1}! = ${total} rows`, { color: GOLD, size: 20, bold: true, term: "together" });
    },

    readout() {
      const N = n.value;
      return [
        { label: "Inside the block", tex: `\\text{Ann, Ben or Ben, Ann: } ${term("swap", "2")}` },
        { label: "Every row of everyone", tex: `${N}! = ${factorial(N)}`, tone: "dim" },
      ];
    },

    key() {
      const N = n.value;
      return { label: "Rows together", tex: `2 \\cdot (n - 1)! = 2 \\cdot ${N - 1}! = ${term("together", `${2 * factorial(N - 1)}`)}` };
    },

    likes: [
      {
        title: "A couple at the cinema",
        text: "A couple who want to sit side by side can be treated as one wide guest when the row is planned, then swapped left for right at the end. That is the glued block, and the swap is the factor of 2.",
      },
      {
        title: "Carriages on a train",
        text: "Two carriages that are coupled together move round the yard as one long carriage. Shunting the train into an order only has to place that pair once, and the pair can still face either way.",
      },
    ],

    uses: [
      {
        title: "Seating a wedding table",
        text: "A planner seating 8 guests in a row, with one couple who must sit together, has $2 \\cdot 7! = 10{,}080$ layouts to choose from rather than $8! = 40{,}320$. Gluing the couple first keeps every layout counted, and keeps out every one that splits them.",
        tags: ["home"],
        image: {
          src: weddingTableCoupleImage,
          caption: "The couple are boxed together as one seat-block among 7, which can be ordered in 7! ways, and the curved arrow is the factor of 2 for swapping them.",
          alt: "Eight guests seated in a row behind a long table, two of them framed by a gold dashed box with a curved two-way arrow above, and the label 2 · 7! beneath.",
        },
      },
      {
        title: "Books in a set",
        text: "A shelf of 6 books, two of which are volumes of one set that must stand side by side, can be arranged in $2 \\cdot 5! = 240$ ways. If the set must also stand in order, volume 1 then volume 2, the swap is gone and there are $5! = 120$.",
        tags: ["home"],
        image: {
          src: bookSetShelfImage,
          caption: "Volumes 1 and 2 of a set are glued into one block, leaving 5 items to arrange in 5! ways, times 2 for the order of the two volumes.",
          alt: "A shelf of six books of different colours and heights, two matching blue volumes marked 1 and 2 framed by a gold dashed box, labelled 2 · 5!.",
        },
      },
    ],
  };
});
