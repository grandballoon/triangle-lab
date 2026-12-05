// The sieve of Eratosthenes. Cross out the multiples of 2 after 2, then of 3,
// 5 and 7: every composite number up to 100 has a factor no bigger than
// √100 = 10, so what is left is the primes. The finished figure is the
// hundred square with every crossing-out done, each in the colour of the
// smallest prime that crosses it out, the primes in gold, and the numbers
// past n dimmed.

import { C, tint } from "../draw.ts";
import { isPrime, smallestFactor } from "../kit/integers.ts";
import { box } from "../kit/proportions.ts";
import { lesson, term } from "../scene.ts";
import primeSieveTableImage from "../../images/prime-sieve-table.svg";

const PRIME = C.gold;
/** The colour each sieving prime crosses its multiples out in. */
const SIEVE: [number, string][] = [
  [2, C.blue],
  [3, C.pink],
  [5, C.green],
  [7, C.orange],
];

const primesUpTo = (n: number): number => Array.from({ length: n }, (_, i) => i + 1).filter(isPrime).length;

export default lesson((s) => {
  const n = s.slider({ label: "up to n =", at: { x: -7.6, y: -4.3 }, width: 6, min: 2, max: 100, value: 100, step: 1 });

  return {
    idea: {
      title: "The sieve",
      text: "To find the primes up to 100, cross out the multiples of 2 after 2, then those of 3, of 5 and of 7, each in its own colour. That is enough, since a composite number up to 100 has a prime factor no bigger than $\\sqrt{100} = 10$, and the primes up to 10 are 2, 3, 5 and 7. The numbers left, in gold, are the primes: 25 of them below 100.",
    },

    draw(g) {
      const N = n.value;
      const cell = 0.7;
      const [x0, y0] = [-3.5, 3.7];
      for (let v = 1; v <= 100; v++) {
        const [col, row] = [(v - 1) % 10, Math.floor((v - 1) / 10)];
        const a = { x: x0 + col * cell, y: y0 - (row + 1) * cell };
        const b = { x: a.x + cell, y: a.y + cell };
        const centre = { x: a.x + cell / 2, y: a.y + cell / 2 };
        const alpha = v <= N ? 1 : 0.3;
        const k = SIEVE.findIndex(([p]) => v !== p && v % p === 0 && smallestFactor(v) === p);
        const prime = isPrime(v);
        const color = k >= 0 ? SIEVE[k][1] : prime ? PRIME : C.faint;
        box(g, a, b, {
          color: C.faint,
          fill: k >= 0 ? tint(SIEVE[k][1], 0.18) : prime ? tint(PRIME, 0.3) : undefined,
          width: 1,
          alpha,
          term: prime && v <= N ? "primes" : undefined,
        });
        g.label(centre, String(v), { color: k >= 0 ? tint(SIEVE[k][1], 0.7) : prime ? PRIME : C.ink, size: 11, bold: prime, alpha });
        if (k >= 0) g.segment({ x: a.x + 0.12, y: a.y + 0.12 }, { x: b.x - 0.12, y: b.y - 0.12 }, { color, width: 1.5, alpha });
      }
      SIEVE.forEach(([p, color], i) => {
        g.label({ x: 4.4, y: 3.0 - i * 0.7 }, `multiples of ${p}`, { color, size: 13, bold: true, align: "left" });
      });
      g.label({ x: 4.4, y: 3.0 - SIEVE.length * 0.7 }, "primes", { color: PRIME, size: 13, bold: true, align: "left" });
      g.label({ x: 4.4, y: 3.0 - (SIEVE.length + 1.4) * 0.7 }, `${primesUpTo(N)} primes up to ${N}`, { color: PRIME, size: 15, bold: true, align: "left", term: "primes" });
    },

    readout() {
      const N = n.value;
      return [
        isPrime(N) ? { label: "n is prime", tex: `${N}` } : { label: "n is crossed out as a multiple of", tex: `${smallestFactor(N)}`, tone: "dim" },
      ];
    },

    key() {
      const N = n.value;
      return { label: "Primes", tex: `\\text{primes up to } ${N}: ${term("primes", `${primesUpTo(N)}`)}` };
    },

    likes: [
      {
        title: "Panning for gold",
        text: "A pan washes away the light sand and leaves the heavy grains behind. The sieve washes away every multiple, and what stays in the pan is the primes.",
      },
      {
        title: "Knocking out a timetable",
        text: "Crossing every second day off a calendar, then every third, then every fifth, leaves only the days no rule reached. The sieve is that calendar, with each prime's rule taking out its own multiples.",
      },
    ],

    uses: [
      {
        title: "Making tables of primes",
        text: "Computers still find all the primes up to a limit with the sieve, because crossing out is quicker than testing each number on its own. Sieving up to a billion takes a laptop a few seconds, and the primes found feed into encryption and number research.",
        tags: ["computing"],
        image: {
          src: primeSieveTableImage,
          caption: "Crossing out the multiples in a table of 1 to 50 leaves the primes, in gold; a computer runs the same crossing out up to a billion.",
          alt: "A grid of the numbers 1 to 50 on paper, the composite numbers faded and struck through, the primes in gold boxes.",
        },
      },
    ],
  };
});
