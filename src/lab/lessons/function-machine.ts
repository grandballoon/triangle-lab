// Inputs and outputs. A function is a rule that takes each allowed input to
// exactly one output: drawn as a machine with a slot in and a slot out, and
// beside it as a mapping diagram with an arrow from every input. Two inputs
// may share an output, but one input with two outputs, as ±√x gives, is not
// a function. (What the inputs and outputs may be is Domain and Range;
// feeding one machine into another is Composition.)

import { C, tint, type Draw } from "../draw.ts";
import { fmt, type Vec } from "../geo.ts";
import { num } from "../kit/coordinates.ts";
import { lesson, type Idea, type Readout } from "../scene.ts";
import spreadsheetCellRuleImage from "../../images/spreadsheet-cell-rule.svg";
import doseByWeightTableImage from "../../images/dose-by-weight-table.svg";

const IN = C.blue;
const OUT = C.pink;
const BAD = C.red;
const GOLD = C.gold;

const RULES = ["2x + 1", "x²", "√x", "±√x"] as const;
type Rule = (typeof RULES)[number];

interface RuleInfo {
  /** Every output for input x: none outside the domain, two for ±√x. */
  outputs: (x: number) => number[];
  tex: string;
  /** The inputs the mapping diagram shows. */
  sample: number[];
  idea: Idea;
}

const INFO: Record<Rule, RuleInfo> = {
  "2x + 1": {
    outputs: (x) => [2 * x + 1],
    tex: "2x + 1",
    sample: [-2, -1, 0, 1, 2],
    idea: {
      title: "One output for each input",
      text: "A function is a rule that takes each input to exactly one output. Written $f(x) = 2x + 1$, it sends $3$ to $f(3) = 2 \\cdot 3 + 1 = 7$, every time. The mapping diagram draws one arrow from each input to its output, and here every input has exactly one. The letter $x$ only holds the input's place, so $f(t) = 2t + 1$ is the same function.",
    },
  },
  "x²": {
    outputs: (x) => [x * x],
    tex: "x^2",
    sample: [-2, -1, 0, 1, 2],
    idea: {
      title: "Two inputs, one output",
      text: "Under $f(x) = x^2$ every input still has exactly one arrow, so it is a function, but two arrows may land on the same output: $2$ and $-2$ both go to $4$. Sharing an output is allowed; what a function never does is send one input two ways.",
    },
  },
  "√x": {
    outputs: (x) => (x >= 0 ? [Math.sqrt(x)] : []),
    tex: "\\sqrt{x}",
    sample: [0, 1, 4, 9],
    idea: {
      title: "Inputs it accepts",
      text: "The machine $f(x) = \\sqrt{x}$ takes each number $x \\ge 0$ to its one non-negative square root, so every input in the diagram has one arrow. A negative input has no real square root and gets no output at all: it is not one of the inputs this function accepts.",
    },
  },
  "±√x": {
    outputs: (x) => (x > 0 ? [Math.sqrt(x), -Math.sqrt(x)] : x === 0 ? [0] : []),
    tex: "\\pm\\sqrt{x}",
    sample: [0, 1, 4, 9],
    idea: {
      title: "Not a function",
      text: "The rule $\\pm\\sqrt{x}$ sends $4$ to both $2$ and $-2$: two red arrows leave one input. A function must give exactly one output for each input, so this rule is not a function, though each of its halves, $\\sqrt{x}$ and $-\\sqrt{x}$, is.",
    },
  },
};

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

/** An oval, for the sets of a mapping diagram. */
function oval(g: Draw, centre: Vec, rx: number, ry: number, color: string): void {
  const pts: Vec[] = [];
  for (let i = 0; i < 48; i++) {
    const t = (i / 48) * Math.PI * 2;
    pts.push({ x: centre.x + rx * Math.cos(t), y: centre.y + ry * Math.sin(t) });
  }
  g.polygon(pts, { color, fill: tint(color, 0.06), width: 2 });
}

export default lesson((s) => {
  const rule = s.choice("Rule", RULES, "2x + 1");
  const input = s.slider({ label: "x =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: -4, max: 9, value: 3, step: 0.5, format: (v) => num(v) });

  return {
    idea: () => INFO[rule.value].idea,

    draw(g) {
      const x = input.value;

      // The machine.
      const info = INFO[rule.value];
      const outs = info.outputs(x);
      const Y = 2.4;
      g.label({ x: -6.6, y: Y + 1.25 }, "input", { color: IN, size: 14, bold: true });
      bubble(g, { x: -6.6, y: Y }, num(x), IN);
      g.arrow({ x: -5.8, y: Y }, { x: -5.15, y: Y }, { color: C.dim, width: 2.5 });
      machine(g, { x: -3.75, y: Y }, "f", rule.value);
      g.label({ x: -1.2, y: Y + 1.25 }, outs.length > 1 ? "outputs" : "output", { color: outs.length > 1 ? BAD : OUT, size: 14, bold: true });
      if (outs.length === 0) {
        g.label({ x: -1.2, y: Y }, "none", { color: BAD, size: 16, bold: true });
        g.label({ x: -3.75, y: Y - 1.45 }, `${num(x)} has no output`, { color: BAD, size: 14, bold: true });
      } else {
        outs.forEach((v, i) => {
          const p = { x: -1.2, y: Y + (outs.length > 1 ? (i === 0 ? 0.8 : -0.8) : 0) };
          g.arrow({ x: -2.35, y: Y }, { x: p.x - 0.75, y: p.y }, { color: outs.length > 1 ? BAD : C.dim, width: 2.5 });
          bubble(g, p, num(v, 2), outs.length > 1 ? BAD : OUT);
        });
        if (outs.length > 1) g.label({ x: -3.75, y: Y - 1.45 }, "two outputs: not a function", { color: BAD, size: 14, bold: true });
      }

      // The mapping diagram.
      const sample = info.sample;
      const values = [...new Set(sample.flatMap(info.outputs))].sort((a, b) => b - a);
      const top = 3.5;
      const bottom = -2.2;
      const rowY = (i: number, n: number): number => (n === 1 ? (top + bottom) / 2 : top - ((top - bottom) * i) / (n - 1));
      oval(g, { x: 2, y: (top + bottom) / 2 }, 0.9, (top - bottom) / 2 + 0.6, IN);
      oval(g, { x: 6.2, y: (top + bottom) / 2 }, 0.9, (top - bottom) / 2 + 0.6, OUT);
      g.label({ x: 2, y: top + 0.95 }, "inputs", { color: IN, size: 14, bold: true });
      g.label({ x: 6.2, y: top + 0.95 }, "outputs", { color: OUT, size: 14, bold: true });
      const inY = new Map(sample.map((v, i) => [v, rowY(i, sample.length)]));
      const outY = new Map(values.map((v, i) => [v, rowY(i, values.length)]));
      for (const v of sample) {
        const lit = v === x;
        const outsV = info.outputs(v);
        for (const w of outsV) {
          g.arrow({ x: 2.5, y: inY.get(v)! }, { x: 5.7, y: outY.get(w)! }, { color: outsV.length > 1 ? BAD : lit ? GOLD : C.dim, width: lit ? 3 : 2 });
        }
        g.label({ x: 2, y: inY.get(v)! }, num(v), { color: lit ? GOLD : IN, size: 16, bold: true });
      }
      for (const w of values) g.label({ x: 6.2, y: outY.get(w)! }, num(w), { color: OUT, size: 16, bold: true });
    },

    readout() {
      const x = input.value;
      const info = INFO[rule.value];
      const outs = info.outputs(x);
      const arg = x < 0 ? `(${fmt(x)})` : fmt(x);
      // Put the input in for x, writing the product a coefficient makes: 2x at 3 is 2 · 3, not 23.
      const filled = info.tex.replace(/(\d)x/, "$1 \\cdot x").replace("x", arg);
      const rows: Readout[] = [];
      if (outs.length === 0) rows.push({ label: "Output", tex: `${filled} \\text{ is not a real number}`, tone: "warn" });
      else if (outs.length > 1) rows.push({ label: "Outputs", tex: `${filled} = ${fmt(outs[0], 2)} \\text{ or } ${fmt(outs[1], 2)}`, tone: "warn" });
      else rows.push({ label: "Output", tex: `f(${fmt(x)}) = ${filled} = ${fmt(outs[0], 2)}`, tone: "good" });
      return rows;
    },

    likes: [
      {
        title: "A vending machine",
        text: "Press B4 and you get the same snack every time; that is what makes the machine useful. Two buttons may sell the same snack, as two inputs may share an output. A button that sometimes gave crisps and sometimes a drink would be broken, as a rule with two outputs for one input is not a function.",
      },
      {
        title: "A coat check",
        text: "Hand in a ticket at a coat check and you get back one coat, the same one whatever time you come. Two friends may share a ticket for coats on one hanger, as two inputs may share an output, but a ticket that could fetch either of two strangers' coats would make the system useless.",
      },
    ],

    uses: [
      {
        title: "A formula in a spreadsheet",
        text: "A spreadsheet cell holding the formula =2*A1+1 is the function $f(x) = 2x + 1$, with cell A1 as its input. Change A1 and the cell recomputes; the same A1 always gives the same answer.",
        tags: ["computing"],
        image: {
          src: spreadsheetCellRuleImage,
          caption: "The formula =2*A1+1 is the function f(x) = 2x + 1: put 3 in cell A1 and the cell shows 7.",
          alt: "A spreadsheet with 3 in cell A1 and 7 in cell B1, the formula bar reading =2*A1+1, and an arrow from A1 through a box labelled f to B1.",
        },
      },
      {
        title: "A dose by body weight",
        text: "A children's medicine may be dosed at 15 mg for each kilogram of body weight, so the dose is the function $d(w) = 15w$ mg. Each weight gives exactly one dose, which is why the chart can be read without doubt; a 20 kg child gets 300 mg. Its domain is limited to the weights the medicine is approved for.",
        tags: ["health"],
        image: {
          src: doseByWeightTableImage,
          caption: "A dose of 15 mg per kilogram is the function d(w) = 15w: each weight maps to one dose, so 20 kg gives 300 mg.",
          alt: "A mapping diagram from weights 10, 15, 20 and 25 kg to doses 150, 225, 300 and 375 mg, the arrow from 20 to 300 in gold, beside a medicine bottle.",
        },
      },
    ],
  };
});
