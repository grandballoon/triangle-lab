// Unique prime factorization. Split n into two factors and keep splitting
// until every branch ends in a prime. The finished figure grows two trees
// for the same n, one splitting off the smallest prime each time and one
// splitting as evenly as it can, and both end in the same primes: every
// number above 1 is a product of primes in exactly one way, apart from order.

import { C } from "../draw.ts";
import type { Vec } from "../geo.ts";
import { divisors, factorize, isPrime, smallestFactor, texFactors } from "../kit/integers.ts";
import { sup } from "../kit/powers.ts";
import { lesson, term } from "../scene.ts";
import fractionCancelPrimesImage from "../../images/fraction-cancel-primes.svg";

const PRIME = C.gold;
const TOP = 3.4;

/** A node of a factor tree: a number and, unless it is prime, the two factors it splits into. */
interface Node {
  value: number;
  kids?: [Node, Node];
}

/** The tree that splits m as evenly as it can at every node. */
function even(m: number): Node {
  if (isPrime(m)) return { value: m };
  const d = divisors(m).filter((x) => x * x <= m).pop()!;
  return { value: m, kids: [even(d), even(m / d)] };
}

/** The tree that splits off the smallest prime at every node. */
function smallest(m: number): Node {
  if (isPrime(m)) return { value: m };
  const p = smallestFactor(m);
  return { value: m, kids: [{ value: p }, smallest(m / p)] };
}

const leaves = (t: Node): number => (t.kids ? leaves(t.kids[0]) + leaves(t.kids[1]) : 1);
const depth = (t: Node): number => (t.kids ? 1 + Math.max(depth(t.kids[0]), depth(t.kids[1])) : 0);

export default lesson((s) => {
  const n = s.slider({ label: "n =", at: { x: -7.6, y: -4.3 }, width: 6, min: 2, max: 200, value: 72, step: 1 });

  return {
    idea: {
      title: "One way to build a number from primes",
      text: "Split $n$ into two factors, and keep splitting until every branch ends in a gold prime. The two trees split the same number differently, one taking off the smallest prime each time and one splitting as evenly as it can, yet the same primes come out. Every number above 1 is a product of primes in exactly one way, apart from their order: this is the fundamental theorem of arithmetic, and the prime factorization is how a number is built.",
    },

    draw(g) {
      const N = n.value;
      const draw = (tree: Node, left: number, right: number): void => {
        const dy = Math.min(1.1, 6.4 / Math.max(1, depth(tree)));
        const step = (right - left) / leaves(tree);
        const place = (t: Node, from: number, level: number): Vec => {
          const count = leaves(t);
          const at = { x: left + (from + count / 2) * step, y: TOP - level * dy };
          if (t.kids) {
            const a = place(t.kids[0], from, level + 1);
            const b = place(t.kids[1], from + leaves(t.kids[0]), level + 1);
            g.segment(at, a, { color: C.dim, width: 2 });
            g.segment(at, b, { color: C.dim, width: 2 });
          }
          const prime = !t.kids;
          g.point(at, { color: prime ? PRIME : C.ink, r: prime ? 7 : 5, term: level === 0 ? "n" : prime ? "primes" : undefined });
          g.label(at, String(t.value), { color: prime ? PRIME : C.ink, size: 15, bold: true, dy: 13 });
          return at;
        };
        place(tree, 0, 0);
      };
      draw(smallest(N), -7.4, -0.4);
      draw(even(N), 0.4, 7.4);
      g.segment({ x: 0, y: TOP + 0.4 }, { x: 0, y: -2.9 }, { color: C.faint, width: 1, dash: [4, 6] });
      const product = factorize(N)
        .map(([p, e]) => (e === 1 ? `${p}` : `${p}${sup(e)}`))
        .join(" · ");
      g.label({ x: 0, y: -3.4 }, `${N} = ${product}, both ways`, { color: PRIME, size: 18, bold: true, term: "primes" });
    },

    readout() {
      const N = n.value;
      return [{ label: "Number of prime factors", tex: `${factorize(N).reduce((t, [, e]) => t + e, 0)}`, tone: "dim" }];
    },

    key() {
      const N = n.value;
      return { label: "Prime factorization", tex: `${term("n", `${N}`)} = ${term("primes", texFactors(N))}`, tone: "good" };
    },

    likes: [
      {
        title: "Building with bricks of one kind",
        text: "A toy model built only from bricks you cannot break apart has one parts list, however you assemble it. Primes are those unbreakable bricks of multiplication, and the factorization is the parts list.",
      },
      {
        title: "Taking apart a set of nesting dolls",
        text: "However you open a set of nesting dolls, in whatever order, you end up with the same solid dolls on the table. Splitting a number into factors, in any order, ends with the same primes.",
      },
    ],

    uses: [
      {
        title: "Cancelling a fraction",
        text: "To bring $\\frac{84}{126}$ to lowest terms, write both as primes: $84 = 2^2 \\cdot 3 \\cdot 7$ and $126 = 2 \\cdot 3^2 \\cdot 7$. Because each has only one factorization, the shared primes $2 \\cdot 3 \\cdot 7 = 42$ are exactly what cancels, leaving $\\frac{2}{3}$, with no guessing at common factors.",
        tags: ["trade-tricks"],
        image: {
          src: fractionCancelPrimesImage,
          caption: "Writing 84 and 126 as primes, the shared 2, 3 and 7 are struck out top and bottom, leaving 2 over 3.",
          alt: "A fraction with prime tiles 2, 2, 3, 7 over 2, 3, 3, 7, the shared 2, 3 and 7 crossed out in gold, equal to 2/3.",
        },
      },
    ],
  };
});
