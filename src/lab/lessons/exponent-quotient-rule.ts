// Dividing powers subtracts the exponents. The finished figure writes a^m as
// a row of factors over a^n as another, and strikes out each factor below
// with one above: the factors left over count m − n.

import { C } from "../draw.ts";
import { powerText, tile } from "../kit/powers.ts";
import { lesson, term } from "../scene.ts";
import sunEarthPowersImage from "../../images/sun-earth-powers.svg";
import fileDiskBlocksImage from "../../images/file-disk-blocks.svg";

const TOP = C.cyan;
const BOTTOM = C.pink;

export default lesson((s) => {
  const base = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 3, min: 2, max: 5, value: 2, step: 1 });
  const m = s.slider({ label: "m =", at: { x: -2.6, y: -4.3 }, width: 3, min: 1, max: 6, value: 5, step: 1 });
  const n = s.slider({ label: "n =", at: { x: 2.4, y: -4.3 }, width: 3, min: 1, max: 4, value: 2, step: 1 });

  return {
    idea: {
      title: "Dividing powers subtracts the exponents",
      text: "In $\\frac{a^m}{a^n}$ each factor of $a$ underneath cancels one on top, and the struck-out pairs are each worth $\\frac{a}{a} = 1$. When $m > n$, the $m - n$ factors left on top are the quotient, so $\\frac{a^m}{a^n} = a^{m-n}$. With $m = n$ everything cancels and the quotient is 1.",
    },

    draw(g) {
      const a = base.value;
      const [mm, nn] = [m.value, n.value];
      const cancel = Math.min(mm, nn);
      const width = Math.max(mm, nn);
      const left = -(width - 1) / 2 + 0.6;
      // The fraction: one row over the other, matched factors struck out.
      for (let i = 0; i < mm; i++) tile(g, { x: left + i, y: 2.4 }, String(a), { color: TOP, struck: i < cancel, term: i < cancel ? undefined : "left" });
      g.segment({ x: left - 0.6, y: 1.6 }, { x: left + width - 0.4, y: 1.6 }, { color: C.ink, width: 3 });
      for (let i = 0; i < nn; i++) tile(g, { x: left + i, y: 0.8 }, String(a), { color: BOTTOM, struck: i < cancel, term: i < cancel ? undefined : "left" });
      g.label({ x: left - 1, y: 2.4 }, powerText(a, mm), { color: TOP, size: 17, bold: true, align: "right" });
      g.label({ x: left - 1, y: 0.8 }, powerText(a, nn), { color: BOTTOM, size: 17, bold: true, align: "right" });
      const leftOver = mm - nn;
      g.label(
        { x: 0, y: -0.8 },
        leftOver === 0 ? "everything cancels: 0 left" : leftOver > 0 ? `${leftOver} left on top` : `${-leftOver} left underneath`,
        { color: C.gold, size: 16, bold: true, term: "left" },
      );
    },

    readout() {
      const a = base.value;
      const [mm, nn] = [m.value, n.value];
      return [
        { label: "On top", tex: `${a}^{${mm}} = ${a ** mm}` },
        { label: "Underneath", tex: `${a}^{${nn}} = ${a ** nn}` },
        { label: "Quotient", tex: `\\frac{${a ** mm}}{${a ** nn}} = ${a}^{${mm} - ${nn}}` },
      ];
    },

    key() {
      const a = base.value;
      const [mm, nn] = [m.value, n.value];
      return { label: "Factors left", tex: `\\frac{${a}^{${mm}}}{${a}^{${nn}}} = ${a}^{${term("left", String(mm - nn))}}`, tone: "good" };
    },

    likes: [
      {
        title: "Unfolding paper",
        text: "Fold a sheet five times and it is $2^5 = 32$ layers thick. Unfold two of the folds and it is $2^3 = 8$ layers: $\\frac{2^5}{2^2} = 2^{5-2}$. Undoing folds takes them away from the count, just as dividing takes factors away.",
      },
      {
        title: "Crossing off zeros",
        text: "To share a million, $10^6$, among a thousand people, $10^3$, cross three zeros off the million: each gets $1000 = 10^3$. Dividing powers of ten is subtracting their zeros, and that is the quotient rule.",
      },
    ],

    uses: [
      {
        title: "Comparing sizes in science",
        text: "The Sun is about $10^9$ metres across and the Earth about $10^7$. Dividing, the Sun is $\\frac{10^9}{10^7} = 10^{2}$, about a hundred, times as wide. Scientists compare sizes written in powers of ten by subtracting the exponents.",
        tags: ["astronomy"],
        image: {
          src: sunEarthPowersImage,
          caption: "The Sun is about 10 to the 9 metres across and the Earth about 10 to the 7, so subtracting the exponents gives a ratio of 10 squared, about a hundred.",
          alt: "A large orange Sun and a small Earth, each with a gold dashed diameter, labelled 10⁹ m and 10⁷ m, and the line 10⁹ ÷ 10⁷ = 10².",
        },
      },
      {
        title: "Splitting a file into blocks",
        text: "A disk stores data in blocks of $2^{12} = 4096$ bytes. A file of $2^{20}$ bytes, one mebibyte, fills $\\frac{2^{20}}{2^{12}} = 2^{8} = 256$ blocks. Storage software works this out by subtracting exponents, never by long division.",
        tags: ["computing"],
        image: {
          src: fileDiskBlocksImage,
          caption: "A file of 2 to the 20 bytes split into blocks of 2 to the 12 fills 2 to the 8, or 256, blocks.",
          alt: "A document labelled 2²⁰ bytes with a gold arrow to a 16 by 16 grid of disk blocks outlined in gold and labelled 256 blocks, its first block solid gold.",
        },
      },
    ],
  };
});
