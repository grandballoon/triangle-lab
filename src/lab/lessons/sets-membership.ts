// Sets and membership. A rule picks out some of the numbers 1 to N: those
// are the elements of a set S. The lesson writes S three ways — by
// membership (x ∈ S), by listing its elements, and by set-builder notation —
// all at once beside the numbers, with its size |S|. A rule nothing meets
// gives the empty set.

import { C, tint } from "../draw.ts";
import { lesson, term } from "../scene.ts";
import { divisors, isPrime } from "../kit/integers.ts";
import musicScaleSetImage from "../../images/music-scale-pitch-set.svg";
import shopFilterSetImage from "../../images/shop-filter-set-builder.svg";

const GOLD = C.gold;

const RULES = ["even", "odd", "prime", "square", "divides 24", "x² = 2"] as const;
type Rule = (typeof RULES)[number];

const TEST: Record<Rule, (x: number) => boolean> = {
  even: (x) => x % 2 === 0,
  odd: (x) => x % 2 === 1,
  prime: isPrime,
  square: (x) => Number.isInteger(Math.sqrt(x)),
  "divides 24": (x) => divisors(24).includes(x),
  "x² = 2": (x) => x * x === 2,
};

/** The condition as set-builder notation writes it, in plain text and in TeX. */
const SAYS: Record<Rule, [string, string]> = {
  even: ["x is even", "x \\text{ is even}"],
  odd: ["x is odd", "x \\text{ is odd}"],
  prime: ["x is prime", "x \\text{ is prime}"],
  square: ["x is a perfect square", "x \\text{ is a perfect square}"],
  "divides 24": ["x divides 24", "x \\mid 24"],
  "x² = 2": ["x² = 2", "x^2 = 2"],
};

/** A list in braces, cut short after `most` entries. */
const roster = (xs: number[], most: number, dots: string): string =>
  xs.length === 0 ? "∅" : `{${xs.slice(0, most).join(", ")}${xs.length > most ? `, ${dots}` : ""}}`;

export default lesson((s) => {
  const size = s.slider({ label: "U = {1, …, N}, N =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 10, max: 30, value: 20, step: 1 });
  const rule = s.choice("Rule", RULES);

  const members = (): number[] => {
    const out: number[] = [];
    for (let x = 1; x <= size.value; x++) if (TEST[rule.value](x)) out.push(x);
    return out;
  };

  return {
    idea: {
      title: "A set and its elements",
      text: "A set is a collection of distinct objects, its elements: here a rule picks some of the numbers in $U = \\{1, 2, \\ldots, N\\}$, the gold ones, to make a set $S$, and $x \\in S$ says that $x$ is one of them, $x \\notin S$ that it is not. The same set can be written by listing its elements in braces, where order and repeats do not matter, or by set-builder notation, $\\{x \\in U \\mid \\text{condition}\\}$, read 'the set of $x$ in $U$ such that' the condition holds. Its size $|S|$ counts its elements, and a rule that nothing meets, such as $x^2 = 2$, still makes a set: the empty set $\\emptyset$, with $|\\emptyset| = 0$.",
    },

    draw(g) {
      const N = size.value;
      const inS = members();
      const pass = TEST[rule.value];

      // The universe: the numbers 1 to N in a box, members in gold.
      g.polygon(
        [
          { x: -7.7, y: -2.7 },
          { x: -1.0, y: -2.7 },
          { x: -1.0, y: 3.8 },
          { x: -7.7, y: 3.8 },
        ],
        { color: C.dim, width: 1.5, term: "universe" },
      );
      g.label({ x: -7.4, y: 3.4 }, "U", { color: C.dim, size: 16, bold: true, align: "left" });
      for (let x = 1; x <= N; x++) {
        const col = (x - 1) % 6;
        const row = Math.floor((x - 1) / 6);
        const at = { x: -6.95 + col * 1.05, y: 2.75 - row * 1.15 };
        const yes = pass(x);
        g.circle(at, 0.42, { color: yes ? GOLD : C.faint, fill: yes ? tint(GOLD, 0.22) : undefined, width: yes ? 2 : 1, term: yes ? "members" : undefined });
        g.label(at, String(x), { color: yes ? GOLD : C.dim, size: 15, bold: true });
      }

      const line = (row: number, text: string, color: string, size = 17): void => {
        g.label({ x: -0.2, y: 3.4 - row * 0.95 }, text, { color, size, bold: true, align: "left" });
      };
      const [plain] = SAYS[rule.value];
      // A member to show, and the first non-member after it (7 after 6 for the even numbers).
      const member = inS.length > 0 ? inS[Math.min(2, inS.length - 1)] : undefined;
      const numbers = Array.from({ length: N }, (_, i) => i + 1);
      const outside = numbers.find((x) => !pass(x) && x > (member ?? 0)) ?? numbers.find((x) => !pass(x));

      line(0, `S = {x ∈ U | ${plain}}`, GOLD, 18);
      line(1, `= ${roster(inS, 8, "…")}`, C.ink, 16);
      const facts = [member !== undefined ? `${member} ∈ S` : "", outside !== undefined ? `${outside} ∉ S` : ""].filter(Boolean).join("    ");
      line(2.2, facts, C.ink, 20);
      g.label({ x: -0.2, y: 3.4 - 3.4 * 0.95 }, inS.length === 0 ? "|S| = 0: S = ∅, the empty set" : `|S| = ${inS.length}`, {
        color: GOLD,
        size: 18,
        bold: true,
        align: "left",
        term: "members",
      });
    },

    readout() {
      const inS = members();
      const [, tex] = SAYS[rule.value];
      const list = inS.length === 0 ? "\\emptyset" : `\\{${inS.slice(0, 10).join(", ")}${inS.length > 10 ? ", \\ldots" : ""}\\}`;
      return [
        { label: "Rule", tex: `S = \\{x \\in ${term("universe", "U")} \\mid ${tex}\\}` },
        { label: "Listed", tex: `S = ${list}` },
        { label: "Size", tex: `|S| = ${term("members", `${inS.length}`)}` },
      ];
    },

    likes: [
      {
        title: "A guest list",
        text: "A guest list is a set: each person is on it or not, writing a name twice does not invite them twice, and the order of the names changes nothing. 'Everyone in the class' is the same list given by a rule instead of by names.",
      },
      {
        title: "Sorting the laundry",
        text: "'Everything that is white' picks some clothes out of the basket. Each item either meets the rule or it does not, and if nothing in the basket is white the pile is empty, but it is still a pile you can talk about.",
      },
    ],

    uses: [
      {
        title: "Filters in an online shop",
        text: "Ticking 'in stock' and 'under 20 dollars' in a shop's filters asks for the set $\\{x \\in \\text{catalogue} \\mid x \\text{ in stock and price} < 20\\}$. The shop never lists the products by hand; it checks the rule against each one, and a rule nothing meets returns the empty set: 'no results'.",
        tags: ["computing", "money"],
        image: {
          src: shopFilterSetImage,
          caption: "A shop filter is set-builder notation: keep each product x in the catalogue that meets the rule.",
          alt: "Six product cards with prices; the three in stock under 20 dollars are outlined in gold, beside the line {x ∈ catalogue | in stock, price < 20}.",
        },
      },
      {
        title: "A scale is a set of notes",
        text: "The C major scale is the set $\\{C, D, E, F, G, A, B\\}$, seven of the twelve pitch classes. Played up or down, or with notes repeated, it is the same set, and a note either belongs to the key or it does not: $F \\in$ C major, while $F\\sharp \\notin$ C major.",
        tags: ["music"],
        image: {
          src: musicScaleSetImage,
          caption: "C major is a set of seven of the twelve pitch classes: F is in it, F♯ is not.",
          alt: "A piano octave of twelve keys with the seven white keys C, D, E, F, G, A, B marked as members of C major and F♯ marked not a member, beside C major = {C, D, E, F, G, A, B}.",
        },
      },
    ],
  };
});
