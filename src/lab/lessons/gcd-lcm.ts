// Common factors and multiples, read off the prime factorizations. The
// finished figure puts each number's primes in its circle of a Venn diagram,
// the shared ones in the middle: the gcd is the middle, the lcm is all of
// it, which shows gcd × lcm = ab. Euclid's algorithm is its own lesson.

import { C, tint } from "../draw.ts";
import { factorize, gcd, lcm } from "../kit/integers.ts";
import { lesson, term } from "../scene.ts";
import gearLcmMeetingImage from "../../images/gear-lcm-meeting.svg";

const A = C.cyan;
const B = C.pink;
const BOTH = C.gold;
const TOP = 24;

export default lesson((s) => {
  const a = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 1, max: TOP, value: 12, step: 1 });
  const b = s.slider({ label: "b =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 1, max: TOP, value: 18, step: 1 });

  return {
    idea: {
      title: "gcd and lcm from the primes",
      text: "Each number's prime factors sit in its circle, the ones both share in the gold middle. The greatest common divisor is the product of the middle, the primes both have; the least common multiple is the product of everything, each prime as often as the number with more of it: for 12 and 18, $\\gcd = 2 \\cdot 3 = 6$ and $\\operatorname{lcm} = 2 \\cdot 2 \\cdot 3 \\cdot 3 = 36$. Multiplying the two counts the middle twice and each side once, exactly the factors of $a$ and $b$ together, so $\\gcd(a, b) \\cdot \\operatorname{lcm}(a, b) = ab$.",
    },

    draw(g) {
      const [x, y] = [a.value, b.value];
      const left = { x: -1.7, y: 0.6 };
      const right = { x: 1.7, y: 0.6 };
      const R = 3;
      g.circle(left, R, { color: A, width: 2.5, fill: tint(A, 0.08), term: "a" });
      g.circle(right, R, { color: B, width: 2.5, fill: tint(B, 0.08), term: "b" });
      g.label({ x: left.x - 1.4, y: left.y + R }, String(x), { color: A, size: 18, bold: true, dy: 8 });
      g.label({ x: right.x + 1.4, y: right.y + R }, String(y), { color: B, size: 18, bold: true, dy: 8 });
      const [only, shared, other] = split(x, y);
      const column = (cx: number, list: number[], color: string, term?: string): void => {
        const gap = Math.min(0.75, 4.4 / Math.max(1, list.length));
        list.forEach((p, i) => g.label({ x: cx, y: left.y + ((list.length - 1) / 2 - i) * gap }, String(p), { color, size: 18, bold: true, term }));
      };
      column(-3.1, only, A);
      column(0, shared, BOTH, "gcd");
      column(3.1, other, B);
      const G = gcd(x, y);
      g.label({ x: 0, y: -2.9 }, `gcd = ${shared.length ? shared.join(" × ") + (shared.length > 1 ? ` = ${G}` : "") : "1"}`, { color: BOTH, size: 15, bold: true, term: "gcd", align: "right", dx: -12 });
      g.label({ x: 0, y: -2.9 }, `lcm = ${lcm(x, y)}`, { color: C.ink, size: 15, bold: true, term: "lcm", align: "left", dx: 12 });
    },

    readout() {
      const [x, y] = [a.value, b.value];
      return [
        { label: "Factorizations", tex: `${x} = ${texList(x)},\\quad ${y} = ${texList(y)}` },
        { label: "Greatest common divisor", tex: `\\gcd(${x}, ${y}) = ${term("gcd", `${gcd(x, y)}`)}` },
        { label: "Least common multiple", tex: `\\operatorname{lcm}(${x}, ${y}) = ${term("lcm", `${lcm(x, y)}`)}` },
      ];
    },

    key() {
      const [x, y] = [a.value, b.value];
      const G = gcd(x, y);
      const L = lcm(x, y);
      return { label: "gcd × lcm", tex: `${term("gcd", `${G}`)} \\cdot ${term("lcm", `${L}`)} = ${G * L} = ${term("a", `${x}`)} \\cdot ${term("b", `${y}`)}`, tone: "good" };
    },

    likes: [
      {
        title: "Two runners on a track",
        text: "One runner laps a track every 12 minutes and another every 18. Starting together, they next cross the line together after 36 minutes, the first multiple of both: the first runner on lap 3, the second on lap 2.",
      },
      {
        title: "Cutting ribbon into equal pieces",
        text: "Ribbons 12 m and 18 m long can both be cut, with no waste, into pieces 1, 2, 3 or 6 metres long. The longest piece that works for both is 6 m, their greatest common divisor.",
      },
    ],

    uses: [
      {
        title: "Gears that wear evenly",
        text: "When a 12-tooth gear drives an 18-tooth gear, a given pair of teeth meets again only after $\\operatorname{lcm}(12, 18) = 36$ teeth have passed. Gear makers often choose tooth counts with no common factor, such as 12 and 17, so the lcm is the whole product, 204, and every tooth meets every other, spreading the wear.",
        tags: ["machines"],
        image: {
          src: gearLcmMeetingImage,
          caption: "Gears with 12 and 18 teeth bring the same two teeth together again after 36 teeth have passed: the least common multiple of 12 and 18.",
          alt: "Two meshed gears of 12 and 18 teeth, each with one gold marked tooth touching the other's, beside the lines 12 × 3 = 36, 18 × 2 = 36 and lcm(12, 18) = 36.",
        },
      },
    ],
  };
});

/** The prime factors of a and b, split into a's alone, both, and b's alone, each with repeats. */
function split(a: number, b: number): [number[], number[], number[]] {
  const fa = new Map(a > 1 ? factorize(a) : []);
  const fb = new Map(b > 1 ? factorize(b) : []);
  const primes = [...new Set([...fa.keys(), ...fb.keys()])].sort((p, q) => p - q);
  const only: number[] = [];
  const shared: number[] = [];
  const other: number[] = [];
  for (const p of primes) {
    const [ea, eb] = [fa.get(p) ?? 0, fb.get(p) ?? 0];
    const both = Math.min(ea, eb);
    for (let i = 0; i < both; i++) shared.push(p);
    for (let i = both; i < ea; i++) only.push(p);
    for (let i = both; i < eb; i++) other.push(p);
  }
  return [only, shared, other];
}

/** n as a product of its primes with repeats, for TeX: 2 \cdot 2 \cdot 3. */
function texList(n: number): string {
  if (n === 1) return "1";
  return factorize(n)
    .flatMap(([p, e]) => Array<number>(e).fill(p))
    .join(" \\cdot ");
}
