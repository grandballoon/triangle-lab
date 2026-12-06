// a² + b² ≥ 2ab. Squaring a − b can never give a negative, and (a − b)²
// multiplies out to a² − 2ab + b². The finished figure lays a² + b² and 2ab
// as bars from a common zero, with the gap between them, (a − b)², in gold.

import { C, tint } from "../draw.ts";
import { clamp, fmt } from "../geo.ts";
import { num } from "../kit/inequalities.ts";
import { lesson, term } from "../scene.ts";
import springsSharingLoadImage from "../../images/springs-sharing-load.svg";

const SA = C.cyan;
const SB = C.pink;
const AB = C.violet;
const GOLD = C.gold;
/** Bars: value v ends at stage x = ZERO + v · BAR. */
const ZERO = -4;
const BAR = 0.45;
const bx = (v: number): number => clamp(ZERO + v * BAR, -7.8, 7.6);

export default lesson((s) => {
  const a = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: -3.5, max: 3.5, value: 3, step: 0.5, format: (v) => num(v) });
  const b = s.slider({ label: "b =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: -3.5, max: 3.5, value: 2, step: 0.5, format: (v) => num(v) });

  return {
    idea: {
      title: "Two squares beat twice the product",
      text: "The square $(a - b)^2$ is never negative, and it multiplies out to $a^2 - 2ab + b^2$, so $a^2 + b^2 \\ge 2ab$ for any real $a$ and $b$. The upper bar is $a^2 + b^2$, the violet bar below is $2ab$, and the gold gap between their ends is exactly $(a - b)^2$. The two are equal only when the gap closes, at $a = b$: with $3$ and $2$, $13 \\ge 12$, a gap of $1$.",
    },

    draw(g) {
      const [A, B] = [a.value, b.value];
      const bar = (from: number, to: number, y: number, color: string, term?: string): void => {
        const [x0, x1] = [bx(from), bx(to)];
        if (Math.abs(x1 - x0) < 1e-6) return;
        g.polygon([{ x: x0, y: y - 0.35 }, { x: x1, y: y - 0.35 }, { x: x1, y: y + 0.35 }, { x: x0, y: y + 0.35 }], {
          color,
          fill: tint(color, 0.3),
          width: 2,
          term,
        });
      };
      g.segment({ x: ZERO, y: -2.6 }, { x: ZERO, y: 4.2 }, { color: C.dim, width: 2 });
      g.label({ x: ZERO, y: -2.6 }, "0", { color: C.dim, size: 13, dy: -12 });
      const [a2, b2] = [A * A, B * B];
      bar(0, a2, 2.6, SA);
      bar(a2, a2 + b2, 2.6, SB);
      bar(0, 2 * A * B, 0.4, AB);
      bar(2 * A * B, a2 + b2, 0.4, GOLD, "gap");
      g.label({ x: ZERO, y: 3.3 }, `a² + b² = ${num(a2 + b2, 2)}`, { color: C.ink, size: 16, bold: true, align: "left", dy: 4 });
      g.label({ x: ZERO, y: 1.1 }, `2ab = ${num(2 * A * B, 2)}`, { color: AB, size: 16, bold: true, align: "left", dy: 4 });
      const gap = (A - B) ** 2;
      g.label({ x: 0, y: -1.2 }, `gap (a − b)² = ${num(gap, 2)}${gap === 0 ? ": equal" : ""}`, { color: GOLD, size: 16, bold: true });
    },

    readout() {
      const [A, B] = [a.value, b.value];
      return [
        { label: "Two squares", tex: `a^2 + b^2 = ${fmt(A * A)} + ${fmt(B * B)} = ${fmt(A * A + B * B, 2)}` },
        { label: A === B ? "Equal, since a = b" : "Twice the product", tex: `2ab = ${fmt(2 * A * B, 2)} \\le ${fmt(A * A + B * B, 2)}`, tone: "good" },
      ];
    },

    key() {
      const [A, B] = [a.value, b.value];
      return { label: "The gap", tex: `(a - b)^2 = (${fmt(A)} - ${fmt(B)})^2 = ${term("gap", fmt((A - B) ** 2, 2))} \\ge 0`, tone: "good" };
    },

    likes: [
      {
        title: "Two squares against a rectangle",
        text: "Tiles laid as an $a$ square and a $b$ square always cover at least as much floor as two $a$ by $b$ rectangles. Make the two squares the same size and the rectangles become squares too, and only then do the two floors match.",
      },
    ],

    uses: [
      {
        title: "Spreading the load",
        text: "The energy stored in a spring stretched by $x$ grows as $x^2$. Adding $a^2 + b^2$ to both sides of $a^2 + b^2 \\ge 2ab$ gives $2(a^2 + b^2) \\ge (a + b)^2$: two springs sharing a total stretch store at least half its square, and only that little when they share it evenly. Engineers spread a load evenly across parallel springs and cables for this reason.",
        tags: ["machines", "building"],
        image: {
          src: springsSharingLoadImage,
          caption: "Two springs between fixed walls share the same total stretch: split evenly, the squares of their stretches are smallest in total; split unevenly, one square grows more than the other shrinks.",
          alt: "Two rows of two springs joined at a red knot between walls, one row split evenly and one unevenly, each beside two gold squares whose sides are the springs' stretches, the even row ticked.",
        },
      },
    ],
  };
});
