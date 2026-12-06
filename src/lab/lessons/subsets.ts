// Subsets. A ⊆ S when every element of A is in S. Choosing a subset of an
// n-element set is n yes-or-no choices, one per element, so there are 2ⁿ of
// them. The finished figure is the doubling tree, each leaf named by its
// subset and by its n-digit string of 0s and 1s, the subsets of size k in gold.

import { C } from "../draw.ts";
import { sup } from "../kit/powers.ts";
import { lesson, term } from "../scene.ts";
import pizzaToppingSubsetsImage from "../../images/pizza-topping-subsets.svg";
import lightSwitchSettingsImage from "../../images/light-switch-settings.svg";

const GOLD = C.gold;
const YES = C.green;
const LETTERS = ["a", "b", "c", "d"] as const;

/** Subset number `bits` of the first n letters: bit i set means the i-th letter is in. */
const members = (bits: number, n: number): string[] => LETTERS.slice(0, n).filter((_, i) => (bits >> (n - 1 - i)) & 1);
const binary = (bits: number, n: number): string => bits.toString(2).padStart(n, "0");

function choose(n: number, k: number): number {
  let r = 1;
  for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1);
  return Math.round(r);
}

export default lesson((s) => {
  const size = s.slider({ label: "n =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 1, max: 4, value: 3, step: 1 });
  const pickK = s.slider({ label: "subsets of size k =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 0, max: 4, value: 2, step: 1 });
  const nk = (): [number, number] => {
    const n = size.value;
    return [n, Math.min(pickK.value, n)];
  };

  return {
    idea: {
      title: "Counting subsets",
      text: "$A$ is a subset of $S$, written $A \\subseteq S$, when every element of $A$ is also in $S$, so choosing a subset of $S = \\{a, b, c\\}$ is deciding, for each element, in or out. Each decision doubles the branches of the tree, so a set with $n$ elements has $2^n$ subsets, from $\\emptyset$ to $S$ itself. Writing 1 for in and 0 for out turns each leaf into an $n$-digit string, like $101$ for $\\{a, c\\}$, and the subsets of size $k$, in gold, number $\\binom{n}{k}$.",
    },

    draw(g) {
      // The slider can reach past n; bring it back so it shows the k drawn.
      if (pickK.value > size.value) pickK.value = size.value;
      const [n, k] = nk();
      const all = Array.from({ length: 1 << n }, (_, b) => b);
      const sizeOf = (b: number): number => members(b, n).length;

      // A tree: level i decides the i-th letter, no to the left, yes to the right.
      const top = 3.7;
      const gap = 5.0 / n;
      const leafX = (j: number): number => -7.2 + ((j + 0.5) * 14.4) / (1 << n);
      const nodeX = (level: number, j: number): number => {
        const span = 1 << (n - level);
        return (leafX(j * span) + leafX(j * span + span - 1)) / 2;
      };
      for (let level = 0; level < n; level++) {
        const y = top - level * gap;
        for (let j = 0; j < 1 << level; j++) {
          const from = { x: nodeX(level, j), y };
          const no = { x: nodeX(level + 1, 2 * j), y: y - gap };
          const yes = { x: nodeX(level + 1, 2 * j + 1), y: y - gap };
          g.segment(from, no, { color: C.dim, width: 1.5, dash: [4, 4] });
          g.segment(from, yes, { color: YES, width: 2 });
          g.point(from, { color: C.ink, r: 3.5 });
          if (level < 3 || n < 4) g.label({ x: (from.x + yes.x) / 2, y: y - gap / 2 }, LETTERS[level], { color: YES, size: 13, bold: true, dx: 9 });
        }
      }
      all.forEach((b) => {
        const lit = sizeOf(b) === k;
        const p = { x: leafX(b), y: top - n * gap };
        const name = members(b, n).join("") || "∅";
        g.point(p, { color: lit ? GOLD : C.ink, r: 4, term: "subsets" });
        g.label(p, name, { color: lit ? GOLD : C.ink, size: n === 4 ? 12 : 15, bold: true, dy: -16 });
        g.label(p, binary(b, n), { color: lit ? GOLD : C.dim, size: n === 4 ? 10 : 13, bold: true, dy: -34 });
      });
      g.label({ x: 7.6, y: 4.3 }, `${1 << n} = 2${sup(n)} subsets`, { color: GOLD, size: 17, bold: true, align: "right", term: "subsets" });
    },

    readout() {
      const [n, k] = nk();
      const bySize = Array.from({ length: n + 1 }, (_, c) => choose(n, c));
      return [
        { label: `Size ${k}`, tex: `\\binom{${n}}{${k}} = ${choose(n, k)} \\text{ subsets}` },
        { label: "By size", tex: `${bySize.join(" + ")} = ${1 << n}`, tone: "dim" },
      ];
    },

    key() {
      const [n] = nk();
      return { label: "Subsets", tex: `2^{${n}} = ${term("subsets", `${1 << n}`)}`, tone: "good" };
    },

    likes: [
      {
        title: "Packing a bag",
        text: "Going through a pile of things to pack, you say yes or no to each one. Every way of answering is a different packed bag, from the empty bag to taking everything, and one more item to decide on doubles the number of possible bags.",
      },
      {
        title: "Twenty questions",
        text: "Each yes-or-no question halves what is left, so 20 questions can tell apart $2^{20}$, over a million, possibilities. Choosing a subset runs the same doubling forward: each element is one more question.",
      },
    ],

    uses: [
      {
        title: "Pizza toppings",
        text: "A pizzeria with 8 toppings can make $2^8 = 256$ different pizzas, counting the plain one, because each topping is on or off. Each pizza is a subset of the 8 toppings. Adding a ninth topping doubles the menu to 512 possibilities.",
        tags: ["home"],
        image: {
          src: pizzaToppingSubsetsImage,
          caption: "Each of 8 toppings is on or off, so there are 2⁸ = 256 possible pizzas.",
          alt: "A pizza beside a row of eight topping switches, three of them on, with the line 2 × 2 × 2 × 2 × 2 × 2 × 2 × 2 = 256 and the count 256 in gold.",
        },
      },
      {
        title: "A bank of light switches",
        text: "A row of 4 switches controlling 4 lights has $2^4 = 16$ settings: the set of lights that are on can be any subset of the four. Reading on as 1 and off as 0 turns each setting into a 4-digit binary string, from 0000, all dark, to 1111, all lit.",
        tags: ["electrical", "computing"],
        image: {
          src: lightSwitchSettingsImage,
          caption: "Four switches have 2⁴ = 16 settings; on-off-on-on reads as the binary string 1011.",
          alt: "Four wall switches, the first, third and fourth up and the second down, with lit and unlit bulbs above them and the string 1011 below; the total 16 = 2⁴ is in gold.",
        },
      },
    ],
  };
});
