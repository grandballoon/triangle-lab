// The multiplication principle. Choices made in stages, where each choice
// leaves the same number of options at the next stage, multiply: the finished
// figure is a tree of shirts, trousers and hats ending in a × b × c leaves,
// one for each outfit.

import { C } from "../draw.ts";
import type { Vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import licencePlateCountImage from "../../images/licence-plate-count.svg";
import dialLockCombinationsImage from "../../images/dial-lock-combinations.svg";

const SHIRT = C.cyan;
const TROUSERS = C.pink;
const HAT = C.violet;
const GOLD = C.gold;

/** The x of each level of the tree: the root, shirts, trousers, hats. */
const LEVEL_X = [-6.8, -3.8, -0.8, 2.2];
const TOP = 3.7;
const BOTTOM = -2.6;

export default lesson((s) => {
  const a = s.slider({ label: "shirts", at: { x: -7.6, y: -4.3 }, width: 2.8, min: 1, max: 4, value: 3, step: 1 });
  const b = s.slider({ label: "trousers", at: { x: -3.8, y: -4.3 }, width: 2.8, min: 1, max: 4, value: 2, step: 1 });
  const c = s.slider({ label: "hats", at: { x: 0, y: -4.3 }, width: 2.8, min: 1, max: 3, value: 2, step: 1 });

  return {
    idea: {
      title: "The multiplication principle",
      text: "An outfit is chosen in stages: a shirt, then trousers, then a hat. Each of the $a$ shirts branches into the same $b$ pairs of trousers, and each of those into the same $c$ hats, so the tree ends in $a \\times b \\times c$ gold leaves, one for each outfit. When every choice leaves the same number of options at the next stage, the counts at each stage multiply.",
    },

    draw(g) {
      const counts = [a.value, b.value, c.value];
      const colors = [SHIRT, TROUSERS, HAT];
      const names = ["shirts", "trousers", "hats"];
      const terms = ["shirts", "trousers", "hats"];

      // Leaves spread evenly down the stage; each parent sits at the middle of its children.
      const leaves = counts.reduce((p, q) => p * q, 1);
      const gap = (TOP - BOTTOM) / leaves;
      let level: Vec[] = Array.from({ length: leaves }, (_, i) => ({ x: LEVEL_X[counts.length], y: TOP - gap * (i + 0.5) }));
      const levels: Vec[][] = [level];
      for (let d = counts.length - 1; d >= 0; d--) {
        const k = counts[d];
        level = Array.from({ length: level.length / k }, (_, i) => {
          const kids = level.slice(i * k, i * k + k);
          return { x: LEVEL_X[d], y: kids.reduce((t, p) => t + p.y, 0) / k };
        });
        levels.unshift(level);
      }
      for (let d = 0; d < counts.length; d++) {
        const k = counts[d];
        levels[d].forEach((p, i) => {
          for (let j = 0; j < k; j++) g.segment(p, levels[d + 1][i * k + j], { color: colors[d], width: 2 });
        });
        g.label({ x: LEVEL_X[d + 1], y: 4.4 }, `${counts[d]} ${names[d]}`, { color: colors[d], size: 14, bold: true, term: terms[d] });
      }
      levels.forEach((pts, d) => {
        const r = d === 0 ? 6 : Math.max(2.5, Math.min(6, gap * 14));
        if (d === 0) {
          g.point(pts[0], { color: C.ink, r });
          return;
        }
        const leaf = d === counts.length;
        for (const p of pts) g.point(p, { color: leaf ? GOLD : colors[d - 1], r, term: leaf ? "outfits" : undefined });
      });
      g.label({ x: LEVEL_X[counts.length] + 1.2, y: 0.6 }, `${counts.join(" × ")} =`, { color: C.ink, size: 18, bold: true, align: "left" });
      g.label({ x: LEVEL_X[counts.length] + 1.2, y: -0.3 }, `${leaves} outfits`, { color: GOLD, size: 20, bold: true, align: "left", term: "outfits" });
    },

    key() {
      const [A, B, H] = [a.value, b.value, c.value];
      return {
        label: "Outfits",
        tex: `a \\times b \\times c = ${term("shirts", `${A}`)} \\times ${term("trousers", `${B}`)} \\times ${term("hats", `${H}`)} = ${term("outfits", `${A * B * H}`)}`,
      };
    },

    likes: [
      {
        title: "Ordering at a sandwich counter",
        text: "Pick a bread, then a filling, then a sauce. Whatever bread you chose, the same fillings are on offer, so the number of different sandwiches is the three menu lengths multiplied, which is why a short menu can promise so many combinations.",
      },
      {
        title: "Getting dressed in the dark",
        text: "Grabbing a sock from one drawer and a shirt from another is two separate choices. Every sock goes with every shirt, so each new shirt in the wardrobe adds a whole row of outfits, not just one.",
      },
    ],

    uses: [
      {
        title: "How many licence plates",
        text: "A plate of three letters then three digits is filled in six stages, with 26 choices for each letter and 10 for each digit. So there are $26^3 \\times 10^3 = 17{,}576{,}000$ possible plates, enough for a large region; a fourth digit would make ten times as many.",
        tags: ["travel"],
        image: {
          src: licencePlateCountImage,
          caption: "Three letters and three digits make 26 × 26 × 26 × 10 × 10 × 10 = 17 576 000 plates.",
          alt: "A licence plate reading ABC 123, with 26 under each letter and 10 under each digit, multiplied out to 17 576 000.",
        },
      },
      {
        title: "Dials on a lock",
        text: "A luggage lock with three dials of digits 0 to 9 has $10 \\times 10 \\times 10 = 1000$ settings, from 000 to 999. A thief trying one a second would need under 17 minutes to try them all, which is why a fourth dial, making 10,000, is worth having.",
        tags: ["home", "trade-tricks"],
        image: {
          src: dialLockCombinationsImage,
          caption: "Three dials of ten digits each give 10 × 10 × 10 = 1000 settings, from 000 to 999.",
          alt: "A lock with three number dials showing 4, 7 and 2, each labelled 10 choices, and the line 10 × 10 × 10 = 1000.",
        },
      },
    ],
  };
});
