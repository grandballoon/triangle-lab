// Pascal's triangle. Entry k of row n counts the paths down to it, n moves of
// which k go right, so it is n choose k; and it is the sum of the two above
// it, since every path arrives from one of them. The finished figure shows a
// path to the chosen entry and arrows from its two parents. The binomial
// theorem is its own lesson, binomial-theorem; row sums, 2^n, are subsets'.

import { C, tint } from "../draw.ts";
import type { Vec } from "../geo.ts";
import { choose, subsets } from "../kit/counting.ts";
import { lesson, term } from "../scene.ts";
import galtonBoardRowImage from "../../images/galton-board-row.svg";

const ROWS = 8;
const GOLD = C.gold;
const PATH = C.cyan;
const PARENT = C.pink;

/** Where entry k of row n sits. */
const spot = (n: number, k: number): Vec => ({ x: (k - n / 2) * 1.05, y: 3.9 - n * 0.8 });

export default lesson((s) => {
  const n = s.slider({ label: "row n =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 0, max: ROWS, value: 4, step: 1 });
  const k = s.slider({ label: "entry k =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 0, max: ROWS, value: 2, step: 1 });

  return {
    idea: {
      title: "Paths down Pascal's triangle",
      text: "Each number in the triangle is the sum of the two above it, the pink arrows. Entry $k$ of row $n$, counting both from 0, is also the number of paths down to it, like the cyan one, each move going down to the left or to the right: of the $n$ moves, choose which $k$ go right, so the entry is $\\binom{n}{k}$. The two agree because every path arrives from one of the two entries above, which is Pascal's rule, $\\binom{n}{k} = \\binom{n-1}{k-1} + \\binom{n-1}{k}$.",
    },

    draw(g, f) {
      // The slider can reach past n; bring it back so it shows the k drawn.
      if (k.value > n.value) k.value = n.value;
      const N = n.value;
      const K = Math.min(k.value, N);
      const tick = Math.floor(f.time / 1.2);

      // A path to the chosen entry: the moves that go right, cycling through all of them.
      if (N > 0) {
        const rights = subsets(
          Array.from({ length: N }, (_, i) => i),
          K,
        );
        const pick = rights[tick % rights.length];
        const pts: Vec[] = [spot(0, 0)];
        let col = 0;
        for (let m = 0; m < N; m++) {
          if (pick.includes(m)) col++;
          pts.push(spot(m + 1, col));
        }
        g.path(pts, { color: PATH, width: 4, term: "paths" });
        for (const j of [K - 1, K]) {
          if (j < 0 || j > N - 1) continue;
          g.arrow(spot(N - 1, j), spot(N, K), { color: PARENT, width: 2.5 });
        }
      }

      for (let row = 0; row <= ROWS; row++) {
        for (let j = 0; j <= row; j++) {
          const p = spot(row, j);
          const target = row === N && j === K;
          const parent = row === N - 1 && (j === K - 1 || j === K);
          const color = target ? GOLD : parent ? PARENT : C.ink;
          if (target) g.circle(p, 0.36, { color: GOLD, fill: tint(GOLD, 0.18), width: 2, term: "entry" });
          g.label(p, String(choose(row, j)), { color, size: 15, bold: true, term: parent ? (j === K - 1 ? "left" : "right") : undefined });
        }
      }

      const side = { x: 5.9, y: 3.4 };
      g.label(side, `C(${N}, ${K}) = ${choose(N, K)}`, { color: GOLD, size: 18, bold: true });
      g.label({ x: side.x, y: side.y - 0.8 }, `${N} moves, ${K} right`, { color: PATH, size: 14, bold: true });
    },

    readout() {
      const N = n.value;
      const K = Math.min(k.value, N);
      if (N === 0) return [{ label: "Top", tex: "\\binom{0}{0} = 1", tone: "dim" }];
      if (K === 0 || K === N) return [{ label: "Edge", tex: `\\binom{${N}}{${K}} = 1 \\text{, with only one entry above}`, tone: "dim" }];
      return [
        {
          label: "Pascal's rule",
          tex: `\\binom{${N - 1}}{${K - 1}} + \\binom{${N - 1}}{${K}} = ${term("left", `${choose(N - 1, K - 1)}`)} + ${term("right", `${choose(N - 1, K)}`)}`,
          tone: "good",
        },
      ];
    },

    key() {
      const N = n.value;
      const K = Math.min(k.value, N);
      return { label: "Paths down", tex: `\\binom{${N}}{${K}} = ${term("entry", `${choose(N, K)}`)}` };
    },

    likes: [
      {
        title: "Walking a city grid",
        text: "Walking from one corner of a grid of streets to the opposite one, always heading east or south, every route is a choice of which blocks go east. The number of routes to each corner is the sum of the routes to the two corners just before it, the way Pascal's triangle grows.",
      },
      {
        title: "Tossing coins",
        text: "Toss four coins and the 16 ways they can land split by the number of heads as 1, 4, 6, 4, 1. Two heads is the most common result because there are 6 ways to choose which two coins show them.",
      },
    ],

    uses: [
      {
        title: "Balls through a peg board",
        text: "A ball dropped through 8 rows of pegs goes left or right at each, so it reaches the bin $k$ places from the left by $\\binom{8}{k}$ of the $2^8 = 256$ paths. Drop many balls and the bins fill in the proportions 1, 8, 28, 56, 70, 56, 28, 8, 1: a heap highest in the middle, the shape of so many measurements in nature.",
        tags: ["nature", "game-design"],
        image: {
          src: galtonBoardRowImage,
          caption: "After 8 rows of pegs, the 256 paths reach the bins 1, 8, 28, 56, 70, 56, 28, 8, 1 ways: row 8 of Pascal's triangle.",
          alt: "A triangle of pegs above nine bins whose bars rise to a gold middle bin, labelled 1, 8, 28, 56, 70, 56, 28, 8, 1.",
        },
      },
    ],
  };
});
