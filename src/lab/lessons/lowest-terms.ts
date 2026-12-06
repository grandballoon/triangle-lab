// Lowest terms. Put the fraction p/q at the lattice point (q, p): equal
// fractions lie on one line through the origin, and lowest terms is the
// first lattice point that line meets. The finished figure draws the line
// with every lattice point on it, the fraction in lowest terms in gold, and
// rings the gcd(p, q) points from the origin out to p/q itself.

import { C } from "../draw.ts";
import { gcd } from "../kit/integers.ts";
import { fmt, type Vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import fifthRatioStringsImage from "../../images/fifth-ratio-strings.svg";
import gearRatioLowestImage from "../../images/gear-ratio-lowest.svg";

const ONE = C.cyan;
const LOW = C.gold;
const O: Vec = { x: -7.2, y: -2.8 };
const SIDE = 7.2;
const n = 12;
const u = SIDE / n;
const at = (x: number, y: number): Vec => ({ x: O.x + x * u, y: O.y + y * u });

export default lesson((s) => {
  const p = s.slider({ label: "p =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 0, max: 12, value: 6, step: 1 });
  const q = s.slider({ label: "q =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 1, max: 12, value: 9, step: 1 });

  /** p/q, its gcd, and the fraction in lowest terms. */
  const parts = () => {
    const [P, Q] = [p.value, q.value];
    const d = gcd(P, Q) || Q;
    return { P, Q, d, top: P / d, bottom: Q / d };
  };

  return {
    idea: {
      title: "Lowest terms",
      text: "Put the fraction $\\frac{p}{q}$ at the point $q$ across and $p$ up. Every fraction equal to it, such as $\\frac{2p}{2q}$, lies on the same line through the origin, so equal fractions are one direction written many ways. The first lattice point on the line, in gold, is the fraction in lowest terms, reached by dividing $p$ and $q$ by their greatest common divisor: $\\frac{p}{q}$ is the $\\gcd(p, q)$-th point out, and the ringed points count them.",
    },

    draw(g) {
      const { P, Q, d, top, bottom } = parts();

      g.segment(at(0, 0), at(n, 0), { color: C.dim, width: 1.5 });
      g.segment(at(0, 0), at(0, n), { color: C.dim, width: 1.5 });
      for (let x = 0; x <= n; x++) for (let y = 0; y <= n; y++) g.point(at(x, y), { color: C.faint, r: 3 });
      for (let k = 3; k <= n; k += 3) {
        g.label(at(k, 0), String(k), { color: C.dim, size: 11, dy: -14 });
        g.label(at(0, k), String(k), { color: C.dim, size: 11, dx: -8, align: "right" });
      }
      g.label(at(n, 0), "q", { color: C.dim, size: 13, bold: true, dx: 10, align: "left" });
      g.label(at(0, n), "p", { color: C.dim, size: 13, bold: true, dy: 12 });

      // The line through (q, p), clipped to the grid, and its lattice points.
      const reach = n / Math.max(Q, P);
      g.segment(at(0, 0), at(Q * reach, P * reach), { color: ONE, width: 2 });
      for (let k = 1; k * Math.max(top, bottom) <= n; k++) {
        const lattice = at(bottom * k, top * k);
        g.point(lattice, { color: ONE, r: 5 });
        if (k <= d) g.circle(lattice, g.px(11), { color: LOW, width: 2, term: "gcd", feature: "point" });
      }
      g.point(at(Q, P), { color: ONE, r: 8 });
      g.label(at(Q, P), `${P}/${Q}`, { color: ONE, size: 15, bold: true, dx: 12, dy: 10, align: "left" });
      g.point(at(bottom, top), { color: LOW, r: 8 });
      if (d > 1) g.label(at(bottom, top), `${top}/${bottom}`, { color: LOW, size: 15, bold: true, dx: 12, dy: -12, align: "left" });

      const lines: [string, string][] = [
        [`${P}/${Q} = ${P * 2}/${Q * 2} = ${P * 3}/${Q * 3}`, C.ink],
        [`gcd(${P}, ${Q}) = ${d}`, C.ink],
        [`${P}/${Q} = ${top}/${bottom}`, LOW],
        [d === 1 ? "already in lowest terms" : `divide both by ${d}`, C.dim],
      ];
      lines.forEach(([text, color], i) => g.label({ x: 1.6, y: 3.2 - i * 0.9 }, text, { color, size: 18, bold: true, align: "left" }));
    },

    readout() {
      const { P, Q, d, top, bottom } = parts();
      return [
        { label: "Lowest terms", tex: `\\frac{${P}}{${Q}} = \\frac{${P} \\div ${d}}{${Q} \\div ${d}} = \\frac{${top}}{${bottom}}`, tone: "good" },
        { label: "Slope of the line", tex: `\\frac{${P}}{${Q}} \\approx ${fmt(P / Q, 4)}`, tone: "dim" },
      ];
    },

    key() {
      const { P, Q, d } = parts();
      return { label: "Greatest common divisor", tex: `\\gcd(${P}, ${Q}) = ${term("gcd", String(d))}` };
    },

    likes: [
      {
        title: "Scaling a recipe",
        text: "A recipe for 6 that uses 4 eggs is the same recipe as one for 3 with 2 eggs: $\\frac{4}{6} = \\frac{2}{3}$ egg per person. Lowest terms is the smallest batch you can make without cutting an egg.",
      },
      {
        title: "Screen shapes",
        text: "A screen 1920 pixels wide and 1080 tall has $\\gcd(1920, 1080) = 120$, so its shape is $\\frac{1920}{1080} = \\frac{16}{9}$. Every 16:9 screen, whatever its size, lies on the same line through the origin.",
      },
    ],

    uses: [
      {
        title: "Gear ratios",
        text: "A 24-tooth gear driving a 36-tooth gear turns it at $\\frac{24}{36} = \\frac{2}{3}$ of its speed, since $\\gcd(24, 36) = 12$. The lowest terms also say how often the same teeth meet again: every 3 turns of the small gear, which is 2 turns of the large one.",
        tags: ["machines"],
        image: {
          src: gearRatioLowestImage,
          caption: "A 24-tooth gear driving a 36-tooth gear: 24 : 36 = 2 : 3, after dividing both by their greatest common divisor 12.",
          alt: "Two meshed gears, a grey one marked 24 teeth and a larger tan one marked 36 teeth, beside the lines 24 : 36 and = 2 : 3 in gold, with ÷ gcd 12 below.",
        },
      },
      {
        title: "Musical intervals",
        text: "Two notes sound sweet together when their frequencies make a fraction with small numbers in lowest terms. A string at 660 Hz against one at 440 Hz is $\\frac{660}{440} = \\frac{3}{2}$, the fifth; $\\frac{2}{1}$ is the octave and $\\frac{5}{4}$ the major third.",
        tags: ["music"],
        image: {
          src: fifthRatioStringsImage,
          caption: "Strings at 660 Hz and 440 Hz make the ratio 660/440 = 3/2, the musical fifth.",
          alt: "Two vibrating strings with shaded wave shapes, a 2-unit string labelled 660 Hz above a 3-unit string labelled 440 Hz, each with a unit ruler beneath, and the line 660/440 = 3/2 in gold.",
        },
      },
    ],
  };
});
