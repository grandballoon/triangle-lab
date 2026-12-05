// Euclid's algorithm. Cut the largest squares you can from an a × b
// rectangle, then from what is left, and so on: the last, smallest squares
// fit exactly, and their side is gcd(a, b), since any length that measures
// both sides measures every cut. The finished figure is the rectangle with
// every round of squares cut, the last in gold.

import { C, tint } from "../draw.ts";
import { euclid, gcd } from "../kit/integers.ts";
import { box } from "../kit/proportions.ts";
import { lesson, term } from "../scene.ts";
import squareTilesGcdImage from "../../images/square-tiles-gcd.svg";
import calculatorLowestTermsImage from "../../images/calculator-lowest-terms.svg";

const LAST = C.gold;
const TOP = 24;
/** The colours the rounds of squares take in turn. */
const ROUNDS = [C.blue, C.violet, C.green, C.orange, C.cyan, C.pink];

export default lesson((s) => {
  const a = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 1, max: TOP, value: 12, step: 1 });
  const b = s.slider({ label: "b =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 1, max: TOP, value: 18, step: 1 });

  return {
    idea: {
      title: "Euclid's algorithm",
      text: "Cut the largest squares you can from an $a \\times b$ rectangle, then from what is left, and so on, one colour for each round. The last, smallest squares, in gold, fit exactly, and their side is $\\gcd(a, b)$: any length that measures both sides of the rectangle measures every cut, and the gold side measures everything back up to $a$ and $b$. In numbers, $18 = 1 \\cdot 12 + 6$ and $12 = 2 \\cdot 6 + 0$, so $\\gcd(12, 18) = 6$; each round swaps a pair for a smaller pair with the same gcd.",
    },

    draw(g) {
      const [x, y] = [a.value, b.value];
      const [W, H] = [Math.max(x, y), Math.min(x, y)];
      const sc = Math.min(13 / W, 6.0 / H);
      const origin = { x: -6.5, y: -2.5 };
      const put = (u: number, v: number) => ({ x: origin.x + u * sc, y: origin.y + v * sc });
      let [u, v, w, h] = [0, 0, W, H];
      let round = 0;
      const last = gcd(x, y);
      while (w > 0 && h > 0) {
        const side = Math.min(w, h);
        const k = Math.floor(Math.max(w, h) / side);
        const final = side === last;
        const color = final ? LAST : ROUNDS[round % ROUNDS.length];
        for (let i = 0; i < k; i++) {
          const lo = w >= h ? put(u + i * side, v) : put(u, v + i * side);
          box(g, lo, { x: lo.x + side * sc, y: lo.y + side * sc }, { color, fill: tint(color, 0.22), width: 2, term: final ? "gcd" : undefined });
          if (side * sc > 0.9) g.label({ x: lo.x + (side * sc) / 2, y: lo.y + (side * sc) / 2 }, String(side), { color, size: 13, bold: true });
        }
        if (w >= h) {
          u += k * side;
          w -= k * side;
        } else {
          v += k * side;
          h -= k * side;
        }
        round++;
      }
      box(g, put(0, 0), put(W, H), { color: C.ink, width: 2.5 });
      g.label(put(W / 2, 0), String(W), { color: C.dim, size: 13, dy: -18 });
      g.label(put(0, H / 2), String(H), { color: C.dim, size: 13, dx: -10, align: "right" });
    },

    readout() {
      const lines = euclid(a.value, b.value).map(([m, n, q, r]) => `${m} = ${q} \\cdot ${n} + ${r}`);
      return [{ label: "Rounds", tex: lines.slice(0, 4).join(",\\quad ") + (lines.length > 4 ? ",\\ \\ldots" : "") }];
    },

    key() {
      const [x, y] = [a.value, b.value];
      return { label: "Last square", tex: `\\gcd(${x}, ${y}) = ${term("gcd", `${gcd(x, y)}`)}` };
    },

    likes: [
      {
        title: "Measuring with a stick",
        text: "To find a stick that measures two lengths exactly, lay the shorter along the longer as often as it fits, then use the piece left over to measure the shorter one, and keep going. The piece that finally fits with nothing over measures both.",
      },
      {
        title: "Folding a strip of paper",
        text: "Fold the short end of a long strip over and over until less than a square is left, then fold that remainder the other way. The folds get smaller each round, and the last square that fits exactly is the largest that tiles the whole strip.",
      },
    ],

    uses: [
      {
        title: "Square tiles for a floor",
        text: "To cover a 120 cm by 84 cm floor with equal square tiles and no cutting, the side must divide both lengths. The largest that does is $\\gcd(120, 84) = 12$ cm, found in three rounds, $120 = 1 \\cdot 84 + 36$, $84 = 2 \\cdot 36 + 12$ and $36 = 3 \\cdot 12$, making a grid of $10 \\times 7 = 70$ tiles.",
        tags: ["building", "home"],
        image: {
          src: squareTilesGcdImage,
          caption: "The largest square tile that exactly covers a 120 cm by 84 cm floor is 12 cm, the greatest common divisor: 10 tiles by 7.",
          alt: "A floor 120 cm by 84 cm covered by a 10 by 7 grid of square tiles, one corner tile gold and marked 12 cm, with the lines gcd(120, 84) = 12 cm and 10 × 7 tiles.",
        },
      },
      {
        title: "Fractions in a calculator",
        text: "A calculator that shows $\\frac{1071}{462}$ in lowest terms runs Euclid's algorithm on the top and bottom, $1071 = 2 \\cdot 462 + 147$, $462 = 3 \\cdot 147 + 21$, $147 = 7 \\cdot 21$, and divides both by 21 to get $\\frac{51}{22}$. It takes a few rounds even for huge numbers, far faster than factoring them.",
        tags: ["computing"],
        image: {
          src: calculatorLowestTermsImage,
          caption: "The calculator divides 1071 and 462 by their greatest common divisor, 21, to show the fraction in lowest terms as 51/22.",
          alt: "A calculator whose screen shows 1071/462 above 51/22, with a gold arrow from one to the other labelled ÷21.",
        },
      },
    ],
  };
});
