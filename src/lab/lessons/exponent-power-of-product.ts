// A power of a product is the product of the powers. The finished figure
// writes (ab)ⁿ as a row of n factors of ab, and under it sorts the same
// factors into a row of n a's and a row of n b's.

import { C } from "../draw.ts";
import { powerText, row, tile } from "../kit/powers.ts";
import { lesson, term } from "../scene.ts";
import cakeTinSizesImage from "../../images/cake-tin-sizes.svg";
import squareMetreCentimetresImage from "../../images/square-metre-centimetres.svg";

const A = C.cyan;
const B = C.pink;
const BOTH = C.gold;

export default lesson((s) => {
  const a = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 3, min: 2, max: 5, value: 2, step: 1 });
  const b = s.slider({ label: "b =", at: { x: -2.6, y: -4.3 }, width: 3, min: 2, max: 5, value: 3, step: 1 });
  const n = s.slider({ label: "n =", at: { x: 2.4, y: -4.3 }, width: 3, min: 1, max: 5, value: 3, step: 1 });

  return {
    idea: {
      title: "A power of a product",
      text: "$(ab)^n$ is $n$ gold factors of $ab$ multiplied together. Multiplication does not care about order, so the same factors sort into a cyan row of $n$ factors of $a$ and a pink row of $n$ factors of $b$, and $(ab)^n = a^n b^n$. Sums do not split this way: $(a + b)^2$ is not $a^2 + b^2$.",
    },

    draw(g) {
      const [aa, bb, nn] = [a.value, b.value, n.value];
      const name = (y: number, text: string, color: string): void =>
        g.label({ x: -nn / 2 - 0.4, y }, text, { color, size: 16, bold: true, align: "right", dy: -6 });
      row(nn, 0, 3).forEach((p) => tile(g, p, `${aa}·${bb}`, { color: BOTH, term: "whole" }));
      name(3, powerText(`(${aa}·${bb})`, nn), BOTH);
      g.arrow({ x: 0, y: 2.2 }, { x: 0, y: 1.3 }, { color: C.dim, width: 2 });
      row(nn, 0, 0.6).forEach((p) => tile(g, p, String(aa), { color: A }));
      name(0.6, powerText(aa, nn), A);
      row(nn, 0, -0.6).forEach((p) => tile(g, p, String(bb), { color: B }));
      name(-0.6, powerText(bb, nn), B);
    },

    readout() {
      const [aa, bb, nn] = [a.value, b.value, n.value];
      return [
        { label: "The a's", tex: `${aa}^{${nn}} = ${aa ** nn}` },
        { label: "The b's", tex: `${bb}^{${nn}} = ${bb ** nn}` },
        { label: "Sorted", tex: `(${aa} \\cdot ${bb})^{${nn}} = ${aa}^{${nn}} \\cdot ${bb}^{${nn}} = ${aa ** nn} \\cdot ${bb ** nn}` },
      ];
    },

    key() {
      const [aa, bb, nn] = [a.value, b.value, n.value];
      return { label: "The power of the product", tex: `${aa * bb}^{${nn}} = ${term("whole", String((aa * bb) ** nn))}`, tone: "good" };
    },

    likes: [
      {
        title: "Packing gift bags",
        text: "Each gift bag holds one apple and one orange. Three bags hold three apples and three oranges: unpacking the bags sorts the fruit into two piles without changing how many there are. A power of $ab$ unpacks the same way, into a power of $a$ and a power of $b$.",
      },
      {
        title: "Doubling a photo",
        text: "Print a photo twice as wide and twice as tall and it covers $(2 \\cdot 1)^2$ times the paper, which is $2^2 = 4$ times. The scale factor and the size are squared separately, so a bigger print always costs the square of its scale in paper.",
      },
    ],

    uses: [
      {
        title: "A bigger cake tin",
        text: "A square tin whose sides are twice as long has a base of $(2s)^2 = 2^2 s^2 = 4s^2$: four times the area, so four times the batter for a cake of the same depth. A tin three times as wide needs $3^2 = 9$ times as much. The same rule, $(ks)^3 = k^3 s^3$, says a box twice as wide, deep and tall holds 8 times as much.",
        tags: ["home"],
        image: {
          src: cakeTinSizesImage,
          caption: "A square tin with sides twice as long has (2s)² = 4s² of base, so it needs four times the batter for a cake of the same depth.",
          alt: "A small square cake tin beside one twice as wide, the larger divided by gold dashed lines into four squares the size of the smaller, with gold measuring lines under them marked s and 2s.",
        },
      },
      {
        title: "Converting square units",
        text: "A metre is $100$ centimetres, so a square metre is $(100 \\text{ cm})^2 = 100^2 \\text{ cm}^2 = 10\\,000$ square centimetres. The number and the unit are both squared. Builders pricing tiles or flooring by area make this conversion every day.",
        tags: ["building"],
        image: {
          src: squareMetreCentimetresImage,
          caption: "A square metre is 100 cm on each side, so it holds 100 × 100 = 10,000 square centimetres: the number and the unit are both squared.",
          alt: "A square tile labelled 100 cm on two sides, ruled into a 10 by 10 grid of gold lines, with one corner cell enlarged beside it and ruled into 10 by 10 tiny squares, labelled 10 cm.",
        },
      },
    ],
  };
});
