// Sums and products modulo m. Where a walk round a clock of m hours ends
// depends only on where its pieces land, so a sum or a product can be
// reduced first. The finished figure draws the operation picked on the
// clock: a walk of a and then b for a sum, b hops of a mod m for a product,
// both ending on the gold hour.

import { C, tint } from "../draw.ts";
import { mod } from "../kit/integers.ts";
import { clockFace, spot, walk, R } from "../kit/clock.ts";
import { lesson, term, type Idea } from "../scene.ts";
import castingOutNinesImage from "../../images/casting-out-nines.svg";
import hashTableSlotsImage from "../../images/hash-table-slots.svg";

const A = C.cyan;
const B = C.pink;
const LAND = C.gold;
/** The most hops of a product drawn. */
const HOPS = 12;

const OPS = ["a + b", "a × b"] as const;

export default lesson((s) => {
  const op = s.choice("Operation", OPS);
  const m = s.slider({ label: "m =", at: { x: -7.6, y: -4.3 }, width: 2.8, min: 2, max: 12, value: 12, step: 1 });
  const a = s.slider({ label: "a =", at: { x: -3.8, y: -4.3 }, width: 2.8, min: 0, max: 40, value: 17, step: 1 });
  const b = s.slider({ label: "b =", at: { x: 0, y: -4.3 }, width: 2.8, min: 0, max: 40, value: 10, step: 1 });
  const sum = (): boolean => op.value === "a + b";

  const idea = (): Idea => ({
    title: "Only the remainders matter",
    text: sum()
      ? "To add on a clock of $m$ hours, walk $a$ hours on and then $b$ more. Where the second walk ends depends only on where the first one landed and on $b \\bmod m$, so the sum can be reduced first: $17 + 10 \\equiv 5 + 10 = 15 \\equiv 3 \\pmod{12}$. Seventeen hours and then ten more after midnight is 3 o'clock, the gold hour."
      : "A product $ab$ is $b$ walks of $a$ hours each, and each walk moves the hand on by only $a \\bmod m$, the hops drawn round the clock. So the product can be reduced first: $17 \\cdot 10 \\equiv 5 \\cdot 10 = 50 \\equiv 2 \\pmod{12}$, and indeed $170 = 14 \\cdot 12 + 2$, the gold hour. Reducing early keeps the numbers small however large they start.",
  });

  return {
    idea,

    draw(g) {
      const [M, X, Y] = [m.value, a.value, b.value];
      clockFace(g, M);
      const right = (y: number, text: string, color: string, size = 16) => g.label({ x: 1.2, y }, text, { color, size, bold: true, align: "left" });
      if (sum()) {
        walk(g, M, 0, X, A, R - 0.35);
        walk(g, M, X, Y, B, R - 0.8);
        g.point(spot(X, M), { color: A, r: 6 });
        g.point(spot(X + Y, M), { color: LAND, r: 8, term: "land" });
        right(2.4, `${X} steps, then ${Y} more`, C.ink);
        right(1.4, `${X} + ${Y} = ${X + Y}`, C.ink);
        right(0.4, `≡ ${mod(X, M)} + ${mod(Y, M)} ≡ ${mod(X + Y, M)}`, LAND);
        return;
      }
      // b walks of a, each only its remainder in effect, marked hour by hour.
      const hops = Math.min(Y, HOPS);
      const r0 = mod(X, M);
      for (let i = 0; i < hops; i++) {
        const p = spot(i * r0, M, R - 0.4 - i * 0.12);
        const q = spot((i + 1) * r0, M, R - 0.4 - (i + 1) * 0.12);
        g.arrow(p, q, { color: tint(B, 0.4 + (0.6 * (i + 1)) / hops), width: 2 });
      }
      g.point(spot(X * Y, M), { color: LAND, r: 8, term: "land" });
      right(2.4, `${Y} walks of ${X}${Y > HOPS ? ` (first ${HOPS} shown)` : ""}`, B, Y > HOPS ? 14 : 16);
      right(1.4, `${X} × ${Y} = ${X * Y}`, C.ink);
      right(0.4, `≡ ${r0} × ${mod(Y, M)} ≡ ${mod(X * Y, M)}`, LAND);
    },

    readout() {
      const [M, X, Y] = [m.value, a.value, b.value];
      return [{ label: "Reduced first", tex: `${mod(X, M)} ${sum() ? "+" : "\\cdot"} ${mod(Y, M)} = ${sum() ? mod(X, M) + mod(Y, M) : mod(X, M) * mod(Y, M)}` }];
    },

    key() {
      const [M, X, Y] = [m.value, a.value, b.value];
      const value = sum() ? X + Y : X * Y;
      return {
        label: sum() ? "Sum" : "Product",
        tex: `${X} ${sum() ? "+" : "\\cdot"} ${Y} \\equiv ${term("land", `${mod(value, M)}`)} \\pmod{${M}}`,
        tone: "good",
      };
    },

    likes: [
      {
        title: "Odd and even",
        text: "Odd and even are arithmetic modulo 2: odd plus odd is even, odd times odd is odd. You can tell $317 \\cdot 455 + 1$ is even without multiplying, since it is odd times odd, plus one.",
      },
      {
        title: "Shift patterns",
        text: "A nurse on a 4-day rota who works 9 extra days lands on the same point of the rota as one who works 1 extra day, since $9 \\equiv 1 \\pmod 4$. Only the leftover days after whole rotas move the pattern on.",
      },
    ],

    uses: [
      {
        title: "Checking a sum by casting out nines",
        text: "Bookkeepers once checked long additions by working modulo 9, where a number is congruent to its digit sum. If $3456 + 789 = 4245$, then $18 + 24 \\equiv 0 + 6 = 6$ and $4245$ has digit sum $15 \\equiv 6$: they agree, so the sum is probably right. A mismatch shows a mistake at once.",
        tags: ["money", "trade-tricks"],
        image: {
          src: castingOutNinesImage,
          caption: "Each number is replaced by its digit sum modulo 9: 0 plus 6 gives 6, matching the 6 from the total, so the addition checks out.",
          alt: "A ledger page with 3456 plus 789 equals 4245, and beside each line in gold its digit sum reduced modulo 9: 18 to 0, 24 to 6, then 0 + 6 = 6 boxed together with 15 to 6, and a green tick.",
        },
      },
      {
        title: "Hashing in a computer",
        text: "A computer filing a record in one of 1000 slots often takes a big number made from the record, multiplies and adds, and keeps the result modulo 1000. Since only remainders matter, it reduces after every step and never handles a number bigger than it needs to.",
        tags: ["computing"],
        image: {
          src: hashTableSlotsImage,
          caption: "Taking a record's number modulo 1000 keeps only its last three digits, 957, which picks the slot it is filed in.",
          alt: "A record card showing 48213957 with its last three digits in gold, a gold dashed arrow marked mod 1000 pointing to a cabinet of drawers numbered 956, 957 and 958, with drawer 957 pulled out and gold.",
        },
      },
    ],
  };
});
