// Three circles. Seven regions inside, one outside; pick a region and set its
// count. Inclusion–exclusion for three sets adds the sizes, takes off the
// pairwise overlaps and adds back the triple overlap. The finished figure
// writes under each region's count how often the formula counts it: once.

import { C, tint } from "../draw.ts";
import { lesson, term } from "../scene.ts";
import { region, spot, VENN3 } from "../kit/venn.ts";
import multiplesTwoThreeFiveImage from "../../images/multiples-two-three-five.svg";
import spotlightsOverlapImage from "../../images/rgb-spotlights-overlap.svg";

const GOLD = C.gold;
const COLS = [C.cyan, C.pink, C.green] as const;
const NAMES = ["A", "B", "C"] as const;
const { box: BOX, discs: DISCS } = VENN3;

const REGIONS = ["A only", "B only", "C only", "A and B only", "A and C only", "B and C only", "all three"] as const;
/** Which circles each region lies inside, in REGIONS order. */
const MARKS: boolean[][] = [
  [true, false, false],
  [false, true, false],
  [false, false, true],
  [true, true, false],
  [true, false, true],
  [false, true, true],
  [true, true, true],
];

export default lesson((s) => {
  const pick = s.choice("Region", REGIONS);
  const count = s.slider({ label: "count", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 0, max: 15, value: 8, step: 1 });
  const neither = s.slider({ label: "neither", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 0, max: 15, value: 9, step: 1 });

  // One slider edits whichever region is picked: it takes that region's count when the pick changes.
  const counts = [8, 6, 7, 3, 2, 4, 1];
  let editing: string = pick.value;
  const sync = (): void => {
    const i = REGIONS.indexOf(pick.value);
    if (pick.value !== editing) {
      editing = pick.value;
      count.value = counts[i];
    } else counts[i] = count.value;
  };

  const totals = () => {
    sync();
    const sum = (test: (m: boolean[]) => boolean): number => MARKS.reduce((t, m, i) => t + (test(m) ? counts[i] : 0), 0);
    const size = [0, 1, 2].map((j) => sum((m) => m[j]));
    const pair = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => sum((m) => m[i] && m[j]));
    const triple = counts[6];
    const union = sum(() => true);
    return { size, pair, triple, union, U: union + neither.value };
  };

  return {
    idea: {
      title: "Inclusion–exclusion for three sets",
      text: "Three overlapping circles cut the universe into seven regions inside and one outside, and every element sits in exactly one. For three sets, $|A \\cup B \\cup C| = |A| + |B| + |C| - |A \\cap B| - |A \\cap C| - |B \\cap C| + |A \\cap B \\cap C|$: add the sets, take off the pairs, add back the middle. The small tally under each count shows why every region is counted once: an element in two sets is added twice and taken off once, $2 - 1$, and one in all three is added 3 times, taken off 3 times and added back once, $3 - 3 + 1$.",
    },

    draw(g) {
      const t = totals();
      g.polygon(
        [
          { x: BOX.x0, y: BOX.y0 },
          { x: BOX.x1, y: BOX.y0 },
          { x: BOX.x1, y: BOX.y1 },
          { x: BOX.x0, y: BOX.y1 },
        ],
        { color: C.dim, width: 1.5 },
      );
      const chosen = REGIONS.indexOf(pick.value);
      g.polygon(region(DISCS, MARKS[chosen], BOX), { color: GOLD, fill: tint(GOLD, 0.3), stroke: null });
      DISCS.forEach((d, j) => g.circle(d.c, d.r, { color: COLS[j], fill: tint(COLS[j], 0.06), width: 2.5, term: `size-${j}` }));
      const tags = [{ x: -6.6, y: 3.2 }, { x: -0.4, y: 3.2 }, { x: -6.0, y: -2.3 }];
      tags.forEach((p, j) => g.label(p, `${NAMES[j]}: ${t.size[j]}`, { color: COLS[j], size: 17, bold: true }));
      g.label({ x: -0.3, y: -2.35 }, `neither: ${neither.value}`, { color: C.dim, size: 14, bold: true, align: "right" });

      // Each region's count, and under it how often the formula counts it.
      const tally = (m: boolean[]): string => (["", "1", "2 − 1", "3 − 3 + 1"] as const)[m.filter(Boolean).length];
      MARKS.forEach((m, i) => {
        const p = spot(DISCS, m, BOX);
        const inner = m.filter(Boolean).length === 3;
        g.label({ x: p.x, y: p.y + 0.12 }, String(counts[i]), { color: i === chosen ? GOLD : C.ink, size: inner ? 16 : 20, bold: true });
        g.label({ x: p.x, y: p.y - (inner ? 0.25 : 0.32) }, tally(m), { color: C.dim, size: 10, bold: true });
      });

      const line = (row: number, text: string, color: string, size = 17, term?: string): void => {
        g.label({ x: 1.3, y: 3.4 - row * 0.85 }, text, { color, size, bold: true, align: "left", term });
      };
      const [ab, ac, bc] = t.pair;
      line(0, `${pick.value}: ${counts[chosen]}`, GOLD, 18);
      line(1.2, `|A| + |B| + |C| = ${t.size[0] + t.size[1] + t.size[2]}`, C.ink, 16);
      line(2.2, `− pairs: ${ab} + ${ac} + ${bc} = ${ab + ac + bc}`, C.ink, 16);
      line(3.2, `+ all three: ${t.triple}`, C.ink, 16);
      line(4.5, `|A ∪ B ∪ C| = ${t.union}`, GOLD, 20, "union");
    },

    readout() {
      const t = totals();
      const [ab, ac, bc] = t.pair;
      const [a, b, c] = t.size;
      return [
        { label: "Sizes", tex: `|A| = ${term("size-0", `${a}`)},\\ |B| = ${term("size-1", `${b}`)},\\ |C| = ${term("size-2", `${c}`)}` },
        { label: "Overlaps", tex: `|A \\cap B| = ${ab},\\ |A \\cap C| = ${ac},\\ |B \\cap C| = ${bc},\\ |A \\cap B \\cap C| = ${t.triple}` },
      ];
    },

    key() {
      const t = totals();
      const [a, b, c] = t.size;
      const [ab, ac, bc] = t.pair;
      return { label: "Union", tex: `${a + b + c} - ${ab + ac + bc} + ${t.triple} = ${term("union", `${t.union}`)}`, tone: "good" };
    },

    likes: [
      {
        title: "Three clubs at one school",
        text: "Counting students in the chess, drama or music club by adding the three rosters counts anyone in two clubs twice and anyone in all three three times. Taking off each shared pair fixes the doubles but removes the triple members entirely, so they are added back once.",
      },
      {
        title: "Correcting a correction",
        text: "Like fixing an overcharge and then noticing the refund was too big: each step repairs the one before. Subtracting pairs over-corrects for the centre, and adding the triple overlap back is the final adjustment.",
      },
    ],

    uses: [
      {
        title: "Three coloured spotlights",
        text: "Red, green and blue spotlights overlapping on a stage make the seven regions of a three-set Venn diagram, each with its own colour: red and green make yellow, green and blue cyan, red and blue magenta, and the centre, lit by all three, is white. A lighting designer reads the stage like the diagram.",
        tags: ["light", "art"],
        image: {
          src: spotlightsOverlapImage,
          caption: "Three spotlights light seven regions: one colour, two mixed, or all three together, which makes white.",
          alt: "Red, green and blue circles of light overlapping on a dark stage, with yellow, cyan and magenta where two overlap and a white centre outlined in gold.",
        },
      },
      {
        title: "Multiples of 2, 3 or 5",
        text: "From 1 to 100 there are 50 multiples of 2, 33 of 3 and 20 of 5; 16 of 6, 10 of 10 and 6 of 15; and 3 of 30. So $50 + 33 + 20 - 16 - 10 - 6 + 3 = 74$ numbers have one of those as a factor, and 26 have none of them.",
        tags: ["trade-tricks", "computing"],
        image: {
          src: multiplesTwoThreeFiveImage,
          caption: "From 1 to 100: 50 + 33 + 20 − 16 − 10 − 6 + 3 = 74 numbers are multiples of 2, 3 or 5.",
          alt: "Three overlapping circles for multiples of 2, 3 and 5 with 27, 14 and 7 in the one-set regions, 13, 7 and 3 in the two-set regions, 3 in the centre and 26 outside, beside the sum 50 + 33 + 20 − 16 − 10 − 6 + 3 = 74.",
        },
      },
    ],
  };
});
