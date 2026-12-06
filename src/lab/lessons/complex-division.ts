// Dividing complex numbers. Multiplying top and bottom of z/w by the
// conjugate of w makes the bottom the real number |w|², so each part of the
// top is simply divided by it. The finished figure shows z, w, the mirror
// image of w, and the quotient.

import { C } from "../draw.ts";
import { both, inBox, snapToGrid } from "../geo.ts";
import { conj, cx, norm, over, plane, texCx, texFactor, textCx, times, vector } from "../kit/complex.ts";
import { lesson, term } from "../scene.ts";
import acCurrentDivisionImage from "../../images/ac-current-division.svg";

const Z = C.cyan;
const W = C.pink;
const RESULT = C.gold;

export default lesson((s) => {
  const z = s.point(3, 2, { label: "z", color: Z, constrain: both(snapToGrid(1), inBox(-6, 6, -4, 4)) });
  const w = s.point(1, -1, { label: "w", color: W, constrain: both(snapToGrid(1), inBox(-4, 4, -3, 3)) });

  return {
    idea: {
      title: "Dividing by the conjugate",
      text: "Dividing $z$ by $w$ comes down to multiplying top and bottom by the conjugate $\\bar{w}$: $\\frac{z}{w} = \\frac{z \\bar{w}}{w \\bar{w}} = \\frac{z \\bar{w}}{|w|^2}$. The bottom is now a real number, so each part of the top is divided by it. It is the same move as rationalizing $\\frac{1}{1 + \\sqrt2}$ with its conjugate $1 - \\sqrt2$.",
    },

    draw(g) {
      plane(g);
      const zz = cx(z.x, z.y);
      const ww = cx(w.x, w.y);
      const q = over(zz, ww);
      vector(g, zz, { color: Z, label: textCx(zz) });
      vector(g, ww, { color: W, label: textCx(ww) });
      vector(g, conj(ww), { color: W, alpha: 0.4, dash: [5, 5], label: "w̄" });
      if (q) vector(g, q, { color: RESULT, label: `z ÷ w = ${textCx(q)}`, term: "quotient" });
    },

    readout() {
      const zz = cx(z.x, z.y);
      const ww = cx(w.x, w.y);
      const n = norm(ww);
      if (n === 0) return [{ label: "Dividing by 0", tex: "w = 0:\\ \\text{no quotient}", tone: "warn" }];
      const top = times(zz, conj(ww));
      return [
        {
          label: "Top and bottom by w̄",
          tex: `\\frac{${texCx(zz)}}{${texCx(ww)}} = \\frac{${texFactor(zz)}${texFactor(conj(ww))}}{${n}} = \\frac{${texCx(top)}}{${n}}`,
        },
        { label: "Check", tex: `w \\cdot \\frac{z}{w} = ${texCx(times(ww, over(zz, ww)!), 3)}` },
      ];
    },

    key() {
      const q = over(cx(z.x, z.y), cx(w.x, w.y));
      if (!q) return { label: "Quotient", tex: "\\text{none: } w = 0", tone: "warn" };
      return { label: "Quotient", tex: `\\frac{z}{w} = ${term("quotient", texCx(q, 3))}`, tone: "good" };
    },

    likes: [
      {
        title: "Rationalizing a denominator",
        text: "To tidy $\\frac{1}{1 + \\sqrt2}$, multiply top and bottom by $1 - \\sqrt2$: the bottom becomes $1 - 2 = -1$, a plain number, and the root has moved to the top where it is easy to handle. Dividing by $c + di$ is the same trick with $i$ in place of the root: its conjugate turns the bottom into $c^2 + d^2$.",
      },
    ],

    uses: [
      {
        title: "Current from voltage",
        text: "In an alternating-current circuit the current is the voltage divided by the impedance, $I = \\frac{V}{Z}$, and engineers divide by the conjugate method. With 120 V across $30 + 40j$ Ω: $\\frac{120}{30 + 40j} = \\frac{120(30 - 40j)}{30^2 + 40^2} = 1.44 - 1.92j$ amps. Its size is $\\frac{120}{50} = 2.4$ A, and the minus sign says the current lags the voltage.",
        tags: ["electrical"],
        image: {
          src: acCurrentDivisionImage,
          caption: "Dividing 120 V by an impedance of 30 + 40j Ω gives a current of 1.44 − 1.92j amps, of size 2.4 A.",
          alt: "A generic wall socket marked 120 V wired to a box marked 30 + 40j Ω, with a gold current arrow along the wires marked 2.4 A.",
        },
      },
    ],
  };
});
