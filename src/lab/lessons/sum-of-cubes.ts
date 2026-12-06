// Sums and differences of cubes. Take a b-cube out of the corner of an
// a-cube and the rest splits into three slabs, each a − b thick, with faces
// a², ab and b². So a³ − b³ = (a − b)(a² + ab + b²), and putting −b for b
// gives a³ + b³ = (a + b)(a² − ab + b²). The finished figure shows the three
// slabs drawn apart round the dashed corner that is gone.

import { C, tint } from "../draw.ts";
import type { Vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import coolerWallVolumeImage from "../../images/cooler-wall-volume.svg";
import repeatedDigits1001Image from "../../images/repeated-digits-1001.svg";

const SLABS = [C.cyan, C.violet, C.pink];
const GONE = C.gold;
/** cos 30°, for the isometric view. */
const ISO = Math.sqrt(3) / 2;

type Box = { lo: [number, number, number]; hi: [number, number, number] };

export default lesson((s) => {
  const a = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 2, max: 6, value: 4, step: 1 });
  const b = s.slider({ label: "b =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 1, max: 5, value: 2, step: 1 });

  return {
    idea: {
      title: "The difference of cubes",
      text: "A cube of side $a$ with a cube of side $b$ gone from its corner, the dashed gold one, has volume $a^3 - b^3$. It splits into three slabs, each $a - b$ thick, with faces $a^2$, $ab$ and $b^2$, so $a^3 - b^3 = (a - b)(a^2 + ab + b^2)$. Putting $-b$ for $b$ gives the sum of cubes, $a^3 + b^3 = (a + b)(a^2 - ab + b^2)$, so $10^3 + 1 = 1001 = 11 \\cdot 91$.",
    },

    draw(g) {
      const x = a.value;
      const y = Math.min(b.value, x - 1);
      const h = x - y;
      const u = 2.9 / x;
      const base: Vec = { x: -3.2, y: 0.5 };
      // x runs to the right and forward, z to the left and forward, y up.
      const put = (p: number, q: number, r: number, shift: Vec): Vec => ({
        x: base.x + shift.x + ISO * (p - r) * u,
        y: base.y + shift.y + (q - 0.5 * (p + r)) * u,
      });
      const cuboid = ({ lo, hi }: Box, color: string, shift: Vec, o: { dash?: number[]; term?: string } = {}): void => {
        const [x0, y0, z0] = lo;
        const [x1, y1, z1] = hi;
        if (x1 <= x0 || y1 <= y0 || z1 <= z0) return;
        const P = (p: number, q: number, r: number): Vec => put(p, q, r, shift);
        const faces: [Vec[], number][] = [
          [[P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], 0.4],
          [[P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], 0.25],
          [[P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], 0.15],
        ];
        for (const [pts, shade] of faces) {
          g.polygon(pts, { color, fill: o.dash ? undefined : tint(color, shade), width: 2, dash: o.dash, term: o.term, feature: o.term ? "area" : undefined });
        }
      };

      // The slabs drawn a little apart, round the corner that is gone.
      const apart = 0.75;
      const slabs: Box[] = [
        { lo: [0, 0, 0], hi: [x, h, x] },
        { lo: [0, h, 0], hi: [h, x, x] },
        { lo: [h, h, 0], hi: [x, x, h] },
      ];
      const shifts: Vec[] = [
        { x: 0, y: -0.7 * apart },
        { x: -0.9 * apart, y: 0.35 * apart },
        { x: 0.9 * apart, y: 0.35 * apart },
      ];
      cuboid({ lo: [h, h, h], hi: [x, x, x] }, GONE, { x: 0, y: 0 }, { dash: [5, 4] });
      slabs.forEach((box, i) => cuboid(box, SLABS[i], shifts[i], { term: "rest" }));

      // Each slab's face.
      const names = ["a²", "ab", "b²"];
      const centres: [number, number, number][] = [
        [x / 2, h, x / 2],
        [h / 2, x, x / 2],
        [(h + x) / 2, x, h / 2],
      ];
      centres.forEach(([p, q, r], i) => g.label(put(p, q, r, shifts[i]), names[i], { color: SLABS[i], size: 16, bold: true }));
      g.label(put(x, 0, x / 2, shifts[0]), "a − b", { color: C.dim, size: 13, bold: true, dx: 34, dy: 4, align: "left" });

      const lines: [string, string][] = [
        ["a³ − b³", C.ink],
        ["= (a − b)(a² + ab + b²)", C.ink],
        [`= ${h} × (${x * x} + ${x * y} + ${y * y})`, GONE],
      ];
      lines.forEach(([text, color], i) => g.label({ x: 1.6, y: 2.4 - i * 0.9 }, text, { color, size: 18, bold: true, align: "left" }));
      if (b.value >= x) g.label({ x: 1.6, y: -1.6 }, `b must be less than a: using b = ${y}`, { color: C.red, size: 14, bold: true, align: "left" });
    },

    readout() {
      const x = a.value;
      const y = Math.min(b.value, x - 1);
      return [
        { label: "Slab volumes", tex: `${x - y} \\cdot ${x * x} + ${x - y} \\cdot ${x * y} + ${x - y} \\cdot ${y * y}` },
        { label: "Sum of cubes", tex: `${x}^3 + ${y}^3 = ${x ** 3 + y ** 3} = ${x + y} \\cdot ${x * x - x * y + y * y}` },
      ];
    },

    key() {
      const x = a.value;
      const y = Math.min(b.value, x - 1);
      return { label: "Difference of cubes", tex: `${x}^3 - ${y}^3 = ${x - y} \\cdot ${x * x + x * y + y * y} = ${term("rest", String(x ** 3 - y ** 3))}`, tone: "good" };
    },

    likes: [
      {
        title: "Peeling an onion of cubes",
        text: "A 4 × 4 × 4 block of sugar cubes with a 3 × 3 × 3 block inside has $64 - 27 = 37$ cubes in its outer shell on three sides, and $(4 - 3)(16 + 12 + 9) = 37$ counts them as three slabs one cube thick.",
      },
      {
        title: "Not like squares",
        text: "A sum of two squares, $a^2 + b^2$, never splits into real linear factors; a sum of two cubes always does. Odd powers behave like cubes: $a^5 + b^5$ has the factor $a + b$ too.",
      },
    ],

    uses: [
      {
        title: "The walls of a cooler",
        text: "A cube-shaped cooler 50 cm on a side with a 40 cm space inside has walls of volume $50^3 - 40^3$. Factored, that is $10 \\cdot (2500 + 2000 + 1600) = 61\\,000$ cm³ of foam, more than half the inside's 64 000 cm³: thick walls on a small box cost a lot of material.",
        tags: ["home"],
        image: {
          src: coolerWallVolumeImage,
          caption: "A cooler 50 cm on a side with a 40 cm space inside has walls of 50³ − 40³ = 10 × (2500 + 2000 + 1600) = 61 000 cm³.",
          alt: "A cube-shaped cooler 50 cm on a side with its lid open, a gold rim of 5 cm walls round a 40 cm opening, beside the lines 50³ − 40³ = 10 × 6100 = 61 000 cm³.",
        },
      },
      {
        title: "Numbers that repeat",
        text: "Any six-digit number made of three digits written twice, such as 123123, is that three-digit number times 1001. And $1001 = 10^3 + 1 = (10 + 1)(100 - 10 + 1) = 11 \\cdot 91 = 7 \\cdot 11 \\cdot 13$, so every such number is divisible by 7, 11 and 13, a favourite party trick.",
        tags: ["trade-tricks"],
        image: {
          src: repeatedDigits1001Image,
          caption: "Any number written abcabc is abc × 1001, and 1001 = 10³ + 1 = 7 × 11 × 13, so 123123 is divisible by 7, 11 and 13.",
          alt: "The number 123123, the second 123 in gold, above the lines 123 × 1001 and 1001 = 10³ + 1 = 7 × 11 × 13, with 7, 11 and 13 in gold.",
        },
      },
    ],
  };
});
