// Why a disc has area πr². The disc is cut into n equal wedges, and beside it
// the same wedges lie dealt out in a row, alternately point down and point
// up. The row has half the rim along each long edge (πr) and a radius for its
// slanted side, and straightens toward a πr-by-r rectangle as n grows.

import { C, tint } from "../draw.ts";
import { add, fmt, vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import copperPipeBoresImage from "../../images/copper-pipe-bores.svg";
import lawnSprinklerImage from "../../images/lawn-sprinkler.svg";
import pizzaSizesCompareImage from "../../images/pizza-sizes-compare.svg";

const DISC = vec(-5.2, 0.9);
const ROW_LEFT = -2.6; // left edge of the dealt-out row
const UP = Math.PI / 2;
const EVEN = C.gold;
const ODD = C.blue;

export default lesson((s) => {
  const wedges = s.slider({ label: "wedges:", at: vec(-7.4, -4.3), width: 4.4, min: 4, max: 40, value: 12, step: 2 });
  const radius = s.slider({ label: "r =", at: vec(-1.6, -4.3), width: 3.4, min: 1.2, max: 2.2, value: 1.9, step: 0.1 });

  return {
    idea: {
      title: "The area of a circle",
      text: "A disc cut into equal wedges covers exactly the same area once its wedges are dealt out in a row, alternately point down and point up. Half the rim runs along the top of the row and half along the bottom, each $\\pi r$ long, and its slanted end is a radius $r$. The more wedges, the straighter the row, closing in on a $\\pi r$ by $r$ rectangle, so the disc's area is $A = \\pi r \\cdot r = \\pi r^2$.",
    },

    likes: [
      {
        title: "Dealing out pizza slices",
        text: "Cut a pizza into many thin slices and lay them in a row, alternately point up and point down. The crust runs along the top and the bottom, half of it each, so the row is about $\\pi r$ long, and it is one slice, $r$, tall. Nothing was eaten or added, so the pizza's area is about $\\pi r \\cdot r$, and thinner slices make it exact.",
      },
    ],

    uses: [
      {
        title: "Comparing pizza sizes",
        text: "A $30$ cm pizza has area $\\pi \\cdot 15^2 \\approx 707$ square centimetres, while a $20$ cm one has $\\pi \\cdot 10^2 \\approx 314$. One large pizza is more than two small ones, because the area grows with the square of the radius.",
        tags: ["home", "money"],
        image: {
          src: pizzaSizesCompareImage,
          caption: "Comparing pizzas: one 30 cm pizza has more area than two 20 cm ones, because area grows with the square of the radius.",
          alt: "One large pizza marked 30 beside two smaller pizzas each marked 20, every one shaded gold over its whole area.",
        },
      },
      {
        title: "Watering a lawn",
        text: "A sprinkler that throws water $4$ metres wets a circle of $\\pi \\cdot 4^2 \\approx 50$ square metres. One that throws $8$ metres waters four times as much lawn, not twice.",
        tags: ["gardening"],
        image: {
          src: lawnSprinklerImage,
          caption: "A lawn sprinkler: water thrown 4 metres wets a circle of about 50 square metres, and double the reach waters four times the lawn.",
          alt: "A sprinkler in the middle of a lawn throws arcs of water drops. The wetted patch is outlined in gold, with a gold radius marked 4.",
        },
      },
      {
        title: "Copper pipe sizes",
        text: "A pipe twice as wide has four times the area for water to flow through. Copper water pipe in the UK is named by its outside diameter: a $15$ mm pipe has a bore about $13.6$ mm across and a $22$ mm pipe one about $20.2$ mm. The bigger pipe is less than half as wide again, but its bore has $\\left(\\frac{20.2}{13.6}\\right)^2 \\approx 2.2$ times the area. That is why plumbers run $22$ mm pipe for the main runs and branch off in $15$ mm to each tap or radiator.",
        tags: ["plumbing", "home"],
        image: {
          src: copperPipeBoresImage,
          caption: "15 mm and 22 mm copper pipe: the area of a bore grows with the square of its width, so the 22 mm pipe has about 2.2 times the room for water.",
          alt: "The cut ends of two copper pipes, a smaller one marked 15 and a larger one marked 22, with blue water filling each bore and dashed gold lines across the bores marked 13.6 and 20.2.",
        },
      },
    ],

    draw(g) {
      const n = wedges.value;
      const r = radius.value;
      const half = Math.PI / n; // half the angle of one wedge
      const stride = r * Math.sin(half); // between neighbouring points in the row
      const rise = r * Math.cos(half);
      const floor = DISC.y - r / 2;
      const rowStart = vec(ROW_LEFT + stride, floor);

      g.circle(DISC, r, { color: C.dim, width: 2, term: "disc", feature: "area" });
      for (let i = 0; i < n; i++) {
        const even = i % 2 === 0;
        const color = even ? EVEN : ODD;
        const wedge = { fill: tint(color, 0.45), stroke: color, width: 1.5 };
        // The wedge in the disc, and the same wedge dealt into the row.
        const inDisc = (i + 0.5) * 2 * half;
        g.sector(DISC, r, inDisc - half, inDisc + half, wedge);
        const apex = vec(rowStart.x + i * stride, floor + (even ? 0 : rise));
        const axis = even ? UP : -UP;
        g.sector(apex, r, axis - half, axis + half, wedge);
      }

      const side = add(rowStart, vec(-stride, rise)); // top of the row's left edge
      g.segment(rowStart, side, { color: C.pink, width: 4 });
      g.along(rowStart, side, "r", { color: C.pink, offset: -16 });
      g.label(vec(rowStart.x + (n * stride) / 2, floor + r), "top edge: half the rim, πr", { color: EVEN, dy: 20 });
      g.label(vec(rowStart.x + (n * stride) / 2, floor + rise - r), "bottom edge: the other half, πr", { color: ODD, dy: -20 });
    },

    readout() {
      const n = wedges.value;
      const r = radius.value;
      const base = n * r * Math.sin(Math.PI / n);
      const height = r * Math.cos(Math.PI / n);
      return [
        { label: "Wedges", tex: `n = ${n}` },
        { label: "Half the rim", tex: `\\tfrac12 C = \\pi r = ${fmt(Math.PI * r, 2)}` },
        { label: "Row measured straight across", tex: `${fmt(base, 2)} \\text{ wide},\\ ${fmt(height, 2)} \\text{ tall}` },
        { label: "Straight width × height", tex: `(${fmt(base, 2)})(${fmt(height, 2)}) = ${fmt(base * height, 2)}` },
      ];
    },

    key() {
      const r = radius.value;
      return { label: "Area of the disc", tex: `\\pi r \\cdot r = \\pi(${fmt(r, 2)})^2 = ${term("disc", fmt(Math.PI * r * r, 2))}` };
    },
  };
});
