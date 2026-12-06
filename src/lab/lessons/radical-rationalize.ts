// Rationalizing a denominator. 1/√2 and √2/2 are one length, seen in a unit
// square: the half-diagonal, which is the leg of a right isosceles triangle
// with hypotenuse 1. Multiplying by √b/√b rewrites any such fraction without
// a root underneath. The finished figure shows the square, its gold quarter
// and the fraction picked on a number line.

import { C, tint } from "../draw.ts";
import { fmt, lerp, mid } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import mainsVoltagePeakImage from "../../images/mains-voltage-peak.svg";
import paperSizesImage from "../../images/paper-sizes.svg";

const U = 4.2;
const SQ = { x: -6.6, y: -1.4 };
const LINE = { y: -3.7, x0: -6, perUnit: 3.2 };

interface Fraction {
  /** What the fraction is, as written. */
  given: string;
  /** Multiplied by a form of 1, worked through to a root-free bottom. */
  working: string;
  value: number;
}

const FRACTIONS: Record<string, Fraction> = {
  "1/√2": { given: "\\frac{1}{\\sqrt2}", working: "\\frac{1}{\\sqrt2} \\cdot \\frac{\\sqrt2}{\\sqrt2} = \\frac{\\sqrt2}{2}", value: 1 / Math.SQRT2 },
  "1/√3": { given: "\\frac{1}{\\sqrt3}", working: "\\frac{1}{\\sqrt3} \\cdot \\frac{\\sqrt3}{\\sqrt3} = \\frac{\\sqrt3}{3}", value: 1 / Math.sqrt(3) },
  "3/√6": { given: "\\frac{3}{\\sqrt6}", working: "\\frac{3}{\\sqrt6} \\cdot \\frac{\\sqrt6}{\\sqrt6} = \\frac{3\\sqrt6}{6} = \\frac{\\sqrt6}{2}", value: 3 / Math.sqrt(6) },
  "2/√8": { given: "\\frac{2}{\\sqrt8}", working: "\\frac{2}{\\sqrt8} = \\frac{2}{2\\sqrt2} = \\frac{1}{\\sqrt2} = \\frac{\\sqrt2}{2}", value: 2 / Math.sqrt(8) },
};
const NAMES = Object.keys(FRACTIONS);

export default lesson((s) => {
  const pick = s.choice("Fraction", NAMES, "1/√2");

  return {
    idea: {
      title: "Rationalizing a denominator",
      text: "The gold triangle is a quarter of a unit square, cut off by its diagonals: its hypotenuse is 1 and each leg is half a diagonal, $\\frac{\\sqrt2}{2}$. A leg times $\\sqrt2$ is the hypotenuse, so a leg is also $\\frac{1}{\\sqrt2}$, and the two forms are one number. In general $\\frac{a}{\\sqrt{b}} \\cdot \\frac{\\sqrt{b}}{\\sqrt{b}} = \\frac{a\\sqrt{b}}{b}$: multiplying by a form of 1 moves the root to the top without changing the value.",
    },

    draw(g) {
      const square = [SQ, { x: SQ.x + U, y: SQ.y }, { x: SQ.x + U, y: SQ.y + U }, { x: SQ.x, y: SQ.y + U }];
      const centre = { x: SQ.x + U / 2, y: SQ.y + U / 2 };

      g.polygon(square, { color: C.ink, width: 2.5 });
      g.along(square[0], square[1], "1", { color: C.ink, size: 15, bold: true, offset: -16 });
      g.segment(square[0], square[2], { color: C.dim, width: 1.5, dash: [5, 5] });
      g.segment(square[1], square[3], { color: C.dim, width: 1.5, dash: [5, 5] });
      g.polygon([square[0], square[1], centre], { color: C.gold, fill: tint(C.gold, 0.25), width: 3 });
      g.segment(square[0], centre, { color: C.gold, width: 3, term: "leg" });
      g.segment(square[1], centre, { color: C.gold, width: 3, term: "leg" });
      g.angle(square[0], centre, square[1], { color: C.gold, r: 14 });
      g.label(lerp(square[0], centre, 0.5), "√2/2", { color: C.gold, size: 14, bold: true, dx: -26, dy: 6 });
      g.label(lerp(square[1], centre, 0.5), "1/√2", { color: C.gold, size: 14, bold: true, dx: 26, dy: 6 });
      g.label(mid(square[2], square[3]), "diagonal √2", { color: C.dim, size: 13, dy: 14 });

      // The number line, with the fraction picked at its value.
      const name = pick.value;
      const frac = FRACTIONS[name];
      const at = (v: number): { x: number; y: number } => ({ x: LINE.x0 + v * LINE.perUnit, y: LINE.y });
      g.segment(at(0), at(3.7), { color: C.dim, width: 2 });
      for (let k = 0; k <= 3; k++) {
        g.segment({ x: at(k).x, y: LINE.y - 0.12 }, { x: at(k).x, y: LINE.y + 0.12 }, { color: C.dim, width: 2 });
        g.label(at(k), String(k), { color: C.dim, size: 12, dy: -18 });
      }
      g.point(at(frac.value), { color: C.gold, r: 7, term: "value" });
      g.label(at(frac.value), `${name} ≈ ${fmt(frac.value, 3)}`, { color: C.gold, size: 14, bold: true, dy: 16 });

      g.label({ x: 1.2, y: 2.4 }, "× 1, in disguise", { color: C.ink, size: 18, bold: true, align: "left" });
      g.label({ x: 1.2, y: 1.3 }, "multiply by the root below", { color: C.dim, size: 15, align: "left" });
    },

    readout() {
      const frac = FRACTIONS[pick.value];
      return [
        { label: "The leg, two ways", tex: `${term("leg", "\\frac{1}{\\sqrt2}")} = \\frac{\\sqrt2}{2}`, tone: "good" },
        { label: "Rewritten", tex: frac.working },
        { label: "The fraction picked", tex: `${frac.given} \\approx ${term("value", fmt(frac.value, 4))}` },
      ];
    },

    likes: [
      {
        title: "Dividing by a tenth",
        text: "Nobody divides 3 by 0.1 directly; you multiply top and bottom by 10 and get $\\frac{30}{1} = 30$. Rationalizing is the same move with $\\sqrt{b}$ in place of 10: choose the factor that turns the bottom into something easy, and multiply both parts by it.",
      },
      {
        title: "Making change",
        text: "A shop that only takes whole pounds turns 2.50 into 250 pence before counting. The amount is the same, written in units that suit the job. Multiplying by $\\frac{\\sqrt{b}}{\\sqrt{b}}$ re-expresses a number the same way, in a form where the awkward part is on top.",
      },
    ],

    uses: [
      {
        title: "Paper sizes",
        text: "A-series paper, like A4, has sides in the ratio $1 : \\sqrt2$, so folding a sheet in half gives a smaller sheet of exactly the same shape. Its short side is $\\frac{1}{\\sqrt2} = \\frac{\\sqrt2}{2} \\approx 0.707$ of its long side, which is why enlarging A4 to A3 on a copier is a 141% zoom and reducing it is 71%.",
        tags: ["art", "home"],
        image: {
          src: paperSizesImage,
          caption: "A-series paper keeps its shape when halved because its sides are in the ratio 1 : √2. Short over long is 1/√2 = √2/2, about 0.707.",
          alt: "An A4 sheet divided into an A5 half and two A6 quarters, labelled A5 and A6, all the same shape, with gold measuring lines marking the short side 1 and the long side √2.",
        },
      },
      {
        title: "Mains voltage",
        text: "Household alternating current swings back and forth, and its effective voltage is its peak divided by $\\sqrt2$. Electricians write this as peak times $\\frac{\\sqrt2}{2} \\approx 0.707$: a peak of about 170 volts gives the 120 volts of North American mains. Going the other way, 230 V mains in Europe peaks near $230\\sqrt2 \\approx 325$ volts.",
        tags: ["electrical", "home"],
        image: {
          src: mainsVoltagePeakImage,
          caption: "Mains voltage swings to a peak of about 170 V; its effective value is the peak over √2, peak × √2/2, about 120 V.",
          alt: "A sine wave of voltage with a gold dashed line at its peak marked 170 V and a second gold dashed level lower down marked 120 V.",
        },
      },
    ],
  };
});
