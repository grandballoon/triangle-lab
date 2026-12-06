// Rows of things where some are alike. Line up n flags, r of them identical
// red ones and the rest all different. Numbering the reds gives n! rows, but
// each row as it looks is then counted r! times, once for each order of the
// numbered reds, so there are n!/r! rows. The finished figure shows one row,
// and under it the r! numbered rows that all look like it.

import { C, tint } from "../draw.ts";
import type { Vec } from "../geo.ts";
import { factorial, ordering, subsets } from "../kit/counting.ts";
import { lesson, term } from "../scene.ts";
import signalFlagsPennantsImage from "../../images/signal-flags-pennants.svg";
import anagramTilesLevelImage from "../../images/anagram-tiles-level.svg";

const GOLD = C.gold;
/** The other flags' colours, after the red ones. */
const FLAGS = [C.cyan, C.green, C.violet, C.orange, C.blue, C.pink, C.ink];
/** How many of the numbered copies of a row to draw. */
const SHOWN = 6;

export default lesson((s) => {
  const n = s.slider({ label: "flags", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 2, max: 7, value: 5, step: 1 });
  const r = s.slider({ label: "red", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 1, max: 7, value: 3, step: 1 });
  const nr = (): [number, number] => [n.value, Math.min(r.value, n.value)];

  return {
    idea: {
      title: "Rows with things alike",
      text: "In a row of $n$ flags, $r$ of them identical red ones, number the reds and there are $n!$ rows. But each row as it looks is then counted $r!$ times, once for each order of the numbered reds, the gold stack under the row. So there are $\\frac{n!}{r!}$ different rows: 5 flags with 3 red make $\\frac{120}{6} = 20$.",
    },

    draw(g, f) {
      // The slider can reach past n; bring it back so it shows the r drawn.
      if (r.value > n.value) r.value = n.value;
      const [N, R] = nr();
      const total = factorial(N) / factorial(R);
      const ids = Array.from({ length: N }, (_, i) => i);
      // One of the rows at a time, changing every few seconds.
      const idx = Math.floor(f.time / 1.4) % total;
      const reds = subsets(ids, R);
      const where = reds[idx % reds.length];
      const rest = ordering(
        Array.from({ length: N - R }, (_, i) => i),
        Math.floor(idx / reds.length) % factorial(N - R),
      );
      const colors: (string | null)[] = [];
      let next = 0;
      for (let i = 0; i < N; i++) colors.push(where.includes(i) ? null : FLAGS[rest[next++] ?? 0]);

      const flag = (at: Vec, height: number, width: number, color: string, o: { term?: string; width?: number } = {}): void => {
        g.segment({ x: at.x, y: at.y }, { x: at.x, y: at.y + height }, { color: C.dim, width: o.width ?? 2 });
        g.polygon(
          [
            { x: at.x, y: at.y + height },
            { x: at.x + width, y: at.y + height - width * 0.38 },
            { x: at.x, y: at.y + height - width * 0.75 },
          ],
          { color, fill: tint(color, 0.7), width: o.width ?? 2, term: o.term },
        );
      };

      // The row as it looks.
      const step = Math.min(1.5, 13 / N);
      ids.forEach((i) => flag({ x: (i - (N - 1) / 2) * step - 0.35, y: 1.9 }, 2.2, 0.8, colors[i] ?? C.red, { term: colors[i] ? undefined : "red" }));

      // The numbered rows that all look like it, one for each order of the reds.
      const copies = factorial(R);
      const shown = Math.min(copies, SHOWN);
      const mini = Math.min(0.6, 6 / N);
      const pitch = 0.62;
      const top = 1.0;
      for (let k = 0; k < shown; k++) {
        const y = top - k * pitch - 0.5;
        const numbers = ordering(
          Array.from({ length: R }, (_, i) => i + 1),
          k,
        );
        let red = 0;
        ids.forEach((i) => {
          const x = (i - (N - 1) / 2) * mini - 0.12;
          flag({ x, y }, 0.48, 0.3, colors[i] ?? C.red, { width: 1.5 });
          if (!colors[i]) g.label({ x: x + 0.12, y: y + 0.18 }, String(numbers[red++]), { color: C.ink, size: 10, bold: true, dx: -9 });
        });
      }
      const half = (N * mini) / 2 + 0.25;
      const bottom = top - shown * pitch - 0.1;
      g.polygon(
        [
          { x: -half, y: top },
          { x: half, y: top },
          { x: half, y: bottom },
          { x: -half, y: bottom },
        ],
        { color: GOLD, fill: tint(GOLD, 0.08), width: 2, term: "copies" },
      );
      if (copies > shown) g.label({ x: half + 0.2, y: bottom + 0.2 }, `… ${copies} in all`, { color: GOLD, size: 13, bold: true, align: "left" });

      g.label({ x: 0, y: -3.4 }, `${N}! ÷ ${R}! = ${total} rows of flags`, { color: GOLD, size: 20, bold: true, term: "rows" });
    },

    readout() {
      const [N, R] = nr();
      return [
        { label: "Rows with the reds numbered", tex: `${N}! = ${factorial(N)}` },
        { label: "Copies of each row", tex: `${R}! = ${term("copies", `${factorial(R)}`)}` },
      ];
    },

    key() {
      const [N, R] = nr();
      return { label: "Different rows", tex: `\\frac{n!}{r!} = \\frac{${N}!}{${R}!} = ${term("rows", `${factorial(N) / factorial(R)}`)}` };
    },

    likes: [
      {
        title: "Twins in a photo",
        text: "Swap two identical twins in a line-up for a photo and the picture does not change. A photographer counting different-looking line-ups would count each one twice if the twins were told apart, so the count is halved.",
      },
      {
        title: "Coins on a counter",
        text: "Three pennies and a dime laid in a row can only differ in where the dime is: four rows. Telling the pennies apart would give $4! = 24$, and each look would turn up $3! = 6$ times.",
      },
    ],

    uses: [
      {
        title: "Signal flags at sea",
        text: "A ship hoisting a column of 5 flags, 3 of them the same red pennant and 2 different, can send $\\frac{5!}{3!} = 20$ different signals. A signal book lists each once, however the identical pennants were pulled from the locker.",
        tags: ["navigation"],
        image: {
          src: signalFlagsPennantsImage,
          caption: "A column of five signal flags with three identical red pennants: swapping the pennants changes nothing, so the 5! orders of the flags count each signal 3! times, leaving 20 signals.",
          alt: "A ship's mast flying five flags, three of them identical red pennants outlined in gold, beside 5! ÷ 3! = 20.",
        },
      },
      {
        title: "Anagrams in word games",
        text: "The letters of LEVEL make $\\frac{5!}{2! \\cdot 2!} = 30$ different words, real or not: the two Ls and the two Es can each swap without changing anything. A word-game solver divides out every repeated letter this way before listing what to check.",
        tags: ["game-design"],
        image: {
          src: anagramTilesLevelImage,
          caption: "The tiles of LEVEL: the two Ls can swap and the two Es can swap without changing the word, so the 5! orders count each word 2! × 2! times, leaving 30.",
          alt: "Five letter tiles spelling LEVEL on a rack, with dashed arcs joining the two Ls and the two Es, above 5! ÷ (2! × 2!) = 30.",
        },
      },
    ],
  };
});
