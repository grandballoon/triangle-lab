// Number bases. Group n beads into bundles of b, bundles of bundles, and
// so on: the counts in each place are the digits of n in base b, and each
// place is worth a power of b. The finished figure shows the columns of
// beads with each digit's place value under it. Converting by repeated
// division is its own lesson, base-conversion.

import { C, tint } from "../draw.ts";
import { clamp } from "../geo.ts";
import { digits } from "../kit/integers.ts";
import { sup } from "../kit/powers.ts";
import { box } from "../kit/proportions.ts";
import { lesson, term } from "../scene.ts";
import byteSwitchesImage from "../../images/byte-switches.svg";
import stopwatchBaseSixtyImage from "../../images/stopwatch-base-sixty.svg";

const DIGIT = C.gold;
const PLACE = [C.cyan, C.green, C.violet, C.pink, C.orange, C.blue, C.red, C.cyan];

export default lesson((s) => {
  const n = s.slider({ label: "n =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 0, max: 200, value: 13, step: 1 });
  const b = s.slider({ label: "base", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 2, max: 10, value: 2, step: 1 });

  return {
    idea: {
      title: "Place value in base b",
      text: "Bundle $n$ beads in groups of $b$, then bundle the bundles in groups of $b$, and so on: each column holds fewer than $b$ beads of its kind, else it could bundle again, so the counts are digits from 0 to $b - 1$. Each column is worth a power of the base, $1, b, b^2, b^3, \\ldots$ from the right, written under it, and the digits times their place values add back up to $n$. So in base 2, $13 = 1101_2$: one 8, one 4, no 2 and one 1, and our usual numbers are the case $b = 10$.",
    },

    draw(g) {
      const [N, B] = [n.value, b.value];
      const ds = digits(N, B);
      const k = ds.length;
      // Place-value columns, highest on the left, each with its beads.
      const colW = Math.min(2.2, 14 / k);
      const x0 = -(k * colW) / 2;
      const r = clamp(colW * 4, 3, 7);
      ds.forEach((d, i) => {
        const place = k - 1 - i;
        const color = PLACE[place % PLACE.length];
        const lo = { x: x0 + i * colW + 0.08, y: -1.2 };
        const hi = { x: lo.x + colW - 0.16, y: 2.4 };
        const mid = (lo.x + hi.x) / 2;
        box(g, lo, hi, { color: tint(color, 0.6), fill: tint(color, 0.06), width: 1.5 });
        g.label({ x: mid, y: hi.y }, place === 0 ? "1s" : `${B}${sup(place)}s`, { color, size: 13, bold: true, dy: 12 });
        const per = 3;
        for (let j = 0; j < d; j++) {
          const [cx, cy] = [j % per, Math.floor(j / per)];
          g.point({ x: mid + (cx - 1) * Math.min(0.5, colW / 3.4), y: lo.y + 0.45 + cy * 0.55 }, { color, r });
        }
        g.label({ x: mid, y: lo.y }, String(d), { color: DIGIT, size: 22, bold: true, dy: -26, term: "digits" });
        g.label({ x: mid, y: lo.y - 1.1 }, `× ${B ** place}`, { color, size: colW < 1.2 ? 11 : 14, bold: true });
      });
      g.label({ x: 0, y: -3.1 }, `= ${N}`, { color: C.ink, size: 22, bold: true, term: "n" });
    },

    readout() {
      const [N, B] = [n.value, b.value];
      const ds = digits(N, B);
      const terms = ds.map((d, i) => `${d} \\cdot ${B}^{${ds.length - 1 - i}}`).join(" + ");
      return [
        { label: "Place values", tex: `${terms} = ${term("n", `${N}`)}` },
        { label: "Digits allowed", tex: B === 2 ? "0, 1" : `0, 1, \\ldots, ${B - 1}`, tone: "dim" },
      ];
    },

    key() {
      const [N, B] = [n.value, b.value];
      return { label: `In base ${B}`, tex: `${term("n", `${N}`)} = ${term("digits", digits(N, B).join(""))}_{${B}}`, tone: "good" };
    },

    likes: [
      {
        title: "An odometer",
        text: "A car's mileage counter rolls each wheel from 9 back to 0 and nudges the next wheel on by one. That carry is the bundling of ten into one of the next place; an odometer with wheels marked 0 to 4 would count in base 5.",
      },
      {
        title: "Eggs, dozens and gross",
        text: "Counting eggs by the dozen and by the gross, 144, is counting in base 12: 150 eggs are 1 gross, 0 dozen and 6 eggs, so they write $106_{12}$.",
      },
    ],

    uses: [
      {
        title: "Bits and bytes",
        text: "A computer stores numbers as rows of switches, each off or on. Eight of them, a byte, hold a binary number from 0 to 255: the switches 01001101 stand for $64 + 8 + 4 + 1 = 77$. Programmers often write bytes in base 16, two hexadecimal digits each, using A to F for ten to fifteen.",
        tags: ["computing"],
        image: {
          src: byteSwitchesImage,
          caption: "Eight switches set to 01001101 make the binary number 64 + 8 + 4 + 1 = 77.",
          alt: "Eight toggle switches set to 0 1 0 0 1 1 0 1, with the place values 128 down to 1 above them, the on ones in gold, and the sum 64 + 8 + 4 + 1 = 77.",
        },
      },
      {
        title: "Hours, minutes and seconds",
        text: "Time is counted in base 60 above the second: 60 seconds make a minute and 60 minutes an hour. So 3725 seconds is $3725 = 1 \\cdot 3600 + 2 \\cdot 60 + 5$, which a stopwatch shows as 1:02:05. Angles are measured the same way, in degrees, minutes and seconds of arc.",
        tags: ["sport"],
        image: {
          src: stopwatchBaseSixtyImage,
          caption: "3725 seconds on a stopwatch reads 1:02:05, the number 3725 written in base 60.",
          alt: "A stopwatch reading 1:02:05 beside the line 3725 s = 1 × 3600 + 2 × 60 + 5.",
        },
      },
    ],
  };
});
