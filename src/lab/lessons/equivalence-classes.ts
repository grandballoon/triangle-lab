// Equivalence classes. A relation that is reflexive, symmetric and
// transitive sorts its set into classes of mutually related elements; two
// classes are equal or disjoint, so the classes partition the set. The
// finished figure sorts 1 to 12 by remainder mod m into m columns, one box
// per class, with the class of a in gold.

import { C, tint } from "../draw.ts";
import type { Vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import socksSortedImage from "../../images/socks-sorted-classes.svg";
import circuitNodesImage from "../../images/circuit-nodes-classes.svg";

const N = 12;
const SET = Array.from({ length: N }, (_, k) => k + 1);
const COLOURS = [C.cyan, C.pink, C.green, C.violet, C.orange, C.blue];
const GOLD = C.gold;

const inColumn = (k: number, m: number): Vec => ({ x: -6.6 + ((k - 1) % m) * 1.55, y: 2.6 - Math.floor((k - 1) / m) * 0.95 });

export default lesson((s) => {
  const m = s.slider({ label: "m =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 2, max: 6, value: 3, step: 1 });
  const a = s.slider({ label: "a =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 1, max: 12, value: 5, step: 1 });

  const classOf = (k: number, M: number): number[] => SET.filter((j) => (j - k) % M === 0);

  return {
    idea: {
      title: "Equivalence classes",
      text: "A relation that is reflexive, symmetric and transitive, such as having the same remainder mod $m$, is an equivalence relation. The class of $a$, written $[a]$, is everything related to $a$, and any member names it: mod 3, $[5] = [2] = \\{2, 5, 8, 11\\}$. Two classes are the same or share nothing, since a shared $c$ would give $a \\sim c \\sim b$ and so $a \\sim b$. So the classes, one box for each remainder, cut the set into pieces that cover it without overlapping: a partition.",
    },

    draw(g) {
      const M = m.value;
      const A = a.value;
      const mine = classOf(A, M);
      const colour = (k: number): string => COLOURS[(k - 1) % M];

      for (let r = 0; r < M; r++) {
        const k = r + 1;
        const bottom = inColumn(classOf(k, M).at(-1)!, M);
        const top = inColumn(k, M);
        const w = 0.62;
        const lit = mine.includes(k);
        const color = lit ? GOLD : colour(k);
        g.polygon(
          [
            { x: top.x - w, y: bottom.y - 0.45 },
            { x: top.x + w, y: bottom.y - 0.45 },
            { x: top.x + w, y: top.y + 0.75 },
            { x: top.x - w, y: top.y + 0.75 },
          ],
          { color, fill: tint(color, lit ? 0.18 : 0.1), width: lit ? 3 : 2, term: lit ? "class" : undefined },
        );
        g.label({ x: top.x, y: top.y + 0.42 }, `[${k}]`, { color, size: 14, bold: true });
      }
      for (const k of SET) {
        const at = inColumn(k, M);
        const lit = mine.includes(k);
        g.point(at, { color: lit ? GOLD : colour(k), r: 6 });
        g.label(at, String(k), { color: lit ? GOLD : C.ink, size: 15, bold: true, dx: 18, align: "left" });
      }

      const note = (row: number, text: string, color: string, size = 16): void => {
        g.label({ x: 2.7, y: 3 - row * 0.85 }, text, { color, size, bold: true, align: "left" });
      };
      note(0, `same remainder mod ${M}`, C.ink, 15);
      note(1, `[${A}] = {${mine.join(", ")}}`, GOLD);
      note(2, `= [${mine[0]}]`, GOLD);
      note(3, `${M} classes, no overlaps`, C.green);
      note(4, `sizes ${Array.from({ length: M }, (_, r) => classOf(r + 1, M).length).join(" + ")} = 12`, C.dim, 15);
    },

    readout() {
      const M = m.value;
      const A = a.value;
      return [
        { label: "Relation", tex: `a \\sim b \\iff ${M} \\mid a - b` },
        { label: "Class", tex: `[${A}] = ${term("class", `\\{${classOf(A, M).join(", ")}\\}`)}`, tone: "good" },
        { label: "Classes", tex: `${M} \\text{, one for each remainder}`, tone: "good" },
      ];
    },

    likes: [
      {
        title: "Sorting the recycling",
        text: "Put everything made of the same material in the same bin. Every item goes in exactly one bin, and two items share a bin exactly when they are alike in that one respect: the bins are the classes.",
      },
      {
        title: "Shirts of the same colour",
        text: "On a sports day, everyone wearing the same colour shirt is on the same team. Any player can stand for the team, and no player is on two teams at once.",
      },
    ],

    uses: [
      {
        title: "Pairing socks",
        text: "Call two socks related when they are of the same kind. That is an equivalence relation, so sorting a basket of washing into piles of matching socks always works: each sock lands in one pile, and any sock from a pile can be held up to find the rest of it. A pile of one is an odd sock, a class of its own.",
        tags: ["home"],
        image: {
          src: socksSortedImage,
          caption: "Matching kind is an equivalence relation, so a basket of socks sorts into piles that never overlap; an odd sock is a class of one.",
          alt: "A jumble of nine socks above three piles of striped, spotted and plain socks, and a single gold zigzag sock in a box of its own labelled class of 1.",
        },
      },
      {
        title: "Nodes in a circuit",
        text: "In a circuit diagram, call two points related when a wire joins them, directly or through other wires. That is an equivalence relation, and its classes are the circuit's nodes: every point of a node is at the same voltage, so a circuit with dozens of wire ends may have only three or four nodes to analyse.",
        tags: ["electrical"],
        image: {
          src: circuitNodesImage,
          caption: "Points joined by wire are at the same voltage. The classes of joined-by-wire are the nodes, here three: top, middle and the bottom rail.",
          alt: "A circuit with a battery and four resistors, its wires shaded by node: a white top wire, a gold middle node and a grey bottom rail, with ten wire ends marked.",
        },
      },
    ],
  };
});
