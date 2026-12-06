// Operations on sets, shaded on a Venn diagram. With U = {1, …, 12}, A the
// even numbers and B the multiples of 3, every number sits in one of four
// regions; union, intersection, complement and difference are each a choice
// of regions to shade. The finished figure shades the operation picked, with
// the numbers it keeps. De Morgan's laws are their own lesson, de-morgan.

import { C } from "../draw.ts";
import { A_COL, B_COL, braces, kept, texBraces, vennNumbers, type Keeps } from "../kit/venn-numbers.ts";
import { lesson, term, type Idea } from "../scene.ts";
import lightFilterIntersectionImage from "../../images/light-filter-intersection.svg";
import meetingFreeTimesImage from "../../images/meeting-free-times.svg";

const GOLD = C.gold;

const OPS = ["A ∪ B", "A ∩ B", "Aᶜ", "A − B", "B − A"] as const;
type Op = (typeof OPS)[number];

interface Info {
  keeps: Keeps;
  tex: string;
  /** What the operation keeps, said as a finished fact. */
  says: string;
}

const INFO: Record<Op, Info> = {
  "A ∪ B": {
    keeps: (a, b) => a || b,
    tex: "A \\cup B",
    says: "The union $A \\cup B$ holds everything in $A$ or $B$ or both, every region inside a circle: $\\{2, 3, 4, 6, 8, 9, 10, 12\\}$.",
  },
  "A ∩ B": {
    keeps: (a, b) => a && b,
    tex: "A \\cap B",
    says: "The intersection $A \\cap B$ holds only what is in both, the region where the circles overlap: $\\{6, 12\\}$.",
  },
  "Aᶜ": {
    keeps: (a) => !a,
    tex: "A^c",
    says: "The complement $A^c$ is everything in the universe that is not in $A$, all of $U$ outside circle $A$: the odd numbers, and $|A^c| = |U| - |A| = 12 - 6 = 6$.",
  },
  "A − B": {
    keeps: (a, b) => a && !b,
    tex: "A - B",
    says: "The difference $A - B$ holds what is in $A$ but not in $B$, the crescent of $A$ outside $B$: $A - B = A \\cap B^c = \\{2, 4, 8, 10\\}$, not the same as $B - A$.",
  },
  "B − A": {
    keeps: (a, b) => b && !a,
    tex: "B - A",
    says: "The difference $B - A$ holds what is in $B$ but not in $A$, the crescent of $B$ outside $A$: $B - A = B \\cap A^c = \\{3, 9\\}$, not the same as $A - B$.",
  },
};

export default lesson((s) => {
  const op = s.choice("Shade", OPS);

  const idea = (): Idea => ({
    title: "Operations on sets",
    text: `With $U = \\{1, 2, \\ldots, 12\\}$, $A$ the even numbers and $B$ the multiples of 3, every number sits in one of the four regions of the diagram, and each operation on sets is a choice of regions, shaded gold. ${INFO[op.value].says}`,
  });

  return {
    idea,

    draw(g) {
      const info = INFO[op.value];
      vennNumbers(g, info.keeps, { numbers: true, term: "shaded" });
      const line = (y: number, text: string, color: string, size = 17): void => {
        g.label({ x: 1.6, y }, text, { color, size, bold: true, align: "left" });
      };
      line(3.3, "A = {2, 4, 6, 8, 10, 12}", A_COL, 16);
      line(2.5, "B = {3, 6, 9, 12}", B_COL, 16);
      line(1.2, op.value, GOLD, 22);
      line(0.4, `= ${braces(kept(info.keeps))}`, GOLD, 16);
    },

    readout() {
      const info = INFO[op.value];
      const list = kept(info.keeps);
      return [
        { label: "Shaded", tex: `${info.tex} = ${texBraces(list)}` },
        { label: "Size", tex: `|${info.tex}| = ${term("shaded", `${list.length}`)}` },
      ];
    },

    likes: [
      {
        title: "Two playlists",
        text: "Merge two playlists without duplicates and you get their union; the songs on both are their intersection. The songs on yours that are not on your friend's are the difference, and it is not the same list as theirs minus yours.",
      },
      {
        title: "'Or' and 'and' on a menu",
        text: "A menu marked 'vegetarian or gluten-free' offers more dishes than one marked 'vegetarian and gluten-free'. 'Or' widens the choice like a union, 'and' narrows it like an intersection, and 'not spicy' is a complement.",
      },
    ],

    uses: [
      {
        title: "Stacking colour filters",
        text: "A yellow filter passes red and green light and a cyan filter passes green and blue. Light through both must pass each, so the stack passes the intersection $\\{\\text{red}, \\text{green}\\} \\cap \\{\\text{green}, \\text{blue}\\} = \\{\\text{green}\\}$, and a white lamp seen through them looks green.",
        tags: ["light", "art"],
        image: {
          src: lightFilterIntersectionImage,
          caption: "Yellow passes {red, green}, cyan passes {green, blue}; together they pass only their intersection, {green}.",
          alt: "White light passing through a yellow filter and then a cyan filter, with red, green and blue rays; only the green ray, drawn in gold outline, comes out of both.",
        },
      },
      {
        title: "Finding a meeting time",
        text: "If one person is free at 9, 10, 11 and 2 o'clock and another at 10, 11, 3 and 4, a meeting must be in the intersection, 10 or 11. The union is every hour at least one of them could make, and the first person's free hours minus the second's are 9 and 2.",
        tags: ["home"],
        image: {
          src: meetingFreeTimesImage,
          caption: "Two people's free hours overlap at 10 and 11: the intersection is when both can meet.",
          alt: "Two rows of hourly slots from 9 to 4 with each person's free hours filled; the columns for 10 and 11, free in both rows, are outlined in gold.",
        },
      },
    ],
  };
});
