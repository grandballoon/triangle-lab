// The sum of the squares. Three copies of 1², 2², …, n² tile a rectangle
// (2n + 1) wide and 1 + 2 + ⋯ + n tall. The finished figure stacks a band of
// height k for each k: a k × k square at each end, cyan and violet, and
// between them k gold strips of length 2(n − k) + 1. The gold strips are the
// third copies, each square cut into its odd strips 1, 3, 5, … (its L-shaped
// layers straightened out). So 3·Σk² = (2n + 1)·n(n + 1)/2.

import { C, tint, type Draw } from "../draw.ts";
import type { Vec } from "../geo.ts";
import { lesson, term, type Readout } from "../scene.ts";
import chessboardSquaresImage from "../../images/chessboard-squares.svg";

const LEFT = C.cyan;
const RIGHT = C.violet;
const STRIP = C.gold;

/** The rectangle with corners a and b. */
function rect(g: Draw, a: Vec, b: Vec, color: string, fill: number, id?: string): void {
  g.polygon(
    [a, { x: b.x, y: a.y }, b, { x: a.x, y: b.y }],
    { color, fill: tint(color, fill), width: 1.5, term: id },
  );
}

export default lesson((s) => {
  const count = s.slider({ label: "n =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 1, max: 6, value: 4, step: 1 });

  const sums = (): { n: number; triangle: number; squares: number } => {
    const n = count.value;
    return { n, triangle: (n * (n + 1)) / 2, squares: (n * (n + 1) * (2 * n + 1)) / 6 };
  };

  return {
    idea: {
      title: "Three copies make a rectangle",
      text: "Three copies of $1^2 + 2^2 + \\cdots + n^2$ fit exactly into a rectangle $2n + 1$ wide and $1 + 2 + \\cdots + n = \\frac{n(n + 1)}{2}$ tall. Each band of height $k$ holds a $k \\times k$ square at either end, one copy in cyan and one in violet, and the gold strips between them are the third copy, every square cut into its odd strips $1, 3, 5, \\ldots$ So $3(1^2 + \\cdots + n^2) = (2n + 1)\\frac{n(n + 1)}{2}$, and the sum of the squares is $\\frac{n(n + 1)(2n + 1)}{6}$: $1 + 4 + 9 + 16 = \\frac{4 \\cdot 5 \\cdot 9}{6} = 30$.",
    },

    draw(g) {
      const { n, triangle } = sums();
      const width = 2 * n + 1;
      const u = Math.min(7 / width, 7.2 / triangle);
      const O: Vec = { x: -7.4, y: -3.6 };
      const at = (x: number, y: number): Vec => ({ x: O.x + x * u, y: O.y + y * u });

      let base = 0;
      for (let k = n; k >= 1; k--) {
        rect(g, at(0, base), at(k, base + k), LEFT, 0.3, "sum");
        rect(g, at(width - k, base), at(width, base + k), RIGHT, 0.3);
        for (let row = 0; row < k; row++) rect(g, at(k, base + row), at(width - k, base + row + 1), STRIP, 0.22);
        base += k;
      }
      g.label(at(width / 2, 0), `${width} wide`, { color: C.dim, size: 13, bold: true, dy: -12 });
      g.label(at(width, triangle / 2), `${triangle} tall`, { color: C.dim, size: 13, bold: true, dx: 8, align: "left" });
    },

    readout() {
      const { n, triangle, squares } = sums();
      const rows: Readout[] = [
        { label: "Height", tex: `1 + 2 + \\cdots + ${n} = ${triangle}` },
        { label: "Three copies", tex: `3 \\cdot ${squares} = ${2 * n + 1} \\cdot ${triangle} = ${3 * squares}`, tone: "good" },
      ];
      return rows;
    },

    key() {
      const { n, squares } = sums();
      return { label: "Sum of the squares", tex: `1^2 + \\cdots + ${n}^2 = \\frac{${n} \\cdot ${n + 1} \\cdot ${2 * n + 1}}{6} = ${term("sum", String(squares))}` };
    },

    likes: [
      {
        title: "Three ways to stack the same blocks",
        text: "Build a stepped pyramid of cubes, one on top, then a 2 by 2 layer, down to an $n$ by $n$ base. Three such pyramids, turned and fitted together, nearly fill a box; the picture here does the same with flat squares, cutting the third copy into strips so that nothing is left over.",
      },
    ],

    uses: [
      {
        title: "Counting the squares on a chessboard",
        text: "A chessboard holds squares of every size: 64 of 1 by 1, 49 of 2 by 2, down to a single 8 by 8. That is $1^2 + 2^2 + \\cdots + 8^2 = \\frac{8 \\cdot 9 \\cdot 17}{6} = 204$ squares in all, a favourite puzzle answer.",
        tags: ["game-design"],
        image: {
          src: chessboardSquaresImage,
          caption: "Squares of every size hide on a chessboard, a 1 by 1, a 2 by 2, a 3 by 3 and so on up to the whole board, and counting them all gives 1² + 2² + … + 8² = 204.",
          alt: "A wooden chessboard with gold dashed outlines around a single square, a 2 by 2 block, a 3 by 3 block, and the whole 8 by 8 board.",
        },
      },
    ],
  };
});
