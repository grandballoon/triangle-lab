// Cross-multiplying. Plot a/b as the point (b, a): equal ratios are points
// on one line through the origin. The finished figure draws P = (b, a) and
// Q = (d, c) on that line, and the two rectangles a × d and b × c, dashed.
// The diagonal halves the big rectangle and the two on it, so the shaded
// strips left over are equal, and so are the dashed rectangles: ad = bc.
// (Sharing an amount in a ratio is Dividing in a Ratio.)

import { C, tint } from "../draw.ts";
import { both, inBox, snapToGrid, type Vec } from "../geo.ts";
import { axes, onStage, plot, type Graph } from "../kit/algebra.ts";
import { texRatio } from "../kit/coordinates.ts";
import { box, texNum } from "../kit/proportions.ts";
import { lesson, term, type Readout } from "../scene.ts";
import mapScaleBarImage from "../../images/map-scale-bar.svg";
import recipeScalingImage from "../../images/recipe-scaling.svg";

const P_COLOR = C.cyan;
const Q_COLOR = C.pink;
const LINE = C.gold;
const GRAPH: Graph = { origin: { x: -7, y: -3 }, unit: { x: 1, y: 1 } };

export default lesson((s) => {
  const o = GRAPH.origin;
  // P is (b, a) in whole numbers; Q is t times P.
  const P = s.point(o.x + 3, o.y + 2, { label: "P", color: P_COLOR, constrain: both(snapToGrid(1), inBox(o.x + 1, o.x + 3, o.y + 1, o.y + 2)) });
  const t = s.slider({ label: "Q = t·P, t =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 0.5, max: 2, value: 2, step: 0.5 });

  const parts = (): { a: number; b: number; c: number; d: number } => {
    const b = Math.round(P.x - o.x);
    const a = Math.round(P.y - o.y);
    return { a, b, c: a * t.value, d: b * t.value };
  };

  return {
    idea: {
      title: "Cross-multiplying",
      text: "A proportion $\\frac{a}{b} = \\frac{c}{d}$ says two ratios are equal. Plotted as the points $(b, a)$ and $(d, c)$, equal ratios have equal slopes from $0$, so both lie on one line through the origin. Multiplying both sides by $bd$ gives $ad = bc$, and the figure shows why: the diagonal cuts the big rectangle, and the two small ones on it, into equal halves, so the two shaded strips left over have equal area, and adding the shared corner to each makes the dashed rectangles $a \\times d$ and $b \\times c$ equal too.",
    },

    draw(g) {
      const at = (x: number, y: number): Vec => onStage(GRAPH, { x, y });
      const { a, b, c, d } = parts();
      axes(g, GRAPH, { positive: true });
      plot(g, GRAPH, (x) => (a / b) * x, { color: LINE, width: 2, alpha: 0.7, from: 0 });

      // The near point and the far one, whichever t makes them.
      const [near, far] = t.value >= 1 ? [{ x: b, y: a }, { x: d, y: c }] : [{ x: d, y: c }, { x: b, y: a }];
      box(g, at(0, 0), at(far.x, far.y), { color: C.dim, width: 1.5 });
      box(g, at(near.x, 0), at(far.x, near.y), { color: C.green, fill: tint(C.green, 0.25), width: 2 });
      box(g, at(0, near.y), at(near.x, far.y), { color: C.violet, fill: tint(C.violet, 0.25), width: 2 });
      box(g, at(0, 0), at(far.x, near.y), { color: C.green, width: 2.5, dash: [7, 5], term: "cross" });
      box(g, at(0, 0), at(near.x, far.y), { color: C.violet, width: 2.5, dash: [7, 5], term: "cross" });
      g.label(at((near.x + far.x) / 2, near.y / 2), texNum(near.y * (far.x - near.x)), { color: C.green, size: 14, bold: true });
      g.label(at(near.x / 2, (near.y + far.y) / 2), texNum(near.x * (far.y - near.y)), { color: C.violet, size: 14, bold: true });

      const q = at(d, c);
      g.arrow(at(0, 0), q, { color: Q_COLOR, width: 3 });
      g.point(q, { color: Q_COLOR, r: 6 });
      g.label(q, `Q (${texNum(d)}, ${texNum(c)})`, { color: Q_COLOR, size: 14, bold: true, dx: 10, dy: -16, align: "left" });
      g.arrow(at(0, 0), P, { color: P_COLOR, width: 3 });
      g.label(P, `(${b}, ${a})`, { color: P_COLOR, size: 14, bold: true, dx: -16, dy: -6, align: "right" });
    },

    readout() {
      const { a, b, c, d } = parts();
      const frac = (n: number, m: number): string => `\\frac{${texNum(n)}}{${texNum(m)}}`;
      const rows: Readout[] = [
        { label: "Proportion", tex: `\\frac{a}{b} = ${frac(a, b)},\\quad \\frac{c}{d} = ${frac(c, d)} = ${texRatio(a, b)}`, tone: "good" },
        { label: "Shaded strips", tex: `a(d - b) = ${texNum(a * (d - b))},\\quad b(c - a) = ${texNum(b * (c - a))}` },
      ];
      return rows;
    },

    key() {
      const { a, b, c, d } = parts();
      return { label: "Cross products", tex: `ad = ${texNum(a)} \\cdot ${texNum(d)} = bc = ${texNum(b)} \\cdot ${texNum(c)} = ${term("cross", texNum(a * d))}`, tone: "good" };
    },

    likes: [
      {
        title: "Mixing paint",
        text: "A shade made from 2 tins of blue to 3 of white comes out the same in a batch of 4 blue to 6 white, since $\\frac23 = \\frac46$. A batch of 3 blue to 4 white is a different shade, and cross-multiplying shows it at once: $2 \\cdot 4 = 8$ but $3 \\cdot 3 = 9$.",
      },
    ],

    uses: [
      {
        title: "Scaling a recipe",
        text: "A recipe for 4 that uses 3 cups of flour needs $x$ cups for 6, where $\\frac{3}{4} = \\frac{x}{6}$. Cross-multiplying, $4x = 18$, so $x = 4.5$ cups. Every ingredient scales by the same factor, $\\frac{6}{4} = 1.5$.",
        tags: ["home"],
        image: {
          src: recipeScalingImage,
          caption: "A recipe for 4 that uses 3 cups of flour needs 4.5 cups for 6: 3/4 = x/6.",
          alt: "A recipe card reading Serves 4, 3 cups flour and a gold arrow marked × 1.5 to a second card reading Serves 6, 4½ cups flour, above a mixing bowl of flour with the line 3 / 4 = 4½ / 6.",
        },
      },
      {
        title: "Reading a map",
        text: "A map's scale is a ratio: at 1 cm to 5 km, every distance on the map is in proportion to the real one. Two towns 7 cm apart on the map are $\\frac{1}{5} = \\frac{7}{x}$, so $x = 35$ km apart on the ground, as the crow flies.",
        tags: ["navigation", "travel"],
        image: {
          src: mapScaleBarImage,
          caption: "On a map at 1 cm to 5 km, 7 cm between two towns stands for 35 km.",
          alt: "A simple green map with a winding road between two red town dots, a ruler measuring 7 cm between them, a scale bar marked 0, 5, 10 km with 1 cm = 5 km, and the line 7 × 5 = 35 km.",
        },
      },
    ],
  };
});
