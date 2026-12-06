// Square roots of negative numbers. Since i² = −1, the number −n has the two
// square roots i√n and −i√n, both on the imaginary axis. The rule
// √a·√b = √(ab) only holds when a and b are not negative.

import { C } from "../draw.ts";
import { fmt } from "../geo.ts";
import { cx, plane, vector } from "../kit/complex.ts";
import { lesson, term } from "../scene.ts";
import carSuspensionBounceImage from "../../images/car-suspension-bounce.svg";

export default lesson((s) => {
  const n = s.slider({ label: "n =", at: { x: -7.4, y: -4.3 }, width: 5, min: 1, max: 20, value: 9, step: 1 });

  const root = () => {
    const nn = n.value;
    const r = Math.sqrt(nn);
    const whole = Math.abs(r - Math.round(r)) < 1e-9;
    return { nn, r, tex: whole ? `${Math.round(r)}i` : `i\\sqrt{${nn}}` };
  };

  return {
    idea: {
      title: "Square roots of negatives",
      text: "For $n > 0$ the square root of $-n$ is $\\sqrt{-n} = i\\sqrt{n}$, since $(i\\sqrt{n})^2 = i^2 n = -n$; so $\\sqrt{-9} = 3i$. The opposite number $-i\\sqrt{n}$ squares to $-n$ too, and the two roots sit on the imaginary axis either side of 0. The rule $\\sqrt{a}\\sqrt{b} = \\sqrt{ab}$ only holds when $a, b \\ge 0$: $\\sqrt{-4}\\sqrt{-9} = 2i \\cdot 3i = -6$, not $\\sqrt{36} = 6$.",
    },

    draw(g) {
      plane(g);
      const { r } = root();
      vector(g, cx(0, r), { color: C.cyan, label: `${fmt(r, 2)}i`, term: "root" });
      vector(g, cx(0, -r), { color: C.pink, label: `−${fmt(r, 2)}i` });
    },

    readout() {
      const { nn, tex } = root();
      return [
        { label: "Check", tex: `(${tex})^2 = i^2 \\cdot ${nn} = -${nn}` },
        { label: "The other root", tex: `(-${tex})^2 = -${nn}\\ \\text{too}` },
        { label: "Not √a·√b = √(ab)", tex: "\\sqrt{-4}\\sqrt{-9} = 2i \\cdot 3i = -6 \\ne \\sqrt{36}", tone: "warn" },
      ];
    },

    key() {
      const { nn, r, tex } = root();
      const whole = tex.endsWith("i") && !tex.includes("sqrt");
      return {
        label: "Square root",
        tex: whole
          ? `\\sqrt{-${nn}} = ${term("root", tex)}`
          : `\\sqrt{-${nn}} = ${tex} \\approx ${term("root", `${fmt(r, 3)}i`)}`,
        tone: "good",
      };
    },

    likes: [
      {
        title: "Two answers to one question",
        text: "Ask which number squares to $9$ and there are two answers, $3$ and $-3$, one either side of 0 on the number line. Ask which squares to $-9$ and there are again two, $3i$ and $-3i$, one either side of 0 on the imaginary axis. The square root sign picks one of the pair, the one above 0.",
      },
    ],

    uses: [
      {
        title: "A bouncing car",
        text: "A car's springs and shock absorbers obey an equation whose behaviour is set by the roots of a quadratic. If the shocks are worn, say $r^2 + 2r + 5 = 0$, the roots are complex: $r = -1 \\pm \\sqrt{-4} = -1 \\pm 2i$. The real part, $-1$, says how fast the bounce dies away, and the imaginary part, 2, how fast the car swings up and down.",
        tags: ["machines", "travel"],
        image: {
          src: carSuspensionBounceImage,
          caption: "A car on worn shock absorbers bounces: its motion solves an equation with complex roots like −1 ± 2i, a swing that slowly dies away.",
          alt: "A car above a road with a gold wave trailing behind it that shrinks with each swing.",
        },
      },
    ],
  };
});
