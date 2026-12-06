// Domain and range as shadows. The inputs a function accepts are its domain,
// the outputs it actually gives its range. On the graph they are shadows:
// light shone down onto the x-axis casts the domain, in blue, and light from
// the side onto the y-axis casts the range, in pink. A filled dot marks an
// end the shadow includes.

import { axes } from "../kit/algebra.ts";
import { at, curve, GRAPH, INPUT, OUTPUT, WINDOW, type Fn } from "../kit/functions.ts";
import { lesson, type Idea, type Readout } from "../scene.ts";
import thermostatDialDomainImage from "../../images/thermostat-dial-domain.svg";
import stoppingDistanceDomainImage from "../../images/stopping-distance-domain.svg";

const SHAPES = ["x²/2 − 2", "√(x + 4)", "(x³ − 9x)/6"] as const;
type Shape = (typeof SHAPES)[number];

interface ShapeInfo {
  fn: Fn;
  tex: string;
  domain: string;
  range: string;
  /** The ends of the domain and range in the window, for the shadows on the axes. */
  xs: [number, number];
  ys: [number, number];
  idea: Idea;
}

const INFO: Record<Shape, ShapeInfo> = {
  "x²/2 − 2": {
    fn: (x) => (x * x) / 2 - 2,
    tex: "\\tfrac{1}{2}x^2 - 2",
    domain: "\\text{all real } x",
    range: "y \\ge -2",
    xs: [WINDOW.xmin, WINDOW.xmax],
    ys: [-2, WINDOW.ymax],
    idea: {
      title: "Every input, not every output",
      text: "The inputs a function accepts are its domain, and the outputs it actually gives are its range. On a graph they are shadows: the blue shadow on the $x$-axis is the domain, the pink shadow on the $y$-axis the range. Every number can go into $\\tfrac{1}{2}x^2 - 2$, so its domain is all of the $x$-axis, but its outputs never go below $-2$, so its range is $y \\ge -2$.",
    },
  },
  "√(x + 4)": {
    fn: (x) => (x >= -4 ? Math.sqrt(x + 4) : NaN),
    tex: "\\sqrt{x + 4}",
    domain: "x \\ge -4",
    range: "y \\ge 0",
    xs: [-4, WINDOW.xmax],
    ys: [0, WINDOW.ymax],
    idea: {
      title: "Shadows that start somewhere",
      text: "The inputs a function accepts are its domain, and the outputs it actually gives are its range. On a graph they are shadows: the blue shadow on the $x$-axis is the domain, the pink shadow on the $y$-axis the range. The graph of $\\sqrt{x + 4}$ starts at $(-4, 0)$, since a negative number has no real square root, and rises for ever, so its domain is $x \\ge -4$ and its range $y \\ge 0$.",
    },
  },
  "(x³ − 9x)/6": {
    fn: (x) => (x ** 3 - 9 * x) / 6,
    tex: "\\tfrac{1}{6}(x^3 - 9x)",
    domain: "\\text{all real } x",
    range: "\\text{all real } y",
    xs: [WINDOW.xmin, WINDOW.xmax],
    ys: [WINDOW.ymin, WINDOW.ymax],
    idea: {
      title: "Shadows that cover everything",
      text: "The inputs a function accepts are its domain, and the outputs it actually gives are its range. On a graph they are shadows: the blue shadow on the $x$-axis is the domain, the pink shadow on the $y$-axis the range. The cubic $\\tfrac{1}{6}(x^3 - 9x)$ takes every input and, falling without end to the left and climbing without end to the right, reaches every height, so both shadows fill their whole axes.",
    },
  },
};

export default lesson((s) => {
  const which = s.choice("f(x) =", SHAPES, "√(x + 4)");

  return {
    idea: () => INFO[which.value].idea,

    draw(g) {
      const info = INFO[which.value];
      axes(g, GRAPH, { xName: "x", yName: "y" });

      const [x0, x1] = info.xs;
      const [y0, y1] = info.ys;
      g.segment(at(x0, 0), at(x1, 0), { color: INPUT, width: 9, alpha: 0.55 });
      g.segment(at(0, y0), at(0, y1), { color: OUTPUT, width: 9, alpha: 0.55 });
      if (x0 > WINDOW.xmin) g.point(at(x0, 0), { color: INPUT, r: 6 });
      if (y0 > WINDOW.ymin) g.point(at(0, y0), { color: OUTPUT, r: 6 });
      g.label(at(WINDOW.xmax, 0), "domain", { color: INPUT, size: 14, bold: true, dx: -4, dy: 16, align: "right" });
      g.label(at(0, WINDOW.ymax), "range", { color: OUTPUT, size: 14, bold: true, dx: -10, dy: -6, align: "right" });

      curve(g, info.fn, { color: g.accent, width: 3 });
    },

    readout() {
      const info = INFO[which.value];
      const rows: Readout[] = [
        { label: "Function", tex: `f(x) = ${info.tex}` },
        { label: "Domain", tex: info.domain },
        { label: "Range", tex: info.range },
      ];
      return rows;
    },

    likes: [
      {
        title: "A shadow on the floor",
        text: "Hold a bent wire under a lamp and its shadow on the floor shows how far it reaches from side to side, whatever its wiggles. The domain of a graph is that shadow on the $x$-axis, and the range is its shadow on a wall, the $y$-axis.",
      },
      {
        title: "A lift's buttons",
        text: "A lift in a ten-storey building takes only the floors on its panel: pressing for floor 14 does nothing, because 14 is not in its domain. And however it is used, it never stops below the basement or above the roof: those floors are its range.",
      },
    ],

    uses: [
      {
        title: "A thermostat's dial",
        text: "A heating thermostat may accept settings only from 10 °C to 30 °C, its domain, and the boiler output it calls for runs from off up to full power, its range. Knowing both tells you what you can ask of it and what it can possibly give back.",
        tags: ["home"],
        image: {
          src: thermostatDialDomainImage,
          caption: "The dial accepts settings from 10 °C to 30 °C, its domain, and the boiler it drives can give anything from off to full power, its range.",
          alt: "A thermostat dial with a gold arc from 10° to 30°, wired to a boiler with a flame, beside a dashed gold gauge running from off to full.",
        },
      },
      {
        title: "Where a formula can be used",
        text: "A stopping-distance formula for a car is fitted to speeds from 20 to 70 mph; outside that domain its answers are guesses. Engineers write the domain beside the formula for exactly that reason, and check that the range, the distances it gives, makes sense too.",
        tags: ["travel", "machines"],
        image: {
          src: stoppingDistanceDomainImage,
          caption: "A stopping-distance curve is trusted only between 20 and 70 mph, the shaded domain; outside it the dashed curve is a guess.",
          alt: "A graph of stopping distance against speed, solid gold between 20 and 70 mph inside a shaded band and dashed outside it, with a small red car.",
        },
      },
    ],
  };
});
