// Sums and products. Knowing only s = x + y and p = xy is enough for any
// symmetric expression in x and y, without finding x and y. The finished
// figure is a square of side s holding x², y² and two rectangles p, so
// x² + y² = s² − 2p.

import { C, tint } from "../draw.ts";
import { fmt, type Vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import frameDiagonalCheckImage from "../../images/frame-diagonal-check.svg";
import twoSquareRoomsFloorImage from "../../images/two-square-rooms-floor.svg";

const X2 = C.cyan;
const Y2 = C.pink;
const P = C.violet;
const GOLD = C.gold;

export default lesson((sc) => {
  const s = sc.slider({ label: "x + y =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: -4, max: 8, value: 7, step: 0.5, format: (v) => fmt(v) });
  const p = sc.slider({ label: "xy =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: -4, max: 16, value: 12, step: 0.5, format: (v) => fmt(v) });

  return {
    idea: {
      title: "The sum of squares from a sum and a product",
      text: "Knowing only $x + y = s$ and $xy = p$ is enough to find $x^2 + y^2$ without finding $x$ and $y$. A square of side $s$ splits into the cyan $x^2$, the pink $y^2$ and two violet $x \\times y$ rectangles, so $s^2 = x^2 + y^2 + 2p$, and $x^2 + y^2 = s^2 - 2p$. With $s = 7$ and $p = 12$, $x^2 + y^2 = 49 - 24 = 25$; the identity holds even when $x$ and $y$ are not positive or not real and there is no square to draw.",
    },

    draw(g) {
      const [S, Q] = [s.value, p.value];
      const disc = S * S - 4 * Q;
      const real = disc >= 0;
      const r = real ? Math.sqrt(disc) : 0;
      const [x, y] = [(S + r) / 2, (S - r) / 2];

      const note = (row: number, text: string, color: string, term?: string): void => {
        g.label({ x: 1.4, y: 2.8 - row * 0.9 }, text, { color, size: 18, bold: true, align: "left", term });
      };

      const drawable = real && y > 0;
      if (drawable) {
        const u = 6.4 / S;
        const O: Vec = { x: -6.8, y: -2.8 };
        const at = (a: number, b: number): Vec => ({ x: O.x + a * u, y: O.y + b * u });
        const piece = (a0: number, b0: number, a1: number, b1: number, color: string, name: string, term?: string): void => {
          g.polygon([at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)], { color, fill: tint(color, 0.25), width: 2, term, feature: term ? "area" : undefined });
          if ((a1 - a0) * u > 0.8 && (b1 - b0) * u > 0.5) g.label(at((a0 + a1) / 2, (b0 + b1) / 2), name, { color, size: 16, bold: true });
        };
        piece(0, 0, x, x, X2, "x²", "squares");
        piece(x, x, S, S, Y2, "y²", "squares");
        piece(x, 0, S, x, P, "xy");
        piece(0, x, x, S, P, "xy");
        g.label(at(S / 2, 0), `s = ${fmt(S)}`, { color: C.dim, size: 14, bold: true, dy: -18 });
      } else {
        g.label({ x: -3.6, y: 0.4 }, real ? "x or y is not positive:" : "x and y are not real:", { color: C.red, size: 16, bold: true });
        g.label({ x: -3.6, y: -0.4 }, "no picture, but the algebra still holds", { color: C.red, size: 14, bold: true });
      }
      note(0, `s² = ${fmt(S * S)}`, C.ink);
      note(1, `2p = ${fmt(2 * Q)}`, P);
      note(2, `x² + y² = ${fmt(S * S - 2 * Q)}`, GOLD, drawable ? undefined : "squares");
    },

    readout() {
      const [S, Q] = [s.value, p.value];
      return [
        { label: "Square of the sum", tex: `s^2 = ${fmt(S)}^2 = ${fmt(S * S)}` },
        { label: "Two rectangles", tex: `2p = 2 \\cdot ${fmt(Q)} = ${fmt(2 * Q)}` },
      ];
    },

    key() {
      const [S, Q] = [s.value, p.value];
      return { label: "Sum of squares", tex: `x^2 + y^2 = ${fmt(S)}^2 - 2 \\cdot ${fmt(Q)} = ${term("squares", fmt(S * S - 2 * Q))}`, tone: "good" };
    },

    likes: [
      {
        title: "Two dice, sum and product",
        text: "Told only that two dice sum to 7 and multiply to 12, you know they show 3 and 4, but you can say their squares add to 25 before working that out. Sum and product pin the pair down, apart from which is which.",
      },
      {
        title: "A rectangle's measurements",
        text: "Half a rectangle's perimeter is the sum of its sides, and its area is their product. Every other measurement that treats length and width alike, such as the diagonal, follows from those two.",
      },
    ],

    uses: [
      {
        title: "Checking a frame by its diagonal",
        text: "A builder wants a rectangular frame with sides adding to 7 m and an area of 12 m². Its diagonal must be $\\sqrt{x^2 + y^2} = \\sqrt{7^2 - 2 \\cdot 12} = 5$ m, so a tape across the corners checks the frame is square and the right size, without working out that the sides are 3 m and 4 m.",
        tags: ["carpentry", "building"],
        image: {
          src: frameDiagonalCheckImage,
          caption: "Sides adding to 7 m with area 12 m² have a diagonal of √(7² − 2 × 12) = √25 = 5 m, without finding the sides first.",
          alt: "A wooden frame 4 m by 3 m with a gold tape across the corners reading 5 m, beside the lines x + y = 7, xy = 12, x² + y² = 49 − 24 = 25 and diagonal 5 m.",
        },
      },
      {
        title: "Flooring two square rooms",
        text: "Two square rooms have side walls adding to 9 m, and a rectangle with one wall of each, $x \\times y$, would be 20 m². Their floors together come to $x^2 + y^2 = 9^2 - 2 \\cdot 20 = 41$ m², which is all a flooring order needs; the rooms are 4 m and 5 m across, but nobody has to find that.",
        tags: ["home", "building"],
        image: {
          src: twoSquareRoomsFloorImage,
          caption: "Two square rooms with sides adding to 9 m and xy = 20 have floors totalling x² + y² = 81 − 40 = 41 m², without finding the sides.",
          alt: "Two wooden-floored square rooms side by side, sides x and y, outlined in gold, beside the lines x + y = 9, xy = 20, x² + y² = 81 − 40 = 41 m².",
        },
      },
    ],
  };
});
