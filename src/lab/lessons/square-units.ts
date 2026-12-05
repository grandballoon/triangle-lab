// Square units. A square s inches on a side, ruled in centimetres: each
// side is 2.54·s cm, so the area is (2.54·s)² cm², and the factor from
// square inches to square centimetres is 2.54² ≈ 6.45, not 2.54. The
// finished figure draws the square with its centimetre grid and one square
// centimetre filled in.

import { C, tint } from "../draw.ts";
import { clamp } from "../geo.ts";
import { box, texNum } from "../kit/proportions.ts";
import { lesson, term, type Readout } from "../scene.ts";
import floorSquareYardsImage from "../../images/floor-square-yards.svg";

const CM_PER_IN = 2.54;
/** Stage units per centimetre. */
const PER_CM = 1.6;
const X0 = -7;
const Y0 = -3.4;
const INCH = C.cyan;
const CM = C.pink;

export default lesson((s) => {
  const side = s.slider({ label: "side =", format: (v) => `${v} in`, at: { x: 2.2, y: -4.3 }, width: 3.6, min: 0.5, max: 1.75, value: 1, step: 0.25 });

  return {
    idea: {
      title: "The factor, squared",
      text: "A square inch is $2.54\\text{ cm}$ by $2.54\\text{ cm}$, so it holds $2.54^2 \\approx 6.45$ square centimetres, as the grid shows, not $2.54$. Areas need the conversion factor twice, once for each direction: $1\\text{ in}^2 = \\left(\\frac{2.54\\text{ cm}}{1\\text{ in}}\\right)^2 \\text{ in}^2$. Volumes need it three times, so $1\\text{ in}^3 \\approx 16.4\\text{ cm}^3$.",
    },

    draw(g) {
      const sideCm = side.value * CM_PER_IN;
      const w = sideCm * PER_CM;
      box(g, { x: X0, y: Y0 }, { x: X0 + w, y: Y0 + w }, { color: INCH, fill: tint(INCH, 0.12), width: 2.5, term: "area" });
      for (let i = 1; i < sideCm; i++) {
        g.segment({ x: X0 + i * PER_CM, y: Y0 }, { x: X0 + i * PER_CM, y: Y0 + w }, { color: CM, width: 1.5, dash: [4, 4] });
        g.segment({ x: X0, y: Y0 + i * PER_CM }, { x: X0 + w, y: Y0 + i * PER_CM }, { color: CM, width: 1.5, dash: [4, 4] });
      }
      const one = clamp(PER_CM, 0, w);
      box(g, { x: X0, y: Y0 }, { x: X0 + one, y: Y0 + one }, { color: CM, fill: tint(CM, 0.3), width: 2 });
      g.label({ x: X0 + one / 2, y: Y0 + one / 2 }, "1 cm²", { color: C.ink, size: 13, bold: true });
      g.label({ x: X0 + w / 2, y: Y0 + w }, `${texNum(side.value)} in = ${texNum(sideCm, 3)} cm`, { color: C.dim, size: 13, dy: 12 });
      g.label({ x: X0 + w, y: Y0 + w / 2 }, `${texNum(side.value * side.value, 4)} in² ≈ ${texNum(sideCm * sideCm, 2)} cm²`, { color: INCH, size: 15, bold: true, dx: 14, align: "left" });
    },

    readout() {
      const x = side.value;
      const rows: Readout[] = [
        { label: "In square inches", tex: `${texNum(x)}^2 = ${texNum(x * x, 4)}\\text{ in}^2` },
        { label: "Factor for area", tex: "\\left(\\frac{2.54\\text{ cm}}{1\\text{ in}}\\right)^2 \\approx 6.45\\ \\frac{\\text{cm}^2}{\\text{in}^2}" },
      ];
      return rows;
    },

    key() {
      const x = side.value;
      return {
        label: "In square centimetres",
        tex: `${texNum(x * x, 4)}\\text{ in}^2 \\times \\left(\\frac{2.54\\text{ cm}}{1\\text{ in}}\\right)^2 = ${term("area", texNum(x * x * CM_PER_IN * CM_PER_IN, 2))}\\text{ cm}^2`,
      };
    },

    likes: [
      {
        title: "Tiling a bathroom wall",
        text: "Tiles 10 cm across fit 10 to a metre along a wall, but a square metre takes $10 \\times 10 = 100$ of them, not 10. Every unit of length becomes a row and a column at once, which is why areas scale with the square of the factor.",
      },
    ],

    uses: [
      {
        title: "Ordering flooring",
        text: "Carpet is often sold by the square yard and rooms measured in feet. A 12 ft by 15 ft room is 180 square feet, and since a yard is 3 feet, a square yard is $3 \\times 3 = 9$ square feet: $180\\text{ ft}^2 \\times \\frac{1\\text{ yd}^2}{9\\text{ ft}^2} = 20$ square yards, not 60.",
        tags: ["building", "home"],
        image: {
          src: floorSquareYardsImage,
          caption: "A 12 ft by 15 ft floor is 180 square feet, or 20 square yards, since one square yard is 3 ft by 3 ft, or 9 square feet.",
          alt: "A floor plan 15 ft by 12 ft divided into a 5 by 4 grid of square yards, one corner square yard in gold split into its 9 square feet and labelled 1 yd² = 9 ft², beside 180 ft² = 20 yd².",
        },
      },
    ],
  };
});
