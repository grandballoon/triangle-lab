// Commutative and associative. An operation is commutative when swapping the
// inputs never changes the answer, which in its table is symmetry across the
// main diagonal: the figure draws the diagonal and colours each entry that
// breaks the symmetry red. It is associative when regrouping never does,
// which the table shows only by chasing one entry into another: the figure
// draws both chases. Neither property follows from the other.

import { C, tint } from "../draw.ts";
import { cellAt, cellBox, drawTable, num, texNum, ungrouped, unswapped, type Operation } from "../kit/operations.ts";
import { lesson, term, type Idea, type Readout } from "../scene.ts";
import rockPaperScissorsImage from "../../images/rock-paper-scissors-table.svg";
import discountOrderImage from "../../images/discount-order-checkout.svg";

const SET = [0, 1, 2, 3, 4] as const;
const FIRST = C.cyan;
const SECOND = C.pink;
const GOLD = C.gold;

const RULES = {
  "a − b": { name: "a − b", tex: "a - b", of: (a, b) => a - b },
  "a + b": { name: "a + b", tex: "a + b", of: (a, b) => a + b },
  "2a + b": { name: "2a + b", tex: "2a + b", of: (a, b) => 2 * a + b },
  "|a − b|": { name: "|a − b|", tex: "|a - b|", of: (a, b) => Math.abs(a - b) },
  first: { name: "a (the first)", tex: "a", of: (a) => a },
  "a + b + ab": { name: "a + b + ab", tex: "a + b + ab", of: (a, b) => a + b + a * b },
} satisfies Record<string, Operation>;
type RuleName = keyof typeof RULES;

type Property = "commutative" | "associative";

const IDEAS: Record<Property, Idea> = {
  commutative: {
    title: "Commutative: a symmetric table",
    text: "An operation is commutative when $a \\ast b = b \\ast a$ for every $a$ and $b$. The two answers sit in mirror cells across the gold diagonal, cyan and pink, so the operation is commutative exactly when its table is symmetric about that diagonal; entries that break the symmetry are red. Addition is commutative; subtraction is not, since $4 - 2 = 2$ but $2 - 4 = -2$.",
  },
  associative: {
    title: "Associative: regrouping",
    text: "An operation is associative when $(a \\ast b) \\ast c = a \\ast (b \\ast c)$ for every $a$, $b$ and $c$. The table shows it only by chasing: the cyan arrow runs from $a \\ast b$ on to $(a \\ast b) \\ast c$, the pink from $b \\ast c$ on to $a \\ast (b \\ast c)$. The two properties are separate: $|a - b|$ is commutative but not associative, and keeping the first input, $a \\ast b = a$, is associative but not commutative.",
  },
};

const onTable = (v: number): boolean => (SET as readonly number[]).includes(v);

export default lesson((s) => {
  const property = s.choice<Property>("property", ["commutative", "associative"]);
  const rule = s.choice("a ∗ b =", Object.keys(RULES) as RuleName[], "a − b");
  const a = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 2.8, min: 0, max: 4, value: 4, step: 1 });
  const b = s.slider({ label: "b =", at: { x: -3.8, y: -4.3 }, width: 2.8, min: 0, max: 4, value: 2, step: 1 });
  const c = s.slider({ label: "c =", at: { x: 0, y: -4.3 }, width: 2.8, min: 0, max: 4, value: 1, step: 1 });

  /** The two groupings of a, b and c, and the entries the chase passes through. */
  const chase = () => {
    const op = RULES[rule.value];
    const [X, Y, Z] = [a.value, b.value, c.value];
    const ab = op.of(X, Y);
    const bc = op.of(Y, Z);
    return { op, X, Y, Z, ab, bc, left: op.of(ab, Z), right: op.of(X, bc) };
  };

  return {
    idea: () => IDEAS[property.value],

    draw(g) {
      const op = RULES[rule.value];
      const [X, Y] = [a.value, b.value];
      const table = { at: { x: -7.4, y: 3.4 }, cell: 0.85, set: SET };
      const swap = property.value === "commutative";
      // Swapping takes two inputs; only regrouping uses c.
      c.knob.enabled = !swap;

      const note = (row: number, text: string, color: string, size = 17): void => {
        g.label({ x: -1.6, y: 3 - row * 0.85 }, text, { color, size, bold: true, align: "left" });
      };

      drawTable(g, {
        ...table,
        of: op.of,
        symbol: "∗",
        size: 15,
        color: (r, k) => (swap && op.of(r, k) !== op.of(k, r) ? C.red : undefined),
        fill: (r, k) => (swap && r === k ? tint(C.ink, 0.06) : undefined),
      });

      const comm = unswapped(op, SET).length === 0;
      const assoc = ungrouped(op, SET).length === 0;
      note(0, `a ∗ b = ${op.name}`, C.ink);

      if (swap) {
        const n = SET.length;
        const from = { x: table.at.x + table.cell, y: table.at.y - table.cell };
        const to = { x: table.at.x + (n + 1) * table.cell, y: table.at.y - (n + 1) * table.cell };
        g.segment(from, to, { color: GOLD, width: 2, dash: [6, 5] });
        g.polygon(cellBox(table, X, Y, 0.04), { color: FIRST, width: 3, term: "ab" });
        g.polygon(cellBox(table, Y, X, 0.1), { color: SECOND, width: 3, term: "ba" });
        note(1, `${X} ∗ ${Y} = ${num(op.of(X, Y))}`, FIRST);
        note(2, `${Y} ∗ ${X} = ${num(op.of(Y, X))}`, SECOND);
        const bad = unswapped(op, SET).length;
        note(3, bad === 0 ? "symmetric: commutative" : `${bad} of 10 mirror pairs differ`, comm ? C.green : C.red, 16);
        note(4, assoc ? "and associative on 0 to 4" : "and not associative", C.dim, 15);
        return;
      }

      // Chase both groupings through the table.
      const { Z, ab, bc, left, right } = chase();
      g.polygon(cellBox(table, X, Y, 0.04), { color: FIRST, width: 3 });
      g.polygon(cellBox(table, Y, Z, 0.1), { color: SECOND, width: 3 });
      if (onTable(ab)) {
        g.polygon(cellBox(table, ab, Z, 0.04), { color: FIRST, width: 3, dash: [5, 4], term: "left" });
        g.arrow(cellAt(table, X, Y), cellAt(table, ab, Z), { color: FIRST, width: 2, alpha: 0.8 });
      }
      if (onTable(bc)) {
        g.polygon(cellBox(table, X, bc, 0.1), { color: SECOND, width: 3, dash: [5, 4], term: "right" });
        g.arrow(cellAt(table, Y, Z), cellAt(table, X, bc), { color: SECOND, width: 2, alpha: 0.8 });
      }
      note(1, `(${X} ∗ ${Y}) ∗ ${Z} = ${num(ab)} ∗ ${Z} = ${num(left)}`, FIRST);
      note(2, `${X} ∗ (${Y} ∗ ${Z}) = ${X} ∗ ${num(bc)} = ${num(right)}`, SECOND);
      note(3, left === right ? "these agree" : "these differ: not associative", left === right ? C.green : C.red, 16);
      if (!onTable(ab) || !onTable(bc)) note(4, "an answer is off the table", C.dim, 14);
      note(5, comm ? "and the table is symmetric" : "and the table is not symmetric", C.dim, 15);
    },

    readout() {
      const { op, X, Y, Z, ab, bc, left, right } = chase();
      const rows: Readout[] = [{ label: "Rule", tex: `a \\ast b = ${op.tex}` }];
      if (property.value === "commutative") {
        const [p, q] = [op.of(X, Y), op.of(Y, X)];
        rows.push({ label: "Swap", tex: `${X} \\ast ${Y} = ${term("ab", texNum(p))}, \\quad ${Y} \\ast ${X} = ${term("ba", texNum(q))}`, tone: p === q ? "good" : "warn" });
      } else {
        const l = onTable(ab) ? term("left", texNum(left)) : texNum(left);
        const r = onTable(bc) ? term("right", texNum(right)) : texNum(right);
        rows.push({ label: "Regroup", tex: `(${X} \\ast ${Y}) \\ast ${Z} = ${l}, \\quad ${X} \\ast (${Y} \\ast ${Z}) = ${r}`, tone: left === right ? "good" : "warn" });
      }
      const comm = unswapped(op, SET).length === 0;
      const assoc = ungrouped(op, SET).length === 0;
      rows.push({ label: "On 0 to 4", tex: `\\text{commutative: ${comm ? "yes" : "no"}, associative: ${assoc ? "yes" : "no"}}`, tone: "dim" });
      return rows;
    },

    likes: [
      {
        title: "Socks and shoes",
        text: "Putting on socks and then shoes is not the same as shoes and then socks: dressing is not commutative. Pouring milk into tea or tea into milk ends in the same cup, and that one is.",
      },
      {
        title: "Loading a dishwasher",
        text: "Whether you add the forks to the spoons and then the knives, or the spoons and knives first and the forks after, the same cutlery ends up in the basket. Grouping does not matter, which is what associative means.",
      },
    ],

    uses: [
      {
        title: "Rock, paper, scissors",
        text: "Let $a \\ast b$ be the winner of $a$ against $b$, or $a$ itself on a tie. The table is symmetric, since a match has the same winner whichever player is named first, so the operation is commutative. It is not associative: $(\\text{rock} \\ast \\text{paper}) \\ast \\text{scissors}$ is scissors, but $\\text{rock} \\ast (\\text{paper} \\ast \\text{scissors})$ is rock. That is why a three-player knockout depends on who plays first.",
        tags: ["game-design"],
        image: {
          src: rockPaperScissorsImage,
          caption: "The winner of a game of rock, paper, scissors does not depend on who is named first, but in a knockout of three the order of the games decides who wins.",
          alt: "A three-by-three table of rock, paper and scissors, symmetric about a gold diagonal, beside (rock ∗ paper) ∗ scissors = scissors and rock ∗ (paper ∗ scissors) = rock.",
        },
      },
      {
        title: "Stacking two discounts",
        text: "A shop offers 20% off and a 10-dollar coupon. On a 50-dollar item, taking 20% off first leaves 40, then the coupon leaves 30; the coupon first leaves 40, then 20% off leaves 32. Applying discounts in turn is an operation on prices that is not commutative, so the order at the till matters.",
        tags: ["money"],
        image: {
          src: discountOrderImage,
          caption: "On a 50-dollar item, 20% off then 10 dollars off comes to 30 dollars; 10 dollars off then 20% off comes to 32 dollars.",
          alt: "Two receipts for a 50-dollar item. The first takes 20% off then 10 dollars off and ends at a gold 30; the second takes 10 dollars off then 20% off and ends at 32.",
        },
      },
    ],
  };
});
