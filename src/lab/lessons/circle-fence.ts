// The best use of a fence. One length of fence P is bent into a circle and
// into a square side by side; the circle encloses 4/π ≈ 1.27 times as much,
// whatever the length, and no shape with that perimeter encloses more.

import { C, tint } from "../draw.ts";
import { add, fmt, TAU, vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import roundWaterTankImage from "../../images/round-water-tank.svg";

const ROUND = vec(-3.6, 0.7);
const SQUARE = vec(3.6, 0.7);
const CIRCLE_COLOR = C.gold;
const SQUARE_COLOR = C.blue;

export default lesson((s) => {
  const fence = s.slider({ label: "fence P =", at: vec(-7.4, -4.3), width: 5, min: 6, max: 12, value: 10, step: 0.1 });

  const areas = () => {
    const p = fence.value;
    return { p, circle: (p * p) / (2 * TAU), square: (p / 4) ** 2 };
  };

  return {
    idea: {
      title: "The best use of a fence",
      text: "The same length of fence $P$ encloses more ground bent into a circle than bent into a square. The circle's area is $\\frac{P^2}{4\\pi}$ and the square's is $\\left(\\frac{P}{4}\\right)^2 = \\frac{P^2}{16}$, so the circle holds $\\frac{4}{\\pi} \\approx 1.27$ times as much, at every length of fence. No shape at all with that perimeter encloses more than the circle.",
    },

    likes: [
      {
        title: "Pushing a loop of string into shapes",
        text: "Lay a loop of string on a table and push it into different shapes. A long thin shape holds almost nothing, a square holds more, and the rounder you make it the more table it covers. The circle is the best you can do with that length.",
      },
    ],

    uses: [
      {
        title: "Round water tanks",
        text: "For the same length of wall, a round tank holds $\\frac{4}{\\pi} \\approx 1.27$ times as much as a square one of the same height. Using less wall for the same water is one reason tanks, silos and paddling pools are so often round.",
        tags: ["building", "plumbing"],
        image: {
          src: roundWaterTankImage,
          caption: "Water tanks: for the same length of wall, a round tank holds about 1.27 times as much as a square one of the same height.",
          alt: "A square water tank beside a round one of the same height, with the water surface of each shaded and outlined in gold.",
        },
      },
    ],

    draw(g) {
      const { p, circle, square } = areas();
      const r = p / TAU;
      const h = p / 8; // half the square's side
      const corners = [vec(-h, -h), vec(h, -h), vec(h, h), vec(-h, h)].map((c) => add(SQUARE, c));

      g.circle(ROUND, r, { color: CIRCLE_COLOR, width: 4, fill: tint(CIRCLE_COLOR, 0.2), term: "circle", feature: "area" });
      g.polygon(corners, { color: SQUARE_COLOR, width: 4, fill: tint(SQUARE_COLOR, 0.2), term: "square", feature: "area" });
      g.label(ROUND, `area ${fmt(circle, 2)}`);
      g.label(SQUARE, `area ${fmt(square, 2)}`);
      g.label(vec(ROUND.x, ROUND.y - r), `fence ${fmt(p, 2)}`, { color: CIRCLE_COLOR, dy: -18 });
      g.label(vec(SQUARE.x, SQUARE.y - h), `fence ${fmt(p, 2)}`, { color: SQUARE_COLOR, dy: -18 });
    },

    readout() {
      const { p, circle, square } = areas();
      return [
        { label: "As a square", tex: `\\left(\\tfrac{P}{4}\\right)^2 = (${fmt(p / 4, 2)})^2 = ${term("square", fmt(square, 2))}` },
        { label: "As a circle", tex: `\\frac{P^2}{4\\pi} = \\frac{(${fmt(p, 2)})^2}{4\\pi} = ${term("circle", fmt(circle, 2))}` },
      ];
    },

    key() {
      const { circle, square } = areas();
      return {
        label: "Circle ÷ square",
        tex: `\\frac{${term("circle", fmt(circle, 2))}}{${term("square", fmt(square, 2))}} = ${fmt(circle / square, 3)} = \\frac{4}{\\pi}`,
        tone: "good",
      };
    },
  };
});
