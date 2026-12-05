// Squaring a sum, as an area. The finished figure is a square of side a + b
// split into a², two a × b strips and b².

import { C, tint } from "../draw.ts";
import type { Vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import punnettSquareAllelesImage from "../../images/punnett-square-alleles.svg";
import squaresEndingFiveImage from "../../images/squares-ending-five.svg";

const A2 = C.cyan;
const AB = C.violet;
const B2 = C.gold;
const O: Vec = { x: -6.8, y: -2.8 };
/** The longest side, in stage units, the figure may take. */
const ROOM = 6.4;

export default lesson((s) => {
  const a = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 1, max: 6, value: 4, step: 1 });
  const b = s.slider({ label: "b =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 1, max: 4, value: 2, step: 1 });

  return {
    idea: {
      title: "The square of a sum",
      text: "A square of side $a + b$ cuts into a cyan square $a^2$, a gold square $b^2$, and two violet strips $a$ by $b$. So $(a + b)^2 = a^2 + 2ab + b^2$. The middle term is the one people forget: $(a + b)^2$ is not $a^2 + b^2$, and the two strips are the difference.",
    },

    draw(g) {
      const [x, y] = [a.value, b.value];
      const u = ROOM / (x + y);
      const at = (p: number, q: number): Vec => ({ x: O.x + p * u, y: O.y + q * u });
      const piece = (p0: number, q0: number, p1: number, q1: number, color: string, name: string, term?: string): void => {
        g.polygon([at(p0, q0), at(p1, q0), at(p1, q1), at(p0, q1)], { color, fill: tint(color, 0.25), width: 2, term, feature: term ? "area" : undefined });
        if ((p1 - p0) * u > 0.9 && (q1 - q0) * u > 0.6) g.label(at((p0 + p1) / 2, (q0 + q1) / 2), name, { color, size: 16, bold: true });
      };
      const side = (p0: number, p1: number, text: string): void => {
        g.label(at((p0 + p1) / 2, 0), text, { color: C.dim, size: 14, bold: true, dy: -18 });
      };
      const left = (q0: number, q1: number, text: string): void => {
        g.label(at(0, (q0 + q1) / 2), text, { color: C.dim, size: 14, bold: true, dx: -10, align: "right" });
      };

      piece(0, 0, x, x, A2, "a²");
      piece(x, 0, x + y, x, AB, "ab", "strips");
      piece(0, x, x, x + y, AB, "ab", "strips");
      piece(x, x, x + y, x + y, B2, "b²");
      g.polygon([at(0, 0), at(x + y, 0), at(x + y, x + y), at(0, x + y)], { color: C.ink, width: 2.5, term: "whole", feature: "area" });
      side(0, x, "a");
      side(x, x + y, "b");
      left(0, x, "a");
      left(x, x + y, "b");
      g.label({ x: 1.2, y: 1.2 }, "(a + b)² = a² + 2ab + b²", { color: C.ink, size: 19, bold: true, align: "left" });
    },

    readout() {
      const [x, y] = [a.value, b.value];
      return [
        { label: "The two strips", tex: `2ab = 2 \\cdot ${x} \\cdot ${y} = ${term("strips", String(2 * x * y))}` },
        { label: "Not just the squares", tex: `${x}^2 + ${y}^2 = ${x * x + y * y} \\ne ${(x + y) ** 2}`, tone: "warn" },
      ];
    },

    key() {
      const [x, y] = [a.value, b.value];
      return { label: "Square of the sum", tex: `(${x} + ${y})^2 = ${x * x} + ${2 * x * y} + ${y * y} = ${term("whole", String((x + y) ** 2))}`, tone: "good" };
    },

    likes: [
      {
        title: "Widening a square patio",
        text: "Add a 1 m border along two sides of a 4 m square patio and it becomes 5 m square: 16 m² grows to 25 m². The new 9 m² is two 4 by 1 strips and a 1 by 1 corner, $2 \\cdot 4 + 1$, not just the 1 m² you might guess.",
      },
      {
        title: "A bigger order",
        text: "Ten boxes of ten cost 100 dollars at a dollar each. Eleven boxes of eleven make $11^2 = 121$: the original 100, a strip of 10 for the extra box, a strip of 10 for the extra item in each old box, and 1 for the extra item in the new box.",
      },
    ],

    uses: [
      {
        title: "Squaring numbers that end in 5",
        text: "To square a number ending in 5, multiply its tens digit by one more than itself and write 25 after: $35^2$ is $3 \\cdot 4 = 12$, then 25, so 1225. It works because $(10n + 5)^2 = 100n^2 + 100n + 25 = 100\\,n(n + 1) + 25$.",
        tags: ["trade-tricks"],
        image: {
          src: squaresEndingFiveImage,
          caption: "35² = (30 + 5)² = 900 + 300 + 25 = 1225; the shortcut multiplies 3 × 4 = 12 and writes 25 after it.",
          alt: "A 35 by 35 square split into a 30 by 30 square (900), two 30 by 5 strips (150 each) and a gold 5 by 5 corner (25), beside the lines (30 + 5)² = 900 + 300 + 25, 3 × 4 = 12 and 35² = 1225.",
        },
      },
      {
        title: "Gene frequencies",
        text: "If a gene comes in two versions with shares $p$ and $q$ of a population, $p + q = 1$, then with random mating the shares of the three pairings are the pieces of $(p + q)^2 = p^2 + 2pq + q^2$. With $p = 0.7$, 49% carry two of the first version, 42% one of each and 9% two of the second. Geneticists call this the Hardy–Weinberg principle.",
        tags: ["nature", "health"],
        image: {
          src: punnettSquareAllelesImage,
          caption: "With allele frequencies p = 0.7 and q = 0.3, a Punnett square gives (p + q)² = 0.49 + 0.42 + 0.09 = 1.",
          alt: "A square split 0.7 and 0.3 along each side into cells pp 0.49, two gold pq cells of 0.21 and qq 0.09, beside the line (p + q)² = 0.49 + 0.42 + 0.09 = 1.",
        },
      },
    ],
  };
});
