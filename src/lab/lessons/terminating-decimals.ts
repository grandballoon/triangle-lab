// Which decimals stop. A stopping decimal is a fraction over a power of 10,
// and 10ⁿ = 2ⁿ5ⁿ, so p/q in lowest terms stops exactly when q has no prime
// factors but 2 and 5. The finished figure is a grid of the unit fractions
// 1/2 to 1/30, green where the decimal stops and violet where it repeats,
// with the denominator of p/q in lowest terms outlined in gold.

import { C, tint } from "../draw.ts";
import { expand, written } from "../kit/decimals.ts";
import { factorize, gcd } from "../kit/integers.ts";
import { sup } from "../kit/powers.ts";
import { lesson, term } from "../scene.ts";
import inchRulerSixteenthsImage from "../../images/inch-ruler-sixteenths.svg";
import packPriceSplitImage from "../../images/pack-price-split.svg";

const STOP = C.green;
const REP = C.violet;
const LIMIT = 30;

/** Whether n has no prime factors but 2 and 5. */
const onlyTwosAndFives = (n: number): boolean => factorize(n).every(([pr]) => pr === 2 || pr === 5);

export default lesson((s) => {
  const p = s.slider({ label: "p =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 1, max: 40, value: 3, step: 1 });
  const q = s.slider({ label: "q =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 2, max: LIMIT, value: 8, step: 1 });

  /** p/q in lowest terms, and the prime factors of its denominator. */
  const lowest = () => {
    const [P, Q] = [p.value, q.value];
    const d = gcd(P, Q);
    const low = Q / d;
    return { P, Q, top: P / d, low, factors: factorize(low), stops: onlyTwosAndFives(low) };
  };

  return {
    idea: {
      title: "Decimals that stop",
      text: "A decimal that stops is a fraction over a power of 10, and $10^n = 2^n \\cdot 5^n$. So $\\frac{p}{q}$ in lowest terms has a stopping decimal exactly when $q$ has no prime factors but 2 and 5: $\\frac{3}{8} = \\frac{375}{1000} = 0.375$, while $\\frac{1}{3}$, $\\frac{1}{6}$ and $\\frac{1}{7}$ repeat for ever. In the grid of unit fractions the green denominators stop and the violet ones repeat.",
    },

    draw(g) {
      const { P, Q, top, low, factors, stops } = lowest();

      // The unit fractions 1/2 to 1/30, coloured by kind.
      const cols = 6;
      const size = 1.0;
      for (let n = 2; n <= LIMIT; n++) {
        const i = n - 2;
        const c = { x: -7.2 + (i % cols) * (size + 0.15), y: 3.9 - Math.floor(i / cols) * (size + 0.15) };
        const color = onlyTwosAndFives(n) ? STOP : REP;
        const here = n === low;
        g.polygon(
          [
            { x: c.x, y: c.y },
            { x: c.x + size, y: c.y },
            { x: c.x + size, y: c.y - size },
            { x: c.x, y: c.y - size },
          ],
          { color: here ? C.gold : color, fill: tint(color, here ? 0.5 : 0.2), width: here ? 3 : 1.5, term: here ? "denominator" : undefined },
        );
        g.label({ x: c.x + size / 2, y: c.y - 0.38 }, `1/${n}`, { color: C.ink, size: 13, bold: true });
        const ex = expand(1, n);
        g.label({ x: c.x + size / 2, y: c.y - 0.75 }, ex.start < 0 ? `${ex.digits.length} dp` : `↻ ${ex.digits.length - ex.start}`, { color, size: 11, bold: true });
      }

      const color = stops ? STOP : REP;
      const head = (row: number, text: string, c: string, size2 = 18): void => {
        g.label({ x: 0.6, y: 3.9 - row * 0.9 }, text, { color: c, size: size2, bold: true, align: "left" });
      };
      const prime = factors.length === 1 && factors[0][1] === 1;
      const product = factors.map(([pr, k]) => `${pr}${k > 1 ? sup(k) : ""}`).join(" × ") || "1";
      head(0, top !== P ? `${P}/${Q} = ${top}/${low}` : `${P}/${Q}, in lowest terms`, C.ink);
      head(1, prime ? `${low} is prime` : `${low} = ${product}`, color);
      head(2, stops ? "only 2s and 5s: it stops" : "another prime: it repeats", color);
      head(3, `= ${written(expand(P, Q))}`, C.gold);
      g.label({ x: 0.6, y: 0.0 }, "green stops, violet repeats", { color: C.dim, size: 12, align: "left" });
      g.label({ x: 0.6, y: -0.45 }, "dp: decimal places; ↻: repeat length", { color: C.dim, size: 12, align: "left" });
    },

    readout() {
      const { P, Q, top, low, factors, stops } = lowest();
      const e = expand(P, Q);
      const decimal =
        e.digits.length === 0
          ? `${e.whole}`
          : e.start < 0
            ? `${e.whole}.${e.digits.join("")}`
            : `${e.whole}.${e.digits.slice(0, e.start).join("")}\\overline{${e.digits.slice(e.start).join("")}}`;
      const product = factors.map(([pr, k]) => (k > 1 ? `${pr}^{${k}}` : `${pr}`)).join(" \\cdot ") || "1";
      return [
        { label: "Lowest terms", tex: `\\frac{${P}}{${Q}} = \\frac{${top}}{${term("denominator", String(low))}}` },
        { label: "Denominator", tex: `${low} = ${product}`, tone: stops ? "good" : "warn" },
        { label: stops ? "Stops" : "Repeats", tex: `\\frac{${P}}{${Q}} = ${decimal}`, tone: "dim" },
      ];
    },

    likes: [
      {
        title: "Paying in coins",
        text: "Any amount of money in whole cents is a fraction over 100, so its decimal stops after two places. A third of a dollar is not a whole number of cents, and its decimal, 0.333…, never stops.",
      },
      {
        title: "A ruler in tenths",
        text: "A ruler marked in tenths, hundredths and thousandths can show a half, a quarter, an eighth or a fifth exactly, since 10 splits into 2s and 5s. However many marks it has, it can never show a third, a sixth or a seventh exactly.",
      },
    ],

    uses: [
      {
        title: "Inches to decimals",
        text: "Machinists convert fractional inches to decimals for their measuring tools. Every fraction on an inch ruler has a denominator 2, 4, 8, 16, 32 or 64, a power of 2, so each converts to a stopping decimal: $\\frac{5}{16} = 0.3125$ and $\\frac{7}{64} = 0.109375$ exactly, which is why conversion charts never need a repeat bar.",
        tags: ["machines", "carpentry"],
        image: {
          src: inchRulerSixteenthsImage,
          caption: "An inch ruler divided into sixteenths, a power of 2, with 5/16 of an inch marked: it converts to the stopping decimal 0.3125.",
          alt: "A wooden ruler with sixteenth-inch marks from 0 to 1, the first five sixteenths boxed in gold, above 5/16 = 0.3125.",
        },
      },
      {
        title: "Prices split evenly",
        text: "The price of one item from a pack stops as a decimal only when the pack size has no prime factors but 2 and 5. A pack of 8 at 4 dollars is 0.5 dollars each, but a pack of 3 at 1 dollar is $0.\\overline{3}$ dollars each, which no number of cents can pay, so the shop rounds and one item costs 34 cents.",
        tags: ["money"],
        image: {
          src: packPriceSplitImage,
          caption: "A pack of 8 for 4 dollars splits to exactly 50 cents each, but a pack of 3 for 1 dollar gives 0.333… dollars, which no number of cents can pay.",
          alt: "Two packs of fruit with price tags: 8 fruit at $4, with $4 ÷ 8 = $0.50 boxed in gold, and 3 fruit at $1, with $1 ÷ 3 = $0.333… in red, rounded to 34¢.",
        },
      },
    ],
  };
});
