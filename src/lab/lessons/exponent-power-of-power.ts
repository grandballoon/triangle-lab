// Raising a power to a power stacks its row of factors into a grid, so the
// exponents multiply. The finished figure is the grid, one coloured row for
// each copy of the power, with its count bracketed underneath.

import { C } from "../draw.ts";
import { bracket, powerText, row, tile } from "../kit/powers.ts";
import { lesson, term } from "../scene.ts";
import screenColoursImage from "../../images/screen-colours.svg";
import encryptionKeyBytesImage from "../../images/encryption-key-bytes.svg";

const ROW_COLORS = [C.cyan, C.green, C.blue, C.violet];
const rowY = (i: number): number => 3 - i * 1.15;

export default lesson((s) => {
  const m = s.slider({ label: "m =", at: { x: -6.6, y: -4.3 }, width: 3.4, min: 1, max: 5, value: 3, step: 1 });
  const n = s.slider({ label: "n =", at: { x: -0.8, y: -4.3 }, width: 3.4, min: 1, max: 4, value: 2, step: 1 });

  return {
    idea: {
      title: "A power of a power multiplies the exponents",
      text: "$(a^m)^n$ is $n$ copies of $a^m$ multiplied together, and each copy is a row of $m$ factors of $a$. Laid one under another, the rows make a grid of $n$ rows and $m$ columns, which holds $m \\times n$ factors, so $(a^m)^n = a^{mn}$. The brackets matter: $2^{3^2}$, with no brackets, means $2^9$, not $(2^3)^2 = 2^6$.",
    },

    draw(g) {
      const [mm, nn] = [m.value, n.value];
      for (let i = 0; i < nn; i++) {
        const color = ROW_COLORS[i];
        const cells = row(mm, 0.6, rowY(i));
        cells.forEach((p) => tile(g, p, "a", { color }));
        g.label({ x: cells[0].x - 1.1, y: rowY(i) }, powerText("a", mm), { color, size: 16, bold: true, align: "right", dy: -6 });
      }
      const cells = row(mm, 0.6, 0);
      const bottom = rowY(nn - 1) - 0.6;
      bracket(g, { x: cells[0].x - 0.45, y: bottom }, { x: cells[mm - 1].x + 0.45, y: bottom }, `${mm} × ${nn} = ${mm * nn} factors`, { term: "count" });
    },

    readout() {
      const [mm, nn] = [m.value, n.value];
      return [
        { label: "Rows of the grid", tex: `(a^{${mm}})^{${nn}} = ${Array.from({ length: nn }, () => `a^{${mm}}`).join(" \\cdot ")}` },
        { label: "With a = 2", tex: `(2^{${mm}})^{${nn}} = ${2 ** mm}^{${nn}} = ${2 ** (mm * nn)}` },
      ];
    },

    key() {
      const [mm, nn] = [m.value, n.value];
      return { label: "Factors in the grid", tex: `(a^{${mm}})^{${nn}} = a^{${term("count", String(mm * nn))}}`, tone: "good" };
    },

    likes: [
      {
        title: "Egg boxes in a crate",
        text: "A box holds a row of eggs, and a crate holds a row of boxes. Count the eggs in a crate by multiplying the two counts, not by adding them. Exponents in brackets work the same way: $(a^m)^n$ is $n$ boxes of $m$ factors each.",
      },
      {
        title: "A thousand thousands",
        text: "A thousand is $10^3$, and a million is a thousand thousands: $(10^3)^2 = 10^6$, six zeros, not five. A billion is a thousand millions, $10^9 = (10^3)^3$.",
      },
    ],

    uses: [
      {
        title: "Colours on a screen",
        text: "Each pixel on a screen mixes red, green and blue light, and each of the three is stored in 8 bits, $2^8 = 256$ levels. The number of colours is $256 \\cdot 256 \\cdot 256 = (2^8)^3 = 2^{24}$, about 16.7 million. Graphics files call this 24-bit colour, because the bits multiply out: $8 \\times 3 = 24$.",
        tags: ["computing", "game-design"],
        image: {
          src: screenColoursImage,
          caption: "A screen pixel mixes red, green and blue, each at 2⁸ = 256 levels, for (2⁸)³ = 2²⁴, about 16.7 million colours.",
          alt: "A monitor with one pixel enlarged into red, green and blue bars, each ruled with gold steps, and the label (2⁸)³ = 2²⁴.",
        },
      },
      {
        title: "How many keys a lock can have",
        text: "An encryption key is a string of bytes, and each byte takes one of $2^8 = 256$ values. A key of 16 bytes can be any of $256^{16} = (2^8)^{16} = 2^{128}$ keys. Security engineers quote key sizes in bits because the exponents multiply out: $8 \\times 16 = 128$ bits.",
        tags: ["computing"],
        image: {
          src: encryptionKeyBytesImage,
          caption: "A key of 16 bytes, each byte 8 bits with 2⁸ values, can be any of (2⁸)¹⁶ = 2¹²⁸ keys.",
          alt: "A key whose blade is cut into 16 gold blocks, one block opened out into 8 bits, and the label (2⁸)¹⁶ = 2¹²⁸.",
        },
      },
    ],
  };
});
