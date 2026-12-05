// De Morgan's laws. The complement of a union is the intersection of the
// complements, (A ∪ B)ᶜ = Aᶜ ∩ Bᶜ, and the complement of an intersection is
// the union of the complements, (A ∩ B)ᶜ = Aᶜ ∪ Bᶜ. The finished figure
// shades the left side of the law picked on the large diagram, and builds
// the right side from Aᶜ and Bᶜ on two small ones: the same regions, the
// same numbers.

import { C } from "../draw.ts";
import { A_COL, B_COL, braces, kept, texBraces, vennNumbers, type Keeps } from "../kit/venn-numbers.ts";
import { lesson, term, type Idea } from "../scene.ts";
import librarySearchNotImage from "../../images/library-search-not.svg";
import warningLightDoorsImage from "../../images/warning-light-doors.svg";

const GOLD = C.gold;

const LAWS = ["(A ∪ B)ᶜ", "(A ∩ B)ᶜ"] as const;
type Law = (typeof LAWS)[number];

interface Info {
  keeps: Keeps;
  /** The two sides as text, the joining sign, and the law in TeX. */
  left: string;
  right: string;
  join: string;
  tex: [string, string];
  says: string;
}

const INFO: Record<Law, Info> = {
  "(A ∪ B)ᶜ": {
    keeps: (a, b) => !(a || b),
    left: "(A ∪ B)ᶜ",
    right: "Aᶜ ∩ Bᶜ",
    join: "∩",
    tex: ["(A \\cup B)^c", "A^c \\cap B^c"],
    says: "Not in $A$ or $B$ means not in $A$ and not in $B$: $(A \\cup B)^c = A^c \\cap B^c$, the gold region outside both circles, where the two small shadings overlap.",
  },
  "(A ∩ B)ᶜ": {
    keeps: (a, b) => !(a && b),
    left: "(A ∩ B)ᶜ",
    right: "Aᶜ ∪ Bᶜ",
    join: "∪",
    tex: ["(A \\cap B)^c", "A^c \\cup B^c"],
    says: "Not in both $A$ and $B$ means not in $A$ or not in $B$: $(A \\cap B)^c = A^c \\cup B^c$, everything gold but the lens in the middle, which the two small shadings cover between them.",
  },
};

export default lesson((s) => {
  const law = s.choice("Law", LAWS);

  const idea = (): Idea => ({
    title: "De Morgan's laws",
    text: `The complement of a union is the intersection of the complements, and the complement of an intersection is the union of the complements. ${INFO[law.value].says} Here $U = \\{1, 2, \\ldots, 12\\}$, $A$ is the even numbers and $B$ the multiples of 3, and both sides keep the same numbers.`,
  });

  return {
    idea,

    draw(g) {
      const info = INFO[law.value];
      vennNumbers(g, info.keeps, { numbers: true, term: "left" });

      // The right side, built from the two complements.
      const k = 0.33;
      vennNumbers(g, (a) => !a, { at: { x: 4.3, y: 2.3 }, k, color: A_COL, term: "not-a" });
      vennNumbers(g, (_, b) => !b, { at: { x: 7.4, y: 2.3 }, k, color: B_COL, term: "not-b" });
      g.label({ x: 3.25, y: 3.75 }, "Aᶜ", { color: A_COL, size: 15, bold: true });
      g.label({ x: 6.35, y: 3.75 }, "Bᶜ", { color: B_COL, size: 15, bold: true });
      g.label({ x: 4.75, y: 2.45 }, info.join, { color: GOLD, size: 22, bold: true });

      const line = (y: number, text: string, color: string, size = 17): void => {
        g.label({ x: 1.6, y }, text, { color, size, bold: true, align: "left" });
      };
      const list = braces(kept(info.keeps));
      line(0.6, `${info.left} = ${info.right}`, GOLD, 21);
      line(-0.3, `= ${list}`, GOLD, 16);
      line(-1.3, `Aᶜ = ${braces(kept((a) => !a))}`, A_COL, 14);
      line(-2.0, `Bᶜ = ${braces(kept((_, b) => !b))}`, B_COL, 14);
    },

    readout() {
      const info = INFO[law.value];
      // The right side, worked out from the two complements on their own.
      const right = kept((a, b) => (law.value === "(A ∪ B)ᶜ" ? !a && !b : !a || !b));
      return [
        { label: "Left side", tex: `${term("left", info.tex[0])} = ${texBraces(kept(info.keeps))}` },
        {
          label: "Right side",
          tex: `${term("not-a", "A^c")} ${law.value === "(A ∪ B)ᶜ" ? "\\cap" : "\\cup"} ${term("not-b", "B^c")} = ${texBraces(right)}`,
          tone: "good",
        },
      ];
    },

    likes: [
      {
        title: "Neither tea nor coffee",
        text: "Someone who drinks neither tea nor coffee is someone who does not drink tea and does not drink coffee. Turning 'not either' into 'not this and not that' is the first law, said out loud.",
      },
      {
        title: "A two-key safe",
        text: "A safe that opens only with both keys stays shut unless both are turned. It is shut when the first key is missing or the second is: not both means one or the other is not there.",
      },
    ],

    uses: [
      {
        title: "Searching with NOT",
        text: "A library search for books that are not (fiction or poetry) returns the same list as not fiction and not poetry. Search engines and databases rewrite queries with De Morgan's laws so they can be run in whichever form is fastest.",
        tags: ["computing"],
        image: {
          src: librarySearchNotImage,
          caption: "A search for books that are not fiction or poetry keeps exactly the books that are neither fiction nor poetry, so both forms of the query find the same shelf.",
          alt: "A search bar reading NOT (fiction OR poetry) above the same query rewritten as NOT fiction AND NOT poetry, and a shelf where the red fiction and blue poetry books are dimmed and the other books are ringed in gold.",
        },
      },
      {
        title: "Wiring a warning light",
        text: "A light that should come on when it is not true that both doors are shut can be wired as door one open or door two open. Electricians and chip designers swap between the two forms with De Morgan's laws to use the gates they have to hand.",
        tags: ["electrical"],
        image: {
          src: warningLightDoorsImage,
          caption: "With one door open the light comes on: not both doors shut is wired as door one open or door two open.",
          alt: "Two doors, the first shut and the second open, wired into an OR gate whose output lights a gold lamp, with the words NOT (both shut) = one open OR two open.",
        },
      },
    ],
  };
});
