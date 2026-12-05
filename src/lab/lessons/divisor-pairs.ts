// Divisors come in pairs. Each divisor d of n has a partner n/d, and the
// finished figure lists the divisors of n in order with an arc joining each
// to its partner: the smallest with the largest, and so on inwards. Only a
// square has a divisor that is its own partner, ringed in gold in the middle,
// so only squares have an odd number of divisors.

import { C, tint } from "../draw.ts";
import type { Vec } from "../geo.ts";
import { divisors } from "../kit/integers.ts";
import { lesson, term, type Readout } from "../scene.ts";
import factorSearch391Image from "../../images/factor-search-391.svg";
import squareTiles36Image from "../../images/square-tiles-36.svg";

const PAIR = C.violet;
const GOLD = C.gold;
const ROW_Y = -1.4;

const plural = (count: number, noun: string): string => `${count} ${noun}${count === 1 ? "" : "s"}`;

/** The points of a half-ellipse arc from `a` to `b`, bulging upward. */
function arch(a: Vec, b: Vec): Vec[] {
  const mid = { x: (a.x + b.x) / 2, y: a.y };
  const rx = Math.abs(b.x - a.x) / 2;
  const ry = Math.min(3.6, 0.3 + 0.5 * rx);
  return Array.from({ length: 33 }, (_, i) => {
    const t = (Math.PI * i) / 32;
    return { x: mid.x - rx * Math.cos(t), y: mid.y + ry * Math.sin(t) };
  });
}

export default lesson((s) => {
  const n = s.slider({ label: "n =", at: { x: -7.6, y: -4.3 }, width: 6, min: 1, max: 100, value: 36, step: 1 });

  const facts = () => {
    const N = n.value;
    const ds = divisors(N);
    const root = Math.round(Math.sqrt(N));
    const square = root * root === N;
    return { N, ds, root, square, pairs: Math.floor(ds.length / 2) };
  };

  return {
    idea: {
      title: "Divisors come in pairs",
      text: "Every divisor $d$ of $n$ has a partner $\\frac{n}{d}$, and the violet arcs join each to its partner: the smallest divisor to the largest, the next to the next, inwards. A divisor is its own partner only when $d^2 = n$, the gold ring in the middle, which happens exactly when $n$ is a perfect square. So the divisors of a square, such as $36$, are odd in number, and every other $n$ has an even number of them.",
    },

    draw(g) {
      const { N, ds, root, square } = facts();
      const k = ds.length;
      const gap = Math.min(1.3, 13 / Math.max(1, k - 1));
      const x0 = (-(k - 1) * gap) / 2;
      const at = (i: number): Vec => ({ x: x0 + i * gap, y: ROW_Y });

      for (let i = 0; i < Math.floor(k / 2); i++) {
        g.path(arch(at(i), at(k - 1 - i)), { color: tint(PAIR, 0.8), width: 2, term: "pairs" });
      }
      ds.forEach((d, i) => {
        const alone = square && d === root;
        g.point(at(i), { color: alone ? GOLD : C.ink, r: 6, term: "divisors" });
        g.label(at(i), String(d), { color: alone ? GOLD : C.ink, size: 15, bold: true, dy: -20 });
      });
      if (square) {
        g.circle(at((k - 1) / 2), 0.4, { color: GOLD, width: 2.5, term: "alone" });
        g.label({ x: at((k - 1) / 2).x, y: ROW_Y + 0.75 }, `${root} × ${root}`, { color: GOLD, size: 14, bold: true });
      }

      const pairs = Math.floor(k / 2);
      const summary = square
        ? `${N} = ${root}²: ${plural(k, "divisor")}, ${plural(pairs, "pair")} and ${root} alone`
        : `${N}: ${plural(k, "divisor")} in ${plural(pairs, "pair")}`;
      g.label({ x: 0, y: -2.9 }, summary, { color: square ? GOLD : C.ink, size: 17, bold: true });
    },

    readout() {
      const { N, root, square, pairs } = facts();
      const rows: Readout[] = [{ label: "Pairs", tex: `d \\times \\tfrac{n}{d} = ${N}: \\quad ${term("pairs", `${pairs}`)} \\text{ pairs}` }];
      rows.push(
        square
          ? { label: "Its own partner", tex: `${term("alone", `${root}`)}^2 = ${N}`, tone: "good" }
          : { label: "Its own partner", tex: `\\text{none: } ${N} \\text{ is not a square}`, tone: "dim" },
      );
      return rows;
    },

    key() {
      const { N, ds } = facts();
      return { label: "Divisors", tex: `\\text{divisors of } ${N} = ${term("divisors", `${ds.length}`)}` };
    },

    likes: [
      {
        title: "Partners at a dance",
        text: "If everyone at a dance has a partner, the head count is even. It is odd only when someone dances alone, the way a square number's square root is the one divisor paired with itself.",
      },
      {
        title: "Folding a strip in half",
        text: "Fold a strip of numbered squares in half and each square lands on its partner from the other end. With an even number of squares every one finds a partner; with an odd number the middle square sits on the crease, folded onto itself.",
      },
    ],

    uses: [
      {
        title: "Searching for a factor",
        text: "To test whether a number such as $391$ is prime, a computer only tries divisors up to its square root, about $19.8$. Any divisor larger than that has a partner smaller than it, which would already have been found; here $17$ turns up, partnered with $23$. That halving of the search, and much more for big numbers, comes straight from divisors pairing off.",
        tags: ["computing"],
        image: {
          src: factorSearch391Image,
          caption: "To test 391, a search only has to reach its square root, about 19.8: it finds 17 there, and 17's partner 23 lies beyond, never needing a search of its own.",
          alt: "A number line from 1 to 24 with the stretch up to 19.8 boxed in gold, 17 marked in gold and joined by an arc to 23, under 391 = 17 × 23.",
        },
      },
      {
        title: "Laying square tiles",
        text: "Thirty-six square tiles can be laid as a 4 by 9 patio or a 9 by 4 one, the same rectangle turned, and the divisor pairs list every such shape. Only a square count of tiles has a rectangle that is the same both ways round, the 6 by 6 square, which is why it is the one shape counted once.",
        tags: ["building", "home"],
        image: {
          src: squareTiles36Image,
          caption: "Thirty-six tiles laid as a 4 by 9 patio, the same patio turned to 9 by 4, and the 6 by 6 square, the one shape whose divisor pair is its own partner.",
          alt: "Three patios of square tiles on grass: a 4 by 9 rectangle, the same rectangle turned upright as 9 by 4, and a 6 by 6 square outlined in gold.",
        },
      },
    ],
  };
});
