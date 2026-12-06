// Scale a figure by k and its area is multiplied by k². A triangle (whose
// altitude stretches by k along with its base), a square counted in copies of
// the original, and a circle each sit beside their scaled copy, every length
// marked and the area's two lengths drawn as a box (the triangle's), a grid of
// copies (the square's) or the square on the radius (the circle's).

import { C, tint, type Draw } from "../draw.ts";
import { fmt, mid, polygonArea, vec, type Vec } from "../geo.ts";
import { lesson, term, type Idea } from "../scene.ts";
import cableCoreSizesImage from "../../images/cable-core-sizes.svg";
import mapLakeAreaImage from "../../images/map-lake-area.svg";
import pizzaSizeCompareImage from "../../images/pizza-size-compare.svg";
import telescopeLightGraspImage from "../../images/telescope-light-grasp.svg";

const BASE_Y = -2.9;
const ORIGINAL_X = -7.3; // left edge of the original figure
const SCALED_X = -3.8; // left edge of its scaled copy

// The original figures, in stage units.
const TRI = { base: 2.4, height: 2, foot: 1.6 };
const SIDE = 2;
const RADIUS = 1;

const ORIGINAL = C.blue;
const LENGTH = C.gold;

const SHAPES = ["Triangle", "Square", "Circle"] as const;
type Shape = (typeof SHAPES)[number];

/** Corners of the triangle scaled by `k`: base ends, apex, foot of the altitude. */
function triangle(left: number, k: number): { p: Vec; q: Vec; apex: Vec; foot: Vec } {
  return {
    p: vec(left, BASE_Y),
    q: vec(left + k * TRI.base, BASE_Y),
    apex: vec(left + k * TRI.foot, BASE_Y + k * TRI.height),
    foot: vec(left + k * TRI.foot, BASE_Y),
  };
}

const square = (left: number, side: number): Vec[] => [
  vec(left, BASE_Y),
  vec(left + side, BASE_Y),
  vec(left + side, BASE_Y + side),
  vec(left, BASE_Y + side),
];

function area(shape: Shape, k: number): number {
  if (shape === "Triangle") {
    const t = triangle(0, k);
    return polygonArea([t.p, t.q, t.apex]);
  }
  if (shape === "Square") return polygonArea(square(0, k * SIDE));
  return Math.PI * (k * RADIUS) ** 2;
}

/** What the finished figure of each shape shows about its two lengths. */
const PIECES: Record<Shape, string> = {
  Triangle: "The dashed box round each triangle is $b$ by $h$; the scaled box is $k$ times wider and $k$ times taller.",
  Square: "The scaled square shows it outright: the grid cuts it into $k^2$ copies of the original, one of them shaded blue.",
  Circle: "The gold square on each radius is $r \\cdot r$, and the circle is $\\pi$ of those squares at any size.",
};

export default lesson((s) => {
  const shape = s.choice("Shape", SHAPES);
  const factor = s.slider({ label: "k =", at: { x: -7.6, y: -4.3 }, width: 5, min: 0.5, max: 3, value: 2, step: 0.25 });

  /** The chosen figure: the original, or its copy scaled by k. */
  function figure(g: Draw, copy: boolean): void {
    const left = copy ? SCALED_X : ORIGINAL_X;
    const k = copy ? factor.value : 1;
    const color = copy ? g.accent : ORIGINAL;
    const name = (letter: string, length: number): string =>
      copy ? `k·${letter} = ${fmt(k * length, 2)}` : `${letter} = ${fmt(length, 2)}`;
    // The copy is k² originals: the mark the key number lights.
    const glass = { fill: tint(color, 0.22), color, width: 2.5, term: copy ? "ratio" : undefined };
    let top = BASE_Y;
    let centre = left;

    if (shape.value === "Triangle") {
      const t = triangle(left, k);
      top = t.apex.y;
      centre = left + (k * TRI.base) / 2;
      const box = [t.p, t.q, vec(t.q.x, top), vec(t.p.x, top)];
      g.polygon(box, { color: C.dim, width: 1.5, dash: [5, 5] });
      g.polygon([t.p, t.q, t.apex], glass);
      g.segment(t.apex, t.foot, { color: LENGTH, width: 2, dash: [6, 5] });
      g.angle(t.apex, t.foot, t.q, { color: LENGTH, r: 11, width: 1.5 });
      g.segment(t.p, t.q, { color: LENGTH });
      g.along(t.p, t.q, name("b", TRI.base), { color: LENGTH, offset: -16 });
      g.label(mid(t.apex, t.foot), name("h", TRI.height), { color: LENGTH, size: 14, align: "left", dx: 8 });
    } else if (shape.value === "Square") {
      const side = k * SIDE;
      const corners = square(left, side);
      top = BASE_Y + side;
      centre = left + side / 2;
      g.polygon(corners, glass);
      if (copy) {
        // The original square laid into the corner, and the grid of its copies.
        const cell = Math.min(side, SIDE);
        g.polygon(square(left, cell), { fill: tint(ORIGINAL, 0.35), stroke: null });
        for (let d = SIDE; d < side - 1e-9; d += SIDE) {
          g.segment(vec(left + d, BASE_Y), vec(left + d, top), { color, width: 1.5 });
          g.segment(vec(left, BASE_Y + d), vec(left + side, BASE_Y + d), { color, width: 1.5 });
        }
      }
      g.segment(corners[0], corners[1], { color: LENGTH });
      g.along(corners[0], corners[1], name("a", SIDE), { color: LENGTH, offset: -16 });
    } else {
      const r = k * RADIUS;
      const o = vec(left + r, BASE_Y + r);
      top = BASE_Y + 2 * r;
      centre = o.x;
      g.circle(o, r, glass);
      // The square on the radius: the circle is always π of these.
      const onRadius = [o, vec(o.x + r, o.y), vec(o.x + r, o.y + r), vec(o.x, o.y + r)];
      g.polygon(onRadius, { fill: tint(LENGTH, 0.18), color: LENGTH, width: 1.5, dash: [5, 5] });
      g.segment(o, vec(o.x + r, o.y), { color: LENGTH });
      g.point(o, { color: LENGTH, r: 3.5 });
      g.label(vec(centre, BASE_Y), name("r", RADIUS), { color: LENGTH, size: 14, dy: -16 });
    }
    g.label(vec(centre, top), `area ${fmt(area(shape.value, k), 2)}`, { color, dy: 18, bold: true });
  }

  return {
    idea: (): Idea => ({
      title: "Area grows by the scale factor squared",
      text: `Scaling a figure by $k$ multiplies every length in it by $k$, not only the sides: the triangle's altitude $h$ and the circle's radius $r$ grow by $k$ too. An area multiplies two lengths, $\\tfrac12 bh$, $a \\cdot a$ or $\\pi \\cdot r \\cdot r$, so it takes the factor twice and grows by $k^2$. ${PIECES[shape.value]}`,
    }),

    likes: [
      {
        title: "Tiling a bigger floor",
        text: "A kitchen floor needs a certain number of tiles. A room twice as long and twice as wide needs four times as many, not two: every row is twice as long, and there are twice as many rows. Each length doubles once, but the area feels the doubling twice, once across and once along.",
      },
      {
        title: "Ordering a bigger pizza",
        text: "A pizza twice as wide across has four times the topping, because its radius doubles and the area $\\pi \\cdot r \\cdot r$ uses the radius twice. The crust round the edge is only a length, so it merely doubles: that is why a big pizza has less crust for each bite.",
      },
    ],
    uses: [
      {
        title: "Which pizza is better value?",
        text: "A 30 cm pizza is $1.5$ times as wide as a 20 cm one, so it has $1.5^2 = 2.25$ times as much pizza. Unless it costs more than $2.25$ times as much, the big one is the better deal, even if its price looks steep.",
        tags: ["money", "home"],
        image: {
          src: pizzaSizeCompareImage,
          caption: "A 20 cm pizza beside a 30 cm one: the larger is 1.5 times as wide but has 2.25 times as much pizza.",
          alt: "Two pepperoni pizzas seen from above, a small one with its diameter marked 20 and a larger one with its diameter marked 30, the diameters drawn in dashed gold.",
        },
      },
      {
        title: "Areas on a map",
        text: "On a 1:25,000 walking map, 1 cm stands for 250 m. A lake that covers 4 squares of 1 cm by 1 cm on the map is not 4 times 250 m across, but 4 squares of 250 m by 250 m: $4 \\times 62{,}500 = 250{,}000$ square metres, or 25 hectares. Every map area is multiplied by the scale squared.",
        tags: ["navigation"],
        image: {
          src: mapLakeAreaImage,
          caption: "A lake on a 1:25,000 map: it covers four 1 cm squares, and each square stands for 250 m by 250 m on the ground.",
          alt: "A gridded map with a blue lake filling a block of two by two squares outlined in dashed gold, one square's side marked 250, plus a red road and some green trees.",
        },
      },
      {
        title: "Cable sized by its copper",
        text: "Electric cable is sold by the area of its copper core, not its width: $1.5$ mm² for a lighting circuit, $6$ mm² for a cooker. Since area grows as the square of the width, the cooker cable has $4$ times the copper but a core only $\\sqrt4 = 2$ times as wide, about $2.8$ mm across against $1.4$ mm for a solid core.",
        tags: ["electrical"],
        image: {
          src: cableCoreSizesImage,
          caption: "Two cable ends: the 6 mm² core holds four times the copper of the 1.5 mm² core, but it is only twice as wide.",
          alt: "The cut ends of two round cables side by side, a small cream one and a large grey one, each with red insulation around a copper core. Each core is circled in dashed gold with a gold line across it, the small one marked 1.5 and the large one 6.",
        },
      },
      {
        title: "How much light a telescope gathers",
        text: "A telescope collects light over the area of its main mirror or lens. A $200$ mm mirror is twice as wide as a $100$ mm one, so it gathers $2^2 = 4$ times as much light. That lets it show stars about $1.5$ magnitudes fainter, since each magnitude is a factor of about $2.5$ in brightness and $2.5^{1.5} \\approx 4$.",
        tags: ["astronomy"],
        image: {
          src: telescopeLightGraspImage,
          caption: "Two telescopes under the stars: the 200 mm one is twice as wide as the 100 mm one, so it gathers four times the light.",
          alt: "A narrow grey telescope and a wide tan telescope pointing straight up on tripods, each with a blue mirror at the bottom. Dashed gold lines of starlight fall into each, two into the narrow tube and four into the wide one, marked 100 and 200.",
        },
      },
    ],

    draw(g) {
      figure(g, false);
      figure(g, true);
    },

    readout() {
      const k = factor.value;
      const before = area(shape.value, 1);
      const after = area(shape.value, k);
      const formulas: Record<Shape, { lengths: string; before: string; after: string }> = {
        Triangle: {
          lengths: `kb = ${fmt(k * TRI.base, 2)},\\quad kh = ${fmt(k * TRI.height, 2)}`,
          before: `\\tfrac12 bh = \\tfrac12(${fmt(TRI.base)})(${fmt(TRI.height)}) = ${fmt(before, 2)}`,
          after: `\\tfrac12 (kb)(kh) = ${fmt(after, 2)}`,
        },
        Square: {
          lengths: `ka = ${fmt(k)} \\cdot ${fmt(SIDE)} = ${fmt(k * SIDE, 2)}`,
          before: `a^2 = ${fmt(SIDE)}^2 = ${fmt(before, 2)}`,
          after: `(ka)^2 = ${fmt(k * SIDE, 2)}^2 = ${fmt(after, 2)}`,
        },
        Circle: {
          lengths: `kr = ${fmt(k)} \\cdot ${fmt(RADIUS)} = ${fmt(k * RADIUS, 2)}`,
          before: `\\pi r^2 = \\pi \\cdot ${fmt(RADIUS)}^2 = ${fmt(before, 2)}`,
          after: `\\pi (kr)^2 = \\pi \\cdot ${fmt(k * RADIUS, 2)}^2 = ${fmt(after, 2)}`,
        },
      };
      const row = formulas[shape.value];
      return [
        { label: "Scale factor", tex: `k = ${fmt(k, 2)}` },
        { label: "Scaled lengths", tex: row.lengths },
        { label: "Original area", tex: row.before },
        { label: "Scaled area", tex: row.after },
      ];
    },

    key() {
      const k = factor.value;
      const ratio = area(shape.value, k) / area(shape.value, 1);
      return { label: "Scaled area over original", tex: `k^2 = ${term("ratio", fmt(ratio, 4))}`, tone: "good" };
    },
  };
});
