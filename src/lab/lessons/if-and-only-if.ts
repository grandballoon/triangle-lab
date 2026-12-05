// If and only if. When a statement and its converse both hold, P and Q are
// true for exactly the same cases: P ⇔ Q. Here P is "n is even" and Q is
// "n² is even". The finished figure draws their two circles as one, every
// number from 1 to 20 inside it or outside it, beside a truth table whose
// P ⇔ Q column is true exactly where P and Q agree.

import { C, tint } from "../draw.ts";
import type { Vec } from "../geo.ts";
import { box } from "../kit/proportions.ts";
import { lesson } from "../scene.ts";
import digitSumNineImage from "../../images/digit-sum-nine.svg";
import wallCorner345Image from "../../images/wall-corner-3-4-5.svg";

const P = C.cyan;
const Q = C.violet;
const OUT = C.dim;
const PICK = C.gold;
const BAD = C.red;

const CENTRE: Vec = { x: -4, y: 0.8 };
const RADIUS = 2.7;

/** Where each number from 1 to 20 sits: evens inside the circle, odds outside. */
const SPOT: Record<number, Vec> = {};
{
  const inside: Vec[] = [
    ...[-5.1, -4, -2.9].map((x) => ({ x, y: 1.75 })),
    ...[-5.6, -4.55, -3.45, -2.4].map((x) => ({ x, y: 0.8 })),
    ...[-5.1, -4, -2.9].map((x) => ({ x, y: -0.15 })),
  ];
  const xs = [-7.0, -5.5, -4.0, -2.5, -1.0];
  const outside: Vec[] = [...xs.map((x) => ({ x, y: 4.1 })), ...xs.map((x) => ({ x, y: -2.35 }))];
  for (let v = 1; v <= 20; v++) SPOT[v] = v % 2 === 0 ? inside[v / 2 - 1] : outside[(v - 1) / 2];
}

const ROWS: [boolean, boolean][] = [
  [true, true],
  [true, false],
  [false, true],
  [false, false],
];
const COLUMNS: { head: string; value: (p: boolean, q: boolean) => boolean; color: string }[] = [
  { head: "P", value: (p) => p, color: P },
  { head: "Q", value: (_, q) => q, color: Q },
  { head: "P ⇒ Q", value: (p, q) => !p || q, color: C.ink },
  { head: "Q ⇒ P", value: (p, q) => !q || p, color: C.ink },
  { head: "P ⇔ Q", value: (p, q) => p === q, color: PICK },
];

const tf = (b: boolean): string => (b ? "T" : "F");

export default lesson((s) => {
  const n = s.slider({ label: "n =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 1, max: 20, value: 6, step: 1 });

  return {
    idea: {
      title: "If and only if",
      text: "$P$ if and only if $Q$, written $P \\Leftrightarrow Q$, says both $P \\Rightarrow Q$ and its converse $Q \\Rightarrow P$. Then $P$ and $Q$ are true in exactly the same cases, so their two circles are one: $n$ is even exactly when $n^2$ is even. In the truth table $P \\Leftrightarrow Q$ is true only in the rows where $P$ and $Q$ agree, and no number lands in the rows where they differ. Proving it takes two proofs, one in each direction, as Pythagoras' theorem and its converse do.",
    },

    draw(g) {
      const v = n.value;
      const even = v % 2 === 0;

      // P and Q hold for the same numbers, so their circles coincide.
      box(g, { x: -7.8, y: -2.8 }, { x: -0.2, y: 4.6 }, { color: C.faint, width: 1.5 });
      g.circle(CENTRE, RADIUS, { color: Q, fill: tint(Q, 0.14), width: 5 });
      g.circle(CENTRE, RADIUS, { color: P, width: 2.5, dash: [10, 8] });
      g.label({ x: CENTRE.x + 1.8, y: CENTRE.y + RADIUS - 0.1 }, "P: n even", { color: P, size: 14, bold: true, align: "left" });
      g.label({ x: CENTRE.x + 1.8, y: CENTRE.y + RADIUS - 0.6 }, "Q: n² even", { color: Q, size: 14, bold: true, align: "left" });

      for (let k = 1; k <= 20; k++) {
        if (k === v) g.circle(SPOT[k], 0.3, { color: PICK, width: 2.5 });
        g.label(SPOT[k], String(k), { color: k === v ? PICK : k % 2 === 0 ? Q : OUT, size: 15, bold: true });
      }

      // The truth table on the right, the row for n outlined.
      const cw = 1.25;
      const x0 = 0.5;
      const y0 = 3.6;
      const rh = 0.8;
      COLUMNS.forEach((c, j) => {
        const x = x0 + j * cw + cw / 2;
        g.label({ x, y: y0 }, c.head, { color: c.color, size: 14, bold: true });
        ROWS.forEach(([rp, rq], i) => {
          const val = c.value(rp, rq);
          g.label({ x, y: y0 - (i + 1) * rh }, tf(val), { color: val ? C.green : BAD, size: 16, bold: true });
        });
      });
      g.segment({ x: x0, y: y0 - rh / 2 }, { x: x0 + COLUMNS.length * cw, y: y0 - rh / 2 }, { color: C.dim, width: 1.5 });
      const ry = y0 - (even ? 1 : 4) * rh;
      box(g, { x: x0 - 0.05, y: ry - rh / 2 + 0.08 }, { x: x0 + COLUMNS.length * cw + 0.05, y: ry + rh / 2 - 0.08 }, { color: PICK, width: 2 });
      g.label({ x: x0, y: y0 - 4.9 * rh }, "no number lands in row T F or F T", { color: C.dim, size: 13, bold: true, align: "left" });
      g.label({ x: x0, y: y0 - 5.7 * rh }, `n = ${v}, n² = ${v * v}: ${even ? "both even" : "both odd"}`, { color: PICK, size: 15, bold: true, align: "left" });
    },

    readout() {
      const v = n.value;
      const even = v % 2 === 0;
      const said = even ? "\\text{true}" : "\\text{false}";
      return [
        { label: `For n = ${v}`, tex: `P \\text{ is } ${said}, \\quad Q \\text{ is } ${said} \\quad (${v}^2 = ${v * v})` },
        { label: "Both directions", tex: "P \\Rightarrow Q \\text{ and } Q \\Rightarrow P", tone: "good" },
      ];
    },

    likes: [
      {
        title: "A light and its switch",
        text: "In a room with one switch and one working bulb, the light is on if and only if the switch is up. Each tells you the other, in both directions, so checking either one is as good as checking both.",
      },
      {
        title: "Ticket and seat",
        text: "At a show with numbered seats, you may sit in seat 14 if and only if your ticket says 14. The ticket gets you the seat, and the seat is only for that ticket.",
      },
    ],

    uses: [
      {
        title: "Testing for divisibility by 9",
        text: "A whole number is divisible by 9 if and only if the sum of its digits is. Because the rule runs both ways, a cashier checking 7,452 adds $7 + 4 + 5 + 2 = 18$ and knows it divides by 9, and a digit sum of 19 shows just as surely that a number does not.",
        tags: ["money", "trade-tricks"],
        image: {
          src: digitSumNineImage,
          caption: "A receipt total of 7452 has digit sum 18, a multiple of 9; because the rule runs both ways, that settles that 7452 is a multiple of 9 too.",
          alt: "A paper receipt with the total 7452 boxed in gold, a two-way arrow, and the working 7 + 4 + 5 + 2 = 18 and 18 = 9 × 2.",
        },
      },
      {
        title: "Square corners",
        text: "A triangle with sides $a$, $b$ and $c$ has a right angle opposite $c$ if and only if $a^2 + b^2 = c^2$. Builders use the backward direction: measure 3, 4 and 5 units along two walls and across, and the corner is square, which only works because Pythagoras' theorem holds both ways.",
        tags: ["building", "carpentry"],
        image: {
          src: wallCorner345Image,
          caption: "Marks 3 units up one wall and 4 along the other, 5 units apart, prove the corner square, using Pythagoras' theorem in its backward direction.",
          alt: "A plan of two walls meeting at a corner, with a gold dashed triangle of sides 3, 4 and 5 and a tape measure on the long side, beside 3² + 4² = 5².",
        },
      },
    ],
  };
});
