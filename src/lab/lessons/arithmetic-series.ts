// Arithmetic series. Each term is the last plus a fixed difference d, so the
// terms stand as a staircase of columns. The finished figure sets a copy of
// the staircase upside down on top of it: every column then holds
// first + last, the two make an n × (first + last) rectangle, and the sum is
// half of it.

import { C, tint } from "../draw.ts";
import { fmt, type Vec } from "../geo.ts";
import { listText } from "../kit/sequences.ts";
import { lesson, term, type Readout } from "../scene.ts";
import seatRowsTotalImage from "../../images/seat-rows-total.svg";
import pipePileRowsImage from "../../images/pipe-pile-rows.svg";

const STAIR = C.cyan;
const COPY = C.violet;
const GOLD = C.gold;

export default lesson((s) => {
  const first = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 2.8, min: 1, max: 5, value: 1, step: 1 });
  const diff = s.slider({ label: "d =", at: { x: -3.8, y: -4.3 }, width: 2.8, min: 0, max: 3, value: 1, step: 1 });
  const count = s.slider({ label: "n =", at: { x: 0, y: -4.3 }, width: 2.8, min: 2, max: 10, value: 6, step: 1 });

  const series = (): { a: number; d: number; n: number; last: number; sum: number } => {
    const [a, d, n] = [first.value, diff.value, count.value];
    const last = a + (n - 1) * d;
    return { a, d, n, last, sum: (n * (a + last)) / 2 };
  };

  return {
    idea: {
      title: "Half a rectangle",
      text: "An arithmetic sequence goes up by the same amount each time, $a, a + d, a + 2d, \\ldots$, so its terms stand as a staircase whose last column is $a + (n - 1)d$. A copy turned upside down fits on top, shortest column on tallest, so every column holds first + last and the two staircases fill an $n$ by (first + last) rectangle. The series, one staircase, is half of it: $S = \\frac{n}{2}(\\text{first} + \\text{last})$, which makes $1 + 2 + \\cdots + 100 = \\frac{100 \\cdot 101}{2} = 5050$.",
    },

    draw(g) {
      const { a, n, last, sum } = series();
      const terms = Array.from({ length: n }, (_, k) => a + k * diff.value);
      const top = a + last;
      const w = Math.min(0.8, 7 / n);
      const u = Math.min(w, 6.2 / top);
      const O: Vec = { x: -7.4, y: -2.7 };
      const at = (p: number, q: number): Vec => ({ x: O.x + p * w, y: O.y + q * u });
      const box = (p0: number, q0: number, p1: number, q1: number): Vec[] => [at(p0, q0), at(p1, q0), at(p1, q1), at(p0, q1)];
      const note = (row: number, text: string, color: string): void => {
        g.label({ x: 0.6, y: 3.6 - row * 0.8 }, text, { color, size: 18, bold: true, align: "left" });
      };
      const cells = (k: number, q0: number, h: number, color: string, id?: string): void => {
        g.polygon(box(k, q0, k + 1, q0 + h), { color, fill: tint(color, 0.3), width: 2, term: id });
        if (u > 0.22) for (let j = 1; j < h; j++) g.segment(at(k, q0 + j), at(k + 1, q0 + j), { color, width: 1, alpha: 0.5 });
      };

      // The staircase, and the copy turned over on top of it.
      terms.forEach((t, k) => {
        cells(k, 0, t, STAIR, "sum");
        cells(k, t, terms[n - 1 - k], COPY);
      });
      g.label(at(n / 2, 0), `n = ${n} terms`, { color: C.dim, size: 14, bold: true, dy: -14 });
      g.segment(at(n, 0), at(n, top), { color: GOLD, width: 2.5 });
      g.label(at(n, top / 2), `${fmt(a)} + ${fmt(last)} = ${fmt(top)}`, { color: GOLD, size: 14, bold: true, dx: 8, align: "left" });

      note(0, listText(terms, 5, " + "), STAIR);
      note(1, `rectangle: ${n} × ${fmt(top)} = ${fmt(n * top)}`, C.ink);
      note(2, `half of it: ${fmt(sum)}`, GOLD);
    },

    readout() {
      const { a, d, n, last } = series();
      const rows: Readout[] = [
        { label: "Last term", tex: `a + (n - 1)d = ${a} + (${n} - 1) \\cdot ${d} = ${last}` },
        { label: "Each column", tex: `\\text{first} + \\text{last} = ${a} + ${last} = ${a + last}` },
      ];
      return rows;
    },

    key() {
      const { a, n, last, sum } = series();
      return { label: "Arithmetic series", tex: `S = \\frac{${n}}{2}(${a} + ${last}) = ${term("sum", fmt(sum))}` };
    },

    likes: [
      {
        title: "Adding a column of figures from both ends",
        text: "Asked to add 1 to 100, write the list forwards and again backwards underneath. Each pair down the page adds to 101, there are 100 pairs, and that counts every number twice: 5050.",
      },
      {
        title: "Saving a little more each week",
        text: "Put 1 coin in a jar the first week, 2 the next, and so on for a year. The first and last weeks together give 53, as do the second and second-last, so 52 weeks hold $26 \\cdot 53 = 1378$ coins.",
      },
    ],

    uses: [
      {
        title: "Seats in a theatre",
        text: "A theatre has 20 seats in its front row and each row behind has 2 more, for 15 rows. The back row has $20 + 14 \\cdot 2 = 48$ seats, and the hall seats $\\frac{15}{2}(20 + 48) = 510$, without counting row by row.",
        tags: ["building"],
        image: {
          src: seatRowsTotalImage,
          caption: "Rows of 20, 22, 24, … 48 seats, 15 rows in all, hold 15 × (20 + 48) ÷ 2 = 510 seats.",
          alt: "A fan of curved rows of seats widening toward the back, the front row marked 20 seats and the back row 48 seats in gold, beside the lines 15 rows, 15 × (20 + 48) ÷ 2 = 510.",
        },
      },
      {
        title: "A pile of pipes",
        text: "Pipes stacked in a yard lie in rows that shrink by one: 12 on the bottom up to 5 on top. That is $12 - 5 + 1 = 8$ rows, holding $\\frac{8}{2}(12 + 5) = 68$ pipes, which a supplier can count from the bottom and top rows alone.",
        tags: ["plumbing", "building"],
        image: {
          src: pipePileRowsImage,
          caption: "Rows of 12 down to 5 pipes are 8 rows, holding 8 × (12 + 5) ÷ 2 = 68 pipes.",
          alt: "Pipe ends stacked in rows from 12 at the bottom to 5 at the top, the bottom and top rows outlined in gold, beside the lines 8 rows, 8 × (12 + 5) ÷ 2 = 68.",
        },
      },
    ],
  };
});
