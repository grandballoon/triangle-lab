// Conversion factors. An inch scale, a centimetre scale and a metre scale
// lined up show the gold marker's one length in three units. 2.54 cm / 1 in is a
// fraction equal to 1, so multiplying by it changes the units and not the
// length; turned over it converts back, and factors chain from one unit to
// the next. (Areas, which need the factor squared, are Square Units.)

import { C } from "../draw.ts";
import { scale, texNum } from "../kit/proportions.ts";
import { lesson, term, type Readout } from "../scene.ts";
import fuelEconomyConvertImage from "../../images/fuel-economy-convert.svg";

const CM_PER_IN = 2.54;
/** Stage units per centimetre. */
const PER_CM = 2;
const X0 = -6.5;
const INCH_Y = -0.2;
const CM_Y = -1.6;
const METRE_Y = -3.0;
const INCH = C.cyan;
const CM = C.pink;
const METRE = C.violet;
const MARK = C.gold;

const cancel = (unit: string): string => `\\cancel{\\text{${unit}}}`;

export default lesson((s) => {
  const reading = s.slider({ label: "x =", format: (v) => `${v} in`, at: { x: -7.6, y: -4.3 }, width: 3.6, min: 0, max: 2.5, value: 1.5, step: 0.25 });
  const inches = (): number => reading.value;

  return {
    idea: {
      title: "Multiplying by one",
      text: "The scales are lined up so they measure the same lengths, and the reading in centimetres is always $2.54$ times the reading in inches. Since $1\\text{ in} = 2.54\\text{ cm}$, the fraction $\\frac{2.54\\text{ cm}}{1\\text{ in}}$ equals $1$: multiplying by it changes the units without changing the length, and the inches cancel like a common factor. Turned over, $\\frac{1\\text{ in}}{2.54\\text{ cm}}$ is $1$ too and converts back, and factors chain: $\\frac{1\\text{ m}}{100\\text{ cm}}$ takes centimetres on to metres, the unit to get rid of always across the fraction bar from where it stands.",
    },

    draw(g) {
      const x = inches();
      const cm = x * CM_PER_IN;
      const marker = { x: X0 + x * PER_CM * CM_PER_IN, y: INCH_Y };
      scale(g, { x0: X0, y: INCH_Y, per: PER_CM * CM_PER_IN, to: 2.5, tick: 0.25, label: 1, unit: "in", color: INCH, digits: 0 });
      scale(g, { x0: X0, y: CM_Y, per: PER_CM, to: 6, tick: 0.5, label: 1, unit: "cm", color: CM, below: true, digits: 0 });
      scale(g, { x0: X0, y: METRE_Y, per: PER_CM * 100, to: 0.06, tick: 0.01, label: 0.02, unit: "m", color: METRE, below: true, digits: 2 });

      g.segment({ x: marker.x, y: INCH_Y + 0.4 }, { x: marker.x, y: METRE_Y - 0.1 }, { color: MARK, width: 2, dash: [5, 4] });
      g.label({ x: marker.x, y: INCH_Y }, `${texNum(x)} in`, { color: INCH, size: 15, bold: true, dy: 40 });
      g.point({ x: marker.x, y: CM_Y }, { color: CM, r: 5, term: "cm" });
      g.label({ x: marker.x, y: CM_Y }, `${texNum(cm, 3)} cm`, { color: CM, size: 15, bold: true, dx: 10, dy: 8, align: "left" });
      g.point({ x: marker.x, y: METRE_Y }, { color: METRE, r: 5 });
      g.label({ x: marker.x, y: METRE_Y }, `${texNum(cm / 100, 4)} m`, { color: METRE, size: 15, bold: true, dx: 10, dy: 8, align: "left" });
    },

    readout() {
      const x = inches();
      const cm = x * CM_PER_IN;
      const rows: Readout[] = [
        { label: "Back", tex: `${texNum(cm, 3)}\\,${cancel("cm")} \\times \\frac{1\\text{ in}}{2.54\\,${cancel("cm")}} = ${texNum(x)}\\text{ in}` },
        {
          label: "Chained",
          tex: `${texNum(x)}\\,${cancel("in")} \\times \\frac{2.54\\,${cancel("cm")}}{1\\,${cancel("in")}} \\times \\frac{1\\text{ m}}{100\\,${cancel("cm")}} = ${texNum(cm / 100, 4)}\\text{ m}`,
          tone: "good",
        },
      ];
      return rows;
    },

    key() {
      const x = inches();
      return {
        label: "Converted",
        tex: `${texNum(x)}\\,${cancel("in")} \\times \\frac{2.54\\text{ cm}}{1\\,${cancel("in")}} = ${term("cm", texNum(x * CM_PER_IN, 3))}\\text{ cm}`,
      };
    },

    likes: [
      {
        title: "Changing money",
        text: "If one euro buys 1.10 dollars, then $\\frac{1.10\\text{ dollars}}{1\\text{ euro}}$ is a fair swap, worth the same on both sides. Multiplying 50 euros by it gives 55 dollars, and turning it over takes dollars back to euros.",
      },
      {
        title: "Counting eggs by the dozen",
        text: "Five dozen eggs is $5\\text{ dozen} \\times \\frac{12\\text{ eggs}}{1\\text{ dozen}} = 60$ eggs. The dozens cancel, just as inches do, and the factor $\\frac{12\\text{ eggs}}{1\\text{ dozen}}$ is a fancy way of writing 1.",
      },
    ],

    uses: [
      {
        title: "Fuel economy abroad",
        text: "To compare a car rated at 30 miles per gallon with one rated in kilometres per litre, convert the distance and the volume: $\\frac{30\\text{ mi}}{1\\text{ gal}} \\times \\frac{1.609\\text{ km}}{1\\text{ mi}} \\times \\frac{1\\text{ gal}}{3.785\\text{ L}} \\approx 12.8$ km per litre. The miles cancel above and the gallons below.",
        tags: ["travel"],
        image: {
          src: fuelEconomyConvertImage,
          caption: "30 miles per gallon is about 12.8 kilometres per litre: two conversion factors, one for distance and one for volume.",
          alt: "A fuel pump nozzle on its hose above two car dashboard gauges, the first reading 30 MPG and a gold arrow pointing to the second reading 12.8 km/L, with the factors × 1.609 km per mi and ÷ 3.785 L per gal beneath.",
        },
      },
    ],
  };
});
