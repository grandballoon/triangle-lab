// Percent. p% is p hundredths, shown as p squares of a hundred, and p% of a
// number is p/100 times it. The finished figure draws the hundred-square
// grid with p squares filled, and beside it a bar of $80 stretched from the
// same hundred parts, with p of them, p% of 80, in gold. (Rises and cuts by
// a percent, and changes one after another, are Percent Changes Multiply.)

import { C, tint } from "../draw.ts";
import { fmt } from "../geo.ts";
import { box, texNum } from "../kit/proportions.ts";
import { lesson, term, type Readout } from "../scene.ts";
import roadGradeSignImage from "../../images/road-grade-sign.svg";

const GRID = C.cyan;
const PART = C.gold;
/** The price the bar shows, in dollars. */
const PRICE = 80;
const BAR_X = -0.5;
const BAR_H = 0.9;
const BAR_LONG = 7.5;
const CELL = 0.5;
const GRID_X = -7.2;
const GRID_Y = -3.2;

export default lesson((s) => {
  const p = s.slider({ label: "p =", format: (v) => `${v}%`, at: { x: -7.6, y: -4.3 }, width: 3.4, min: 0, max: 100, value: 20, step: 1 });

  return {
    idea: {
      title: "Per hundred",
      text: "Percent means per hundred: $p\\%$ is $\\frac{p}{100}$, so $p\\%$ of the grid of 100 squares is $p$ squares, $25\\%$ is a quarter of it and $100\\%$ is all of it. $p\\%$ of a number is $\\frac{p}{100}$ times it. The bar is the grid stretched out to $80$, each hundredth worth $0.8$, so $20\\%$ of $80$ is $0.2 \\times 80 = 16$, the gold part.",
    },

    draw(g) {
      const P = p.value;
      // The hundred squares, filled from the bottom row up.
      for (let i = 0; i < 100; i++) {
        const [col, row] = [i % 10, Math.floor(i / 10)];
        const a = { x: GRID_X + col * CELL, y: GRID_Y + row * CELL };
        box(g, a, { x: a.x + CELL, y: a.y + CELL }, { color: tint(GRID, 0.5), fill: i < P ? tint(GRID, 0.55) : undefined, width: 1 });
      }
      g.label({ x: GRID_X + 5 * CELL, y: GRID_Y + 10 * CELL }, `${P} of 100 squares = ${P}%`, { color: GRID, size: 15, bold: true, dy: 16 });

      // The $80 bar, and p hundredths of it.
      const y = 0.6;
      const part = (P / 100) * PRICE;
      box(g, { x: BAR_X, y }, { x: BAR_X + BAR_LONG, y: y + BAR_H }, { color: C.dim, fill: tint(C.dim, 0.2), width: 2 });
      g.label({ x: BAR_X, y: y + BAR_H }, "$80", { color: C.dim, size: 14, bold: true, dy: 12, align: "left" });
      box(g, { x: BAR_X, y }, { x: BAR_X + (P / 100) * BAR_LONG, y: y + BAR_H }, { color: PART, fill: tint(PART, 0.6), width: 2, term: "part" });
      g.label({ x: BAR_X, y }, `${P}% of 80 = ${texNum(part)}`, { color: PART, size: 15, bold: true, dy: -18, align: "left" });
    },

    readout() {
      const P = p.value;
      const rows: Readout[] = [{ label: "Percent", tex: `${P}\\% = \\frac{${P}}{100} = ${fmt(P / 100, 2)}` }];
      return rows;
    },

    key() {
      const P = p.value;
      return { label: "Of 80", tex: `${fmt(P / 100, 2)} \\times 80 = ${term("part", texNum((P / 100) * PRICE))}` };
    },

    likes: [
      {
        title: "Marks out of a hundred",
        text: "A score of 18 out of 25 is hard to compare with 35 out of 50 until both are made out of 100: $\\frac{18}{25} = \\frac{72}{100}$ and $\\frac{35}{50} = \\frac{70}{100}$, so 72% beats 70%. Percent puts every fraction over the same bottom.",
      },
    ],

    uses: [
      {
        title: "Road grades",
        text: "A road sign warning of a 6% grade means the road climbs 6 feet for every 100 feet across: its slope is $\\frac{6}{100}$. Over a mile of 5280 feet that is $0.06 \\times 5280 \\approx 317$ feet of climb, which matters to heavy trucks braking downhill.",
        tags: ["travel"],
        image: {
          src: roadGradeSignImage,
          caption: "A 6% grade climbs 6 feet for every 100 feet along the road.",
          alt: "A road gently climbing to the right past a yellow diamond truck-on-slope warning sign with a 6% plate, and a gold right triangle under the road, drawn to scale, marked 100 ft across and 6 ft up, with the line up 6 ft per 100 ft.",
        },
      },
    ],
  };
});
