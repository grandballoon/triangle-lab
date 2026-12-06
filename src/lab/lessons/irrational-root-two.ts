// The square root of 2 is irrational. If p/q squared to 2 then p² = 2q²,
// and two q-squares would exactly fill a p-square's area. The finished
// figure puts them in opposite corners of the p-square: their gold overlap
// would then be exactly as big as the two red corners they miss, giving a
// smaller fraction for √2, and so on for ever, which whole numbers cannot do.

import { C, tint } from "../draw.ts";
import { fmt, type Vec } from "../geo.ts";
import { lesson, type Readout } from "../scene.ts";
import squareFrameDiagonalImage from "../../images/square-frame-diagonal.svg";
import tritoneRootTwoImage from "../../images/tritone-root-two.svg";

const BIG = C.cyan;
const SMALL = C.pink;
const OVER = C.gold;
const MISS = C.red;

export default lesson((s) => {
  const p = s.slider({ label: "p =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 1, max: 41, value: 7, step: 1 });
  const q = s.slider({ label: "q =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 1, max: 29, value: 5, step: 1 });

  return {
    idea: {
      title: "No fraction squares to 2",
      text: "Suppose $\\sqrt{2} = \\frac{p}{q}$ in whole numbers, so $p^2 = 2q^2$: the $p$-square would have the area of two $q$-squares. Put those two in opposite corners of the $p$-square, and the gold overlap, of side $2q - p$, would have exactly the area of the two red corners they miss, of side $p - q$. That makes $\\frac{2q - p}{p - q}$ a smaller fraction equal to $\\sqrt{2}$, and repeating the trick would shrink whole numbers for ever, which is impossible: no fraction squares to 2.",
    },

    draw(g) {
      const [P, Q] = [p.value, q.value];
      const note = (row: number, text: string, color: string, size = 18): void => {
        g.label({ x: 1.6, y: 3.6 - row * 0.9 }, text.replace(/= -/g, "= −"), { color, size, bold: true, align: "left" });
      };

      if (!(Q < P && P < 2 * Q)) {
        g.label({ x: -3.6, y: 0.6 }, "Choose q < p < 2q, so p/q is between 1 and 2,", { color: MISS, size: 15, bold: true });
        g.label({ x: -3.6, y: -0.1 }, "as any fraction near √2 would be.", { color: MISS, size: 15, bold: true });
        note(0, `${P}/${Q} = ${fmt(P / Q, 5)}`, C.ink);
        return;
      }
      const u = 6.6 / P;
      const O: Vec = { x: -7.2, y: -2.8 };
      const at = (x: number, y: number): Vec => ({ x: O.x + x * u, y: O.y + y * u });
      const rect = (x0: number, y0: number, x1: number, y1: number): Vec[] => [at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)];
      g.polygon(rect(0, 0, P, P), { color: BIG, width: 2 });
      g.polygon(rect(0, 0, Q, Q), { color: SMALL, fill: tint(SMALL, 0.2), width: 2 });
      g.polygon(rect(P - Q, P - Q, P, P), { color: SMALL, fill: tint(SMALL, 0.2), width: 2 });
      const [o, m] = [2 * Q - P, P - Q];
      g.polygon(rect(P - Q, P - Q, Q, Q), { color: OVER, fill: tint(OVER, 0.45), width: 2 });
      g.polygon(rect(Q, 0, P, m), { color: MISS, fill: tint(MISS, 0.35), width: 2 });
      g.polygon(rect(0, Q, m, P), { color: MISS, fill: tint(MISS, 0.35), width: 2 });
      if (o * u > 0.6) g.label(at(P / 2, P / 2), String(o), { color: C.ink, size: 14, bold: true });
      if (m * u > 0.5) {
        g.label(at((Q + P) / 2, m / 2), String(m), { color: C.ink, size: 14, bold: true });
        g.label(at(m / 2, (Q + P) / 2), String(m), { color: C.ink, size: 14, bold: true });
      }
      note(0, `${P}² − 2·${Q}² = ${P * P - 2 * Q * Q}`, C.ink);
      note(1, `gold ${o}² = ${o * o}`, OVER);
      note(2, `red 2·${m}² = ${2 * m * m}`, MISS);
      note(3, `${o}² − 2·${m}² = ${o * o - 2 * m * m}`, C.ink);
      note(4, `${P}/${Q} → ${o}/${m}`, OVER);
      note(4.7, "same miss, opposite sign, smaller numbers", C.dim, 13);
    },

    readout() {
      const [P, Q] = [p.value, q.value];
      const miss = P * P - 2 * Q * Q;
      const rows: Readout[] = [{ label: "The miss", tex: `p^2 - 2q^2 = ${P * P} - ${2 * Q * Q} = ${miss}` }];
      if (Q < P && P < 2 * Q) {
        const [o, m] = [2 * Q - P, P - Q];
        rows.push({ label: "Smaller pair", tex: `(2q - p)^2 - 2(p - q)^2 = ${o}^2 - 2 \\cdot ${m}^2 = ${o * o - 2 * m * m}`, tone: "good" });
      }
      rows.push({ label: "Fraction and root", tex: `\\frac{${P}}{${Q}} \\approx ${fmt(P / Q, 6)},\\quad \\sqrt{2} \\approx 1.414214`, tone: "dim" });
      return rows;
    },

    likes: [
      {
        title: "A square's diagonal",
        text: "A square of side 1 has a diagonal of $\\sqrt{2}$ by Pythagoras. However finely you divide a ruler, no mark lands exactly on both the side and the diagonal: the two lengths have no common measure, which is what the Greeks first found.",
      },
      {
        title: "Other roots",
        text: "Counting prime factors shows $\\sqrt{3}$, $\\sqrt{5}$ and $\\sqrt{6}$ are irrational too: in $p^2 = 3q^2$, the left side has an even number of factors 3 and the right side an odd number. In fact $\\sqrt{n}$ is either a whole number or irrational: it is never a fraction like $\\frac{3}{2}$.",
      },
    ],

    uses: [
      {
        title: "The tritone",
        text: "Equal temperament splits the octave's ratio of 2 into twelve equal semitone steps, so six of them multiply a frequency by $\\sqrt{2}$: from A at 440 Hz to D♯ at about 622.25 Hz. Because $\\sqrt{2}$ is irrational, no ratio of whole numbers names that interval exactly, and the tritone has long been heard as the most restless one.",
        tags: ["music"],
        image: {
          src: tritoneRootTwoImage,
          caption: "Six semitones up from A at 440 Hz is D♯ at about 622.25 Hz, and 622.25/440 ≈ 1.4142 ≈ √2.",
          alt: "A piano keyboard from F to F with A and D♯ in gold and six numbered semitone steps arcing between them, labelled 440 Hz and 622.25 Hz, above the lines 6 semitones multiply by exactly √2 and 622.25 / 440 ≈ 1.4142 ≈ √2.",
        },
      },
      {
        title: "Bracing a square frame",
        text: "A square frame 1 m on a side needs a diagonal brace $\\sqrt{2} \\approx 1.414$ m long. A carpenter cuts it to the nearest millimetre, 1414 mm, knowing that no measurement, however fine, would be exact: the side and the diagonal have no common unit.",
        tags: ["carpentry"],
        image: {
          src: squareFrameDiagonalImage,
          caption: "A square frame with 1 m sides has a diagonal of √2 ≈ 1.414 m, a decimal that never ends or repeats.",
          alt: "A wooden square frame with 1 m sides and a tape measure along its diagonal reading 1.414 m in gold, beside the lines diagonal, √2 m and ≈ 1.41421356… with the digits after 1.414 in gold, and never ends, never repeats.",
        },
      },
    ],
  };
});
