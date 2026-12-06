// Clearing a sum of roots from a denominator with its conjugate. The
// finished figure is a rectangle whose sides are the denominator and its
// conjugate: (x + y)(x − y) = x² − y² squares the roots away, so its area is a
// whole number, drawn against a dashed unit square, and the conjugate is the
// fraction's value times that number.

import { C, tint } from "../draw.ts";
import { fmt, mid, type Vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import goldenRectangleFrameImage from "../../images/golden-rectangle-frame.svg";
import impedanceConjugateImage from "../../images/impedance-conjugate.svg";

/** Stage units to one unit of length. */
const U = 1.4;
const CORNER = { x: -6.6, y: -3.2 };
const BOTTOM = C.cyan;
const SIDE = C.pink;

interface Fraction {
  /** The fraction as given. */
  given: string;
  /** The denominator and its conjugate, as TeX and canvas text, with their values. */
  bottom: { tex: string; text: string; value: number };
  conjugate: { tex: string; text: string; value: number };
  /** The top, and the whole number (bottom)(conjugate) comes to, worked as TeX. */
  top: number;
  product: string;
  /** The fraction rewritten with no root underneath. */
  result: string;
}

const r2 = Math.SQRT2;
const r3 = Math.sqrt(3);
const r5 = Math.sqrt(5);

const FRACTIONS: Record<string, Fraction> = {
  "1/(1+√2)": {
    given: "\\frac{1}{1+\\sqrt2}",
    bottom: { tex: "1+\\sqrt2", text: "1 + √2", value: 1 + r2 },
    conjugate: { tex: "\\sqrt2-1", text: "√2 − 1", value: r2 - 1 },
    top: 1,
    product: "2 - 1 = 1",
    result: "\\sqrt2-1",
  },
  "1/(2+√3)": {
    given: "\\frac{1}{2+\\sqrt3}",
    bottom: { tex: "2+\\sqrt3", text: "2 + √3", value: 2 + r3 },
    conjugate: { tex: "2-\\sqrt3", text: "2 − √3", value: 2 - r3 },
    top: 1,
    product: "4 - 3 = 1",
    result: "2-\\sqrt3",
  },
  "2/(√5+1)": {
    given: "\\frac{2}{\\sqrt5+1}",
    bottom: { tex: "\\sqrt5+1", text: "√5 + 1", value: r5 + 1 },
    conjugate: { tex: "\\sqrt5-1", text: "√5 − 1", value: r5 - 1 },
    top: 2,
    product: "5 - 1 = 4",
    result: "\\frac{2(\\sqrt5-1)}{4} = \\frac{\\sqrt5-1}{2}",
  },
  "1/(√3−√2)": {
    given: "\\frac{1}{\\sqrt3-\\sqrt2}",
    bottom: { tex: "\\sqrt3-\\sqrt2", text: "√3 − √2", value: r3 - r2 },
    conjugate: { tex: "\\sqrt3+\\sqrt2", text: "√3 + √2", value: r3 + r2 },
    top: 1,
    product: "3 - 2 = 1",
    result: "\\sqrt3+\\sqrt2",
  },
};
const NAMES = Object.keys(FRACTIONS);

const at = (x: number, y: number): Vec => ({ x: CORNER.x + x * U, y: CORNER.y + y * U });

export default lesson((s) => {
  const pick = s.choice("Fraction", NAMES, "1/(1+√2)");
  const value = (f: Fraction): number => f.top / f.bottom.value;

  return {
    idea: {
      title: "Clearing a sum with its conjugate",
      text: "A sum like $1 + \\sqrt2$ underneath is not cleared by multiplying by $\\sqrt2$. Its conjugate $\\sqrt2 - 1$ clears it, because $(x + y)(x - y) = x^2 - y^2$ squares each root away: the rectangle with those two sides has area $2 - 1 = 1$, the same as the dashed unit square. So $\\frac{1}{1 + \\sqrt2} = \\sqrt2 - 1$, and any fraction with a sum or difference of roots below rewrites the same way.",
    },

    draw(g) {
      const f = FRACTIONS[pick.value];
      const [w, h] = [f.bottom.value, f.conjugate.value];
      const rect = [at(0, 0), at(w, 0), at(w, h), at(0, h)];
      g.polygon([at(0, 0), at(1, 0), at(1, 1), at(0, 1)], { color: C.dim, width: 1.5, dash: [5, 5] });
      g.label(at(1, 1), "unit square", { color: C.dim, size: 12, dx: 6, dy: 10, align: "left" });
      g.polygon(rect, { color: C.gold, fill: tint(C.gold, 0.18), width: 2.5, term: "area", feature: "area" });
      g.segment(rect[0], rect[1], { color: BOTTOM, width: 4 });
      g.segment(rect[1], rect[2], { color: SIDE, width: 4 });
      g.along(rect[0], rect[1], f.bottom.text, { color: BOTTOM, size: 15, bold: true, offset: -18 });
      g.label(mid(rect[1], rect[2]), f.conjugate.text, { color: SIDE, size: 15, bold: true, dx: 12, align: "left" });

      // The fraction's value, a stretch of the conjugate side.
      const v = value(f);
      g.label({ x: 2.4, y: 2.6 }, `area = ${f.product.replace(/-/g, "−")}`, { color: C.gold, size: 18, bold: true, align: "left" });
      g.label({ x: 2.4, y: 1.6 }, `${pick.value} ≈ ${fmt(v, 3)}`, { color: C.ink, size: 16, bold: true, align: "left", term: "value" });
    },

    readout() {
      const f = FRACTIONS[pick.value];
      return [
        { label: "The conjugates multiplied", tex: `(${f.bottom.tex})(${f.conjugate.tex}) = ${term("area", f.product)}` },
        { label: "Rewritten", tex: `${f.given} \\cdot \\frac{${f.conjugate.tex}}{${f.conjugate.tex}} = ${f.result}` },
        { label: "The fraction picked", tex: `${f.given} \\approx ${term("value", fmt(value(f), 4))}` },
      ];
    },

    likes: [
      {
        title: "Multiplying near a round number",
        text: "To work out $98 \\times 102$ in your head, see it as $(100 - 2)(100 + 2) = 100^2 - 2^2 = 9996$. Pairing a number with its mirror image about a round number cancels the cross terms. The conjugate pairs $1 + \\sqrt2$ with $\\sqrt2 - 1$ the same way, and what is left is whole.",
      },
    ],

    uses: [
      {
        title: "The golden ratio in design",
        text: "The golden ratio $\\varphi = \\frac{1 + \\sqrt5}{2} \\approx 1.618$ shapes rectangles that designers and architects find pleasing. Its reciprocal comes from the conjugate: $\\frac{1}{\\varphi} = \\frac{2}{\\sqrt5 + 1} = \\frac{\\sqrt5 - 1}{2} \\approx 0.618$, which is why cutting a square off a golden rectangle leaves another one.",
        tags: ["art", "building"],
        image: {
          src: goldenRectangleFrameImage,
          caption: "Cutting a square off a golden rectangle leaves a smaller golden rectangle, its side the reciprocal of the golden ratio, about 0.618.",
          alt: "A golden rectangle canvas on an easel, its left square shaded slate and the remaining strip outlined in gold dashes, labelled 1 and 0.618, with a gold spiral arc through both.",
        },
      },
      {
        title: "Dividing by an impedance",
        text: "Electrical engineers write a circuit's impedance as a sum like $3 + 4j$, where $j = \\sqrt{-1}$. To divide by it they multiply top and bottom by its conjugate $3 - 4j$, since $(3 + 4j)(3 - 4j) = 9 + 16 = 25$ has no root left. It is the same move as here, with $\\sqrt{-1}$ in place of $\\sqrt2$.",
        tags: ["electrical"],
        image: {
          src: impedanceConjugateImage,
          caption: "A circuit's resistor and coil make the impedance 3 + 4j, and its conjugate 3 − 4j is its mirror image across the real axis.",
          alt: "An AC circuit with a resistor and a coil outlined in gold dashes, beside a plane where gold arrows run to the points 3 + 4j and its mirror image 3 − 4j.",
        },
      },
    ],
  };
});
