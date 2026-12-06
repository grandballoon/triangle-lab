// Completing the square, as an area. x² + bx is a square of side x with a
// strip b wide beside it. Cut the strip in half lengthwise and lay one half
// along the top: the shape is now a square of side x + b/2 with one
// corner missing, a small square of side b/2. Adding that corner to both
// sides of an equation turns x² + bx = k into (x + b/2)² = k + (b/2)², which a
// square root undoes. The finished figure shows the halves in place and the
// corner filled in.

import { C, tint } from "../draw.ts";
import { clamp, fmt, lerp, type Vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import ballTossPeakImage from "../../images/ball-toss-peak.svg";
import edgedSquareBedImage from "../../images/edged-square-bed.svg";
import gameJumpArcImage from "../../images/game-jump-arc.svg";

const SQUARE = C.cyan;
const STRIP = C.orange;
const CORNER = C.gold;
/** The figure's lower-left corner. */
const O: Vec = { x: -7, y: -3.2 };
const X_MIN = 1;
const X_MAX = 5;

export default lesson((s) => {
  const b = s.slider({ label: "b =", at: { x: 2.6, y: -4.3 }, width: 4, min: 1, max: 4, value: 3, step: 0.5, format: (v) => fmt(v) });
  // The square's far corner, on its diagonal, sets x.
  const X = s.point(O.x + 3, O.y + 3, {
    label: "x",
    color: SQUARE,
    constrain: (p) => {
      const t = clamp((p.x - O.x + (p.y - O.y)) / 2, X_MIN, X_MAX);
      const x = Math.round(t * 4) / 4;
      return { x: O.x + x, y: O.y + x };
    },
  });

  const x = (): number => X.x - O.x;
  const at = (u: number, v: number): Vec => ({ x: O.x + u, y: O.y + v });
  const rect = (u0: number, v0: number, u1: number, v1: number): Vec[] => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];

  return {
    idea: {
      title: "Completing the square",
      text: "Drawn as areas, $x^2 + bx$ is a square of side $x$ and a strip $b$ wide. Cut in half, the strip lies along two sides of the square, and the shape is a square of side $x + \\frac{b}{2}$ short of only the gold corner, $\\left(\\frac{b}{2}\\right)^2$. So $x^2 + bx + \\left(\\frac{b}{2}\\right)^2 = \\left(x + \\frac{b}{2}\\right)^2$: halve the $x$ coefficient and square it. Adding that corner to both sides of $x^2 + bx = k$ leaves a square a square root undoes, $x = -\\frac{b}{2} \\pm \\sqrt{k + \\left(\\frac{b}{2}\\right)^2}$.",
    },

    draw(g) {
      const s0 = x();
      const h = b.value / 2;

      // The square, the half strip beside it, and the half along its top.
      g.polygon(rect(0, 0, s0, s0), { color: SQUARE, fill: tint(SQUARE, 0.22), width: 2 });
      g.polygon(rect(s0, 0, s0 + h, s0), { color: STRIP, fill: tint(STRIP, 0.22), width: 2 });
      g.polygon(rect(0, s0, s0, s0 + h), { color: STRIP, fill: tint(STRIP, 0.22), width: 2 });

      const corner = rect(s0, s0, s0 + h, s0 + h);
      g.polygon(corner, { color: CORNER, fill: tint(CORNER, 0.3), width: 2, term: "corner", feature: "area" });
      g.label(lerp(corner[0], corner[2], 0.5), "(b/2)²", { color: CORNER, size: 13 });

      // Areas inside, lengths outside.
      g.label(at(s0 / 2, s0 / 2), "x²", { color: SQUARE, size: 18, bold: true });
      g.label(at(s0 + h / 2, s0 / 2), "(b/2)x", { color: STRIP, size: 13 });
      g.label(at(s0 / 2, s0 + h / 2), "(b/2)x", { color: STRIP, size: 13 });
      g.along(at(0, 0), at(s0, 0), "x", { color: SQUARE, offset: -16 });
      g.along(at(s0, 0), at(s0 + h, 0), "b/2", { color: STRIP, offset: -16 });
      const side = s0 + h;
      g.along(at(side, 0), at(side, side), `x + b/2 = ${fmt(side, 2)}`, { color: CORNER, offset: -20 });
    },

    readout() {
      const s0 = x();
      const h = b.value / 2;
      const area = s0 * s0 + b.value * s0;
      return [
        { label: "Area", tex: `x^2 + bx = ${fmt(s0, 2)}^2 + ${fmt(b.value)} \\cdot ${fmt(s0, 2)} = ${fmt(area, 3)}` },
        {
          label: "Completed",
          tex: `${fmt(area, 3)} + ${fmt(h * h, 4)} = ${fmt(area + h * h, 4)} = (${fmt(s0, 2)} + ${fmt(h, 2)})^2`,
          tone: "good",
        },
        {
          label: `Recover x from k = ${fmt(area, 3)}`,
          tex: `x = -${fmt(h, 2)} \\pm \\sqrt{${fmt(area, 3)} + ${fmt(h * h, 4)}} = ${fmt(-h + Math.sqrt(area + h * h), 3)}\\ \\text{or}\\ ${fmt(-h - Math.sqrt(area + h * h), 3)}`,
        },
      ];
    },

    key() {
      const h = b.value / 2;
      return { label: "The missing corner", tex: `\\left(\\frac{${fmt(b.value)}}{2}\\right)^2 = ${term("corner", fmt(h * h, 4))}` };
    },

    likes: [
      {
        title: "Finishing a square patio",
        text: "A square patio has had a strip of paving laid along one side. To make it square again, you lift half the strip and relay it along the top. Now only a small square in the corner is missing, and one more slab finishes the job. That slab is $\\left(\\frac{b}{2}\\right)^2$, and in an equation you must add it to both sides.",
      },
      {
        title: "Rounding up to add in your head",
        text: "To add 37 and 25 in your head, you might borrow 3 to make a round 40, add 25 to get 65, and then take the 3 off again: 62. Completing the square borrows in the same way. It adds the missing corner to reach a shape that is easy to undo, a perfect square, and keeps the equation fair by adding the corner to the other side too.",
      },
    ],

    uses: [
      {
        title: "The biggest bed for your edging",
        text: "With 20 m of edging, a rectangular bed $x$ m long is $10 - x$ wide, so its area is $10x - x^2 = 25 - (x - 5)^2$. That is 25 minus something never negative, so the area is largest, 25 m², when $x = 5$: a square.",
        tags: ["gardening"],
        image: {
          src: edgedSquareBedImage,
          caption: "A garden bed inside 20 m of edging: completing the square shows the area is largest, 25 m², when the bed is a 5 m square.",
          alt: "A square planted garden bed with steel edging seen from above, outlined in gold dashes with equal-side ticks and 5 marked on two sides.",
        },
      },
      {
        title: "The top of a throw",
        text: "A ball tossed upward has height $h = -16t^2 + 32t + 5$ feet. Completing the square gives $h = 21 - 16(t - 1)^2$, so it peaks after 1 second, 21 feet up, without drawing a graph.",
        tags: ["sport"],
        image: {
          src: ballTossPeakImage,
          caption: "A ball tossed upward: completing the square shows it peaks after 1 second, 21 feet up, without drawing the graph.",
          alt: "A person throwing a ball, its path a gold dashed parabola, with the ball at the top and a dotted gold line down from the peak marked 21.",
        },
      },
      {
        title: "A jump that peaks where you want",
        text: "Platform game designers often choose a jump by its height and the time it takes to reach it, then work out the gravity. A jump 4 tiles high that peaks after 0.4 seconds needs a launch speed of 20 tiles a second and gravity of 50, so the height is $h = 20t - 25t^2$. Completing the square, $h = 4 - 25(t - 0.4)^2$, confirms the peak: 4 tiles up at 0.4 seconds, back down at 0.8.",
        tags: ["game-design"],
        image: {
          src: gameJumpArcImage,
          caption: "A jump in a platform game: completing the square shows the arc peaks 4 tiles up after 0.4 seconds.",
          alt: "A red block character on a grassy tile floor, with faded copies at the top and the landing of a dashed gold arc, and a dashed gold line down from the peak marked 4.",
        },
      },
    ],
  };
});
