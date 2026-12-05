// Convincing but wrong. Three arguments that look sound and are not, each a
// finished picture of its own: a pattern (regions of a circle cut by chords
// go 1, 2, 4, 8, 16, then 31), a picture (four pieces rearranged seem to
// lose a square, because neither "triangle" is one, shown with the true
// hypotenuse dashed across both), and a line of algebra that quietly
// divides by zero, marked in red.

import { C, tint } from "../draw.ts";
import { polar, TAU, type Vec } from "../geo.ts";
import { lesson, type Idea, type Readout } from "../scene.ts";
import polyaConjectureCountImage from "../../images/polya-conjecture-count.svg";
import bomberSurvivorHolesImage from "../../images/bomber-survivor-holes.svg";

const CHORD = C.cyan;
const TRUE = C.gold;
const BAD = C.red;

const choose = (n: number, k: number): number => {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1);
  return r;
};
/** Regions of a circle cut by every chord between n points, no three chords meeting inside. */
const regions = (n: number): number => choose(n, 4) + choose(n, 2) + 1;

// The four pieces, in grid units, in each arrangement of the 13 by 5 "triangle".
type Piece = { color: string; a: [number, number][]; b: [number, number][] };
const PIECES: Piece[] = [
  { color: C.red, a: [[0, 0], [8, 0], [8, 3]], b: [[5, 2], [13, 2], [13, 5]] },
  { color: C.blue, a: [[8, 3], [13, 3], [13, 5]], b: [[0, 0], [5, 0], [5, 2]] },
  { color: C.orange, a: [[8, 0], [13, 0], [13, 1], [10, 1], [10, 2], [8, 2]], b: [[5, 0], [10, 0], [10, 1], [7, 1], [7, 2], [5, 2]] },
  { color: C.green, a: [[10, 1], [13, 1], [13, 3], [8, 3], [8, 2], [10, 2]], b: [[10, 0], [13, 0], [13, 2], [8, 2], [8, 1], [10, 1]] },
];

type Example = "a pattern" | "a picture" | "algebra";

const IDEAS: Record<Example, Idea> = {
  "a pattern": {
    title: "A pattern that breaks",
    text: "Put $n$ points on a circle and join every pair by a chord: one point leaves 1 region, then 2, 4, 8 and 16. Doubling looks certain, but six points make 31 regions, not 32. The true count is $\\binom{n}{4} + \\binom{n}{2} + 1$, which matches $2^{n-1}$ only up to five points: a pattern is a reason to look for a proof, not a proof.",
  },
  "a picture": {
    title: "A square goes missing",
    text: "The same four pieces fill a 13 by 5 triangle and then, rearranged, leave a 1 by 1 hole, though their areas add to $12 + 5 + 7 + 8 = 32$ both times. Neither outline is a triangle: the red slope is $\\frac{3}{8} = 0.375$ and the blue $\\frac{2}{5} = 0.4$, so the long side bends in on the left and out on the right of the dashed true hypotenuse. The two outlines differ by a thin sliver of area 1, exactly the hole: a picture can hide an assumption as well as words can.",
  },
  algebra: {
    title: "Dividing by zero",
    text: "Starting from $a = b$, every line follows routinely from the one before, and the last says $2 = 1$. The red line cancels $a - b$ from both sides, which divides by $a - b$, and $a - b = 0$. One bad line spoils a whole proof, which is why each one must be checked.",
  },
};

export default lesson((s) => {
  const example = s.choice<Example>("example", ["a pattern", "a picture", "algebra"]);

  return {
    idea: () => IDEAS[example.value],

    draw(g) {
      if (example.value === "a pattern") {
        // Circles for one to six points, the sixth breaking the doubling.
        for (let k = 1; k <= 6; k++) {
          const O: Vec = { x: -5.2 + ((k - 1) % 3) * 5.2, y: k <= 3 ? 2.3 : -1.5 };
          const r = 1.25;
          const pts = Array.from({ length: k }, (_, i) => polar(O, r, (i * TAU) / k + 0.5 + 0.22 * Math.sin(i * 2.3 + 1)));
          const wrong = regions(k) !== 2 ** (k - 1);
          g.circle(O, r, { color: C.ink, fill: tint(CHORD, 0.08), width: 2 });
          for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) g.segment(pts[i], pts[j], { color: CHORD, width: 1.5 });
          for (const p of pts) g.point(p, { color: TRUE, r: 5 });
          g.label({ x: O.x, y: O.y - r - 0.4 }, `${k} point${k === 1 ? "" : "s"}: ${regions(k)} region${regions(k) === 1 ? "" : "s"}`, { color: wrong ? BAD : TRUE, size: 15, bold: true });
          g.label({ x: O.x, y: O.y - r - 0.95 }, `doubling guesses ${2 ** (k - 1)}`, { color: C.dim, size: 13, bold: true });
        }
        return;
      }

      if (example.value === "a picture") {
        const u = 0.54;
        const origins: Vec[] = [
          { x: -7.4, y: -0.6 },
          { x: 0.4, y: -0.6 },
        ];
        origins.forEach((o, side) => {
          const at = ([x, y]: [number, number]): Vec => ({ x: o.x + x * u, y: o.y + y * u });
          for (let x = 0; x <= 13; x++) g.segment(at([x, 0]), at([x, 5]), { color: C.faint, width: 1 });
          for (let y = 0; y <= 5; y++) g.segment(at([0, y]), at([13, y]), { color: C.faint, width: 1 });
          for (const p of PIECES) {
            const pts = (side === 0 ? p.a : p.b).map(at);
            g.polygon(pts, { color: p.color, fill: tint(p.color, 0.4), width: 2 });
          }
          if (side === 1) {
            g.polygon([at([7, 1]), at([8, 1]), at([8, 2]), at([7, 2])], { color: TRUE, fill: tint(TRUE, 0.5), width: 3 });
            g.arrow(at([3.6, 3.6]), at([7.3, 1.7]), { color: TRUE, width: 2 });
            g.label(at([3.4, 3.6]), "hole", { color: TRUE, size: 14, bold: true, align: "right" });
          }
          g.segment(at([0, 0]), at([13, 5]), { color: C.ink, width: 2, dash: [6, 5] });
          const corner = side === 0 ? at([8, 3]) : at([5, 2]);
          g.circle(corner, 0.22, { color: TRUE, width: 2.5 });
          g.label(corner, side === 0 ? "bends in" : "bends out", { color: TRUE, size: 13, bold: true, dx: side === 0 ? -6 : 6, dy: 18, align: side === 0 ? "right" : "left" });
          g.label({ x: o.x + 6.5 * u, y: o.y - 0.5 }, side === 0 ? "12 + 5 + 7 + 8 = 32" : "the same pieces, and a hole", { color: C.dim, size: 14, bold: true });
        });
        g.label({ x: 0, y: 3.9 }, "red slope 3/8 = 0.375   blue slope 2/5 = 0.4", { color: C.ink, size: 16, bold: true });
        g.label({ x: 0, y: -2.3 }, "neither outline is a triangle: they differ by area 1", { color: TRUE, size: 15, bold: true });
        return;
      }

      const lines: [string, string][] = [
        ["a = b", C.ink],
        ["a² = ab", C.ink],
        ["a² − b² = ab − b²", C.ink],
        ["(a + b)(a − b) = b(a − b)", C.ink],
        ["a + b = b        ÷ (a − b), and a − b = 0", BAD],
        ["2b = b", C.dim],
        ["2 = 1", C.dim],
      ];
      lines.forEach(([text, color], i) => {
        g.label({ x: -5.6, y: 3.8 - i * 0.85 }, text, { color, size: 18, bold: true, align: "left" });
      });
    },

    readout() {
      const rows: Readout[] = [];
      if (example.value === "a pattern") {
        rows.push({ label: "Guess for six points", tex: "2^{6 - 1} = 32", tone: "dim" });
        rows.push({ label: "Truth", tex: `\\binom{6}{4} + \\binom{6}{2} + 1 = ${regions(6)}`, tone: "warn" });
      } else if (example.value === "a picture") {
        rows.push({ label: "Pieces", tex: "12 + 5 + 7 + 8 = 32" });
        rows.push({ label: "Slopes", tex: "\\tfrac{3}{8} \\ne \\tfrac{2}{5}", tone: "warn" });
      } else {
        rows.push({ label: "Bad line", tex: "a - b = 0, \\text{ so dividing by it is not allowed}", tone: "warn" });
      }
      return rows;
    },

    likes: [
      {
        title: "A magic trick",
        text: "A good trick looks impossible because it hides one move. The audience follows every step they see; the step they do not see is where it happens. A false proof works the same way.",
      },
      {
        title: "A drawing that tricks the eye",
        text: "Two lines can look different lengths because of the arrows on their ends, and a ruler shows they are equal. A picture suggests; a measurement or a proof decides.",
      },
    ],

    uses: [
      {
        title: "A conjecture checked to millions",
        text: "Pólya guessed that, up to any number from 2 on, at least half the numbers have an odd count of prime factors (counted with repeats). Checks up to millions agreed. It is false, and the first number where it fails is 906,150,257. Computer searches that find no exceptions are evidence, but only a proof covers every case.",
        tags: ["computing"],
        image: {
          src: polyaConjectureCountImage,
          caption: "Pólya's guess holds for every number tried up to 906,150,256 and fails at 906,150,257.",
          alt: "A line graph that stays at or below zero for a long stretch, then pokes just above the axis at the far right, at a gold point marked 906,150,257.",
        },
      },
      {
        title: "Armour where the holes are",
        text: "In the Second World War, planes came back with bullet holes mostly in the wings and body, and the obvious argument was to armour those places. The statistician Abraham Wald saw the hidden assumption: these were the planes that survived. Planes hit in the engines did not return, so the engines were the places that needed armour.",
        tags: ["machines", "travel"],
        image: {
          src: bomberSurvivorHolesImage,
          caption: "Holes on returning planes show where a plane can be hit and survive; the clean engines were where hits were fatal.",
          alt: "The outline of a four-engine plane seen from above, with dots for bullet holes scattered over the wings and body and none on the engines, which are outlined in gold.",
        },
      },
    ],
  };
});
