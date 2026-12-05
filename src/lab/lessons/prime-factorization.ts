// Primes. n dots stand in a rectangle d dots high exactly when d divides n,
// so each rectangle is a factor pair. The finished figure draws every
// rectangle n dots make at once; a prime makes only the single row. The
// sieve and factor trees are their own lessons, prime-sieve and factor-tree.

import { C } from "../draw.ts";
import { clamp } from "../geo.ts";
import { divisors, isPrime } from "../kit/integers.ts";
import { lesson, term } from "../scene.ts";
import cicadaPrimeCyclesImage from "../../images/cicada-prime-cycles.svg";
import padlockTwoPrimesImage from "../../images/padlock-two-primes.svg";

const DOT = C.cyan;
const PRIME = C.gold;

export default lesson((s) => {
  const n = s.slider({ label: "n =", at: { x: -7.6, y: -4.3 }, width: 6, min: 2, max: 100, value: 12, step: 1 });

  return {
    idea: {
      title: "Primes have two divisors",
      text: "$n$ dots stand in a rectangle $d$ dots high, with nothing left over, exactly when $d$ divides $n$, so each rectangle is a factor pair: 12 dots make $1 \\times 12$, $2 \\times 6$ and $3 \\times 4$. A prime is a whole number with exactly two divisors, 1 and itself, so its dots make only the single row, drawn in gold. 2, 3, 5, 7, 11 and 13 are prime; 1 is not, having only one divisor, and a number above 1 that is not prime is composite.",
    },

    draw(g) {
      const N = n.value;
      const prime = isPrime(N);
      const heights = divisors(N).filter((d) => d * d <= N);
      const rows = heights.reduce((t, d) => t + d, 0);
      const gap = 0.55;
      const sx = Math.min(0.55, 12.4 / N);
      const sy = Math.min(0.55, (7.2 - gap * (heights.length - 1)) / rows);
      const r = clamp(Math.min(sx, sy) * 14, 2, 7);
      let y = 3.9;
      heights.forEach((d) => {
        const cols = N / d;
        const x0 = -5.6;
        for (let i = 0; i < N; i++) {
          const [col, row] = [Math.floor(i / d), i % d];
          g.point({ x: x0 + col * sx, y: y - row * sy }, { color: prime ? PRIME : DOT, r, term: "rectangles" });
        }
        g.label({ x: x0 - 0.4, y: y - ((d - 1) * sy) / 2 }, `${d} × ${cols}`, { color: prime ? PRIME : C.ink, size: 14, bold: true, align: "right" });
        y -= d * sy + gap;
      });
      const count = divisors(N).length;
      g.label({ x: 7.5, y: -3.3 }, `${count} divisors: ${prime ? "prime" : "composite"}`, { color: prime ? PRIME : C.ink, size: 18, bold: true, align: "right", term: "count" });
    },

    readout() {
      const N = n.value;
      const pairs = divisors(N)
        .filter((d) => d * d <= N)
        .map((d) => `${d} \\times ${N / d}`);
      return [
        { label: "Factor pairs", tex: `${term("rectangles", pairs.join(",\\ "))}` },
        { label: "Divisors", tex: divisors(N).join(", ") },
      ];
    },

    key() {
      const N = n.value;
      return { label: "Divisors", tex: `\\text{divisors of } ${N}: ${term("count", `${divisors(N).length}`)}` };
    },

    likes: [
      {
        title: "Arranging a class into teams",
        text: "Twenty-four pupils split evenly into teams of 2, 3, 4, 6, 8 or 12. Twenty-three pupils cannot be split into equal teams at all, unless everyone plays alone or all together: 23 is prime.",
      },
      {
        title: "Building with bricks of one kind",
        text: "A toy model built only from bricks you cannot break apart has one parts list, however you assemble it. Primes are those unbreakable bricks of multiplication, and the factorization is the parts list.",
      },
    ],

    uses: [
      {
        title: "Periodical cicadas",
        text: "Some cicadas spend 13 or 17 years underground and then come out all at once. One idea for why: a predator on a 2-, 3- or 4-year cycle rarely lines up with a prime cycle, and a 13-year brood and a 17-year brood come out together only every $13 \\times 17 = 221$ years.",
        tags: ["nature"],
        image: {
          src: cicadaPrimeCyclesImage,
          caption: "Cicadas that come out every 13 years and every 17 years appear together only once every 221 years, since 13 and 17 are prime.",
          alt: "Two cicadas labelled every 13 years and every 17 years above a timeline with marks every 13 and every 17 years, the first shared mark at 221 in gold, and the line 13 × 17 = 221 years.",
        },
      },
      {
        title: "Locks made of primes",
        text: "Much internet encryption, such as RSA, rests on a lopsided fact: multiplying two large primes is quick, but finding them again from their product is very slow. With small numbers, $61 \\times 53 = 3233$ is easy to work out, but recovering 61 and 53 from 3233 takes trial and error; with primes hundreds of digits long, it takes longer than anyone has.",
        tags: ["computing"],
        image: {
          src: padlockTwoPrimesImage,
          caption: "Multiplying two primes is quick, 61 × 53 = 3233, but finding them again from 3233 alone is slow: the idea behind RSA encryption.",
          alt: "A red padlock marked 3233 beside two gold keys marked 61 and 53, with the line 61 × 53 = 3233.",
        },
      },
    ],
  };
});

