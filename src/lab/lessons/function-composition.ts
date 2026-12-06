// Composition. Two machines in a row: the output of the first is the input
// of the second. The finished figure runs one input through both orders at
// once — g then f on top, f then g below — and the two answers differ, so
// the order matters, and f(g(x)) is read from the inside out.

import { C, tint, type Draw } from "../draw.ts";
import { fmt, type Vec } from "../geo.ts";
import { num } from "../kit/coordinates.ts";
import { lesson, type Readout } from "../scene.ts";
import deliveryFeeTaxImage from "../../images/delivery-fee-tax.svg";
import spreadsheetFormulaChainImage from "../../images/spreadsheet-formula-chain.svg";

const IN = C.blue;
const OUT = C.pink;
const GOLD = C.gold;

/** A number in a bubble. */
function bubble(g: Draw, p: Vec, text: string, color: string): void {
  g.circle(p, 0.72, { color, fill: tint(color, 0.18), width: 2.5 });
  g.label(p, text, { color, size: text.length > 4 ? 14 : 17, bold: true });
}

/** A machine: a box with its name inside and its rule underneath. */
function machine(g: Draw, centre: Vec, name: string, rule: string): void {
  const [w, h] = [2.7, 1.7];
  g.polygon(
    [
      { x: centre.x - w / 2, y: centre.y - h / 2 },
      { x: centre.x + w / 2, y: centre.y - h / 2 },
      { x: centre.x + w / 2, y: centre.y + h / 2 },
      { x: centre.x - w / 2, y: centre.y + h / 2 },
    ],
    { color: GOLD, fill: tint(GOLD, 0.12), width: 2.5 },
  );
  g.label({ x: centre.x, y: centre.y + 0.32 }, name, { color: GOLD, size: 18, bold: true });
  g.label({ x: centre.x, y: centre.y - 0.36 }, rule, { color: C.ink, size: 15, bold: true });
}

/** g(x) = x², then f(x) = 2x + 1. */
const square = (x: number): number => x * x;
const double = (x: number): number => 2 * x + 1;

interface Chain {
  y: number;
  first: [string, (v: number) => number, string];
  second: [string, (v: number) => number, string];
  name: string;
  color: string;
}

const CHAINS: readonly Chain[] = [
  { y: 2.6, first: ["g", square, "x²"], second: ["f", double, "2x + 1"], name: "f(g(x))", color: GOLD },
  { y: -0.9, first: ["f", double, "2x + 1"], second: ["g", square, "x²"], name: "g(f(x))", color: OUT },
];

export default lesson((s) => {
  const input = s.slider({ label: "x =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: -4, max: 4, value: 3, step: 0.5, format: (v) => num(v) });

  return {
    idea: {
      title: "One machine after another",
      text: "Feeding the output of $g(x) = x^2$ into $f(x) = 2x + 1$ makes the composition $f(g(x)) = 2x^2 + 1$, read from the inside out: $g$ acts first. The other order, $g(f(x)) = (2x + 1)^2$, is a different function, as the two rows show: at $x = 3$ the top one gives $19$ and the bottom one $49$. Composing functions depends on the order.",
    },

    draw(g) {
      const x = input.value;
      for (const { y, first, second, name, color } of CHAINS) {
        const mid = first[1](x);
        const end = second[1](mid);
        bubble(g, { x: -7, y }, num(x), IN);
        g.arrow({ x: -6.2, y }, { x: -5.4, y }, { color: C.dim, width: 2.5 });
        machine(g, { x: -4, y }, first[0], first[2]);
        g.arrow({ x: -2.6, y }, { x: -1.2, y }, { color: C.dim, width: 2.5 });
        g.label({ x: -1.9, y }, num(mid, 2), { color: C.ink, size: 15, bold: true, dy: 16 });
        machine(g, { x: 0.2, y }, second[0], second[2]);
        g.arrow({ x: 1.6, y }, { x: 2.5, y }, { color: C.dim, width: 2.5 });
        bubble(g, { x: 3.3, y }, num(end, 2), color);
        g.label({ x: 4.3, y }, `= ${name}`, { color, size: 17, bold: true, align: "left" });
      }
    },

    readout() {
      const x = input.value;
      const rows: Readout[] = [
        { label: "g first", tex: `f(g(${fmt(x)})) = 2 \\cdot ${fmt(x * x, 2)} + 1 = ${fmt(double(square(x)), 2)}` },
        { label: "f first", tex: `g(f(${fmt(x)})) = (${fmt(double(x), 2)})^2 = ${fmt(square(double(x)), 2)}` },
      ];
      return rows;
    },

    likes: [
      {
        title: "Washing, then drying",
        text: "Washing a shirt and then drying it is not the same as drying it and then washing it. Doing one job to the result of another is composition, and as with $f(g(x))$ and $g(f(x))$, the order you do them in changes what you end up with.",
      },
      {
        title: "Socks, then shoes",
        text: "Getting dressed composes two steps: socks go on first, then shoes go on over them. Done the other way round, the result is quite different. The step written innermost, socks in shoes(socks(feet)), is the one done first.",
      },
    ],

    uses: [
      {
        title: "Fee, then tax",
        text: "A shop adds a 5 delivery fee and then 10% tax to a 40 order: tax of the total gives $1.1 \\times (40 + 5) = 49.50$. Taxing the goods first and adding the fee after gives $1.1 \\times 40 + 5 = 49$. The same two steps in a different order are a different function of the price.",
        tags: ["money"],
        image: {
          src: deliveryFeeTaxImage,
          caption: "Adding the 5 fee and then taxing turns 40 into 49.50, while taxing first and adding the fee after gives 49: the order of the two steps changes the result.",
          alt: "Two rows of machines: 40 goes through + 5 then × 1.1 to give 49.50 in gold, and 40 goes through × 1.1 then + 5 to give 49.",
        },
      },
      {
        title: "Formulas that use formulas",
        text: "In a spreadsheet, a cell that computes =B1*B1 from a cell B1 that holds =2*A1+1 is the composition $g(f(x))$, with A1 as its input. The sheet works it out from the inside first: B1, then the cell that squares it.",
        tags: ["computing"],
        image: {
          src: spreadsheetFormulaChainImage,
          caption: "A1 holds 3, B1 = 2*A1+1 gives 7, and C1 = B1*B1 gives 49, so C1 is the composition g(f(A1)), worked out from the inside.",
          alt: "A spreadsheet row with cells A1 = 3, B1 = 7 from =2*A1+1 and C1 = 49 from =B1*B1, with gold arrows labelled f and g and the line C1 = g(f(A1)).",
        },
      },
    ],
  };
});
