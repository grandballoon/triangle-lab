// A rhombus is four equal rods hinged at the corners. Equal sides alone force
// a parallelogram (SSS across one diagonal), whose diagonals then turn out to
// be perpendicular bisectors of each other (SSS again). The four congruent
// right triangles they cut give the area ½·d₁·d₂ and tie the side to the
// half-diagonals by Pythagoras. The finished figure draws both diagonals
// crossing square at E, ticks their halves and tints the four right triangles.

import { C, tint } from "../draw.ts";
import { add, angleAt, angleOf, clamp, dist, fmt, mid, polar, polygonArea, sub, toDeg, toRad, vec, type Vec } from "../geo.ts";
import { GLASS, same } from "../kit/quadrilaterals.ts";
import { lesson } from "../scene.ts";
import fabricBiasCutImage from "../../images/fabric-bias-cut.svg";
import leadedWindowDiamondsImage from "../../images/leaded-window-diamonds.svg";
import scissorJackImage from "../../images/scissor-jack.svg";

const A = vec(-4.3, 0);
const MIN_SIDE = 2.6;
const MAX_SIDE = 4.2;
// B swings below the horizontal through A and D above it, each kept off the
// horizontal and the vertical so the rhombus can neither fold flat nor leave the stage.
const NEAR = toRad(12);
const FAR = toRad(70);

const D1 = C.gold;
const D2 = C.blue;

export default lesson((s) => {
  const B = s.point(A.x + 3.4 * Math.cos(toRad(-28)), 3.4 * Math.sin(toRad(-28)), { label: "B" });
  const D = s.point(A.x + 3.4 * Math.cos(toRad(46)), 3.4 * Math.sin(toRad(46)), { label: "D" });

  const side = (): number => dist(A, B);
  const tilt = (p: Vec, from: number, to: number): number => clamp(angleOf(sub(p, A)), from, to);
  // Dragging B sets the common side length; D keeps its direction and follows.
  B.constrain = (p) => {
    const r = clamp(dist(p, A), MIN_SIDE, MAX_SIDE);
    const d = polar(A, r, tilt(D, NEAR, FAR));
    D.x = d.x;
    D.y = d.y;
    return polar(A, r, tilt(p, -FAR, -NEAR));
  };
  D.constrain = (p) => polar(A, side(), tilt(p, NEAR, FAR));

  const measure = () => {
    const Cc = sub(add(B, D), A);
    const E = mid(A, Cc);
    return { Cc, E, s: side(), d1: dist(A, Cc), d2: dist(B, D) };
  };

  return {
    idea: {
      title: "Diagonals that cross square",
      text: "However the four equal rods swing, the diagonals of a rhombus cut each other in half at right angles. Across $BD$, triangles $ABD$ and $CDB$ have three equal sides, so they are congruent and the opposite sides are parallel: a rhombus is a parallelogram, and its diagonals bisect each other at $E$. Then triangles $ABE$ and $CBE$ are congruent by SSS, so $\\angle AEB = \\angle CEB$, and two equal angles on a straight line are $90^\\circ$ each. The four congruent right triangles have legs $\\tfrac12 d_1$ and $\\tfrac12 d_2$ and hypotenuse $s$, so the area is $\\tfrac12 d_1 d_2$ and $s^2 = (\\tfrac12 d_1)^2 + (\\tfrac12 d_2)^2$.",
    },

    likes: [
      {
        title: "Stretching chain-link fencing",
        text: "The holes in chain-link fencing are rhombuses. Pull the fence taller and each diamond gets narrower: one diagonal grows as the other shrinks, but the two always cross at right angles and cut each other in half, because the four sides of the diamond stay the same length.",
      },
      {
        title: "Cutting a diamond from a card",
        text: "Mark the middle of each side of a rectangular card and cut from mark to mark: you get a diamond whose diagonals are the card's length $d_1$ and width $d_2$. The four corners you cut away are right triangles that fit exactly onto the four inside the diamond, so the diamond is half the card: $\\tfrac12 d_1 d_2$.",
      },
    ],

    uses: [
      {
        title: "A car's scissor jack",
        text: "A scissor jack is a rhombus of four equal arms. Turning the handle draws the two side hinges together, shortening the horizontal diagonal, and the vertical diagonal grows to lift the car. With arms of $25$ cm and the side hinges $40$ cm apart, the jack stands $2\\sqrt{25^2 - 20^2} = 30$ cm tall; squeeze the side hinges to $30$ cm apart and it rises to $2\\sqrt{25^2 - 15^2} = 40$ cm.",
        tags: ["machines", "travel"],
        image: {
          src: scissorJackImage,
          caption: "A car's scissor jack: its four equal arms form a rhombus, so drawing the side hinges together lengthens the upright diagonal and lifts the car.",
          alt: "A scissor jack with four equal arms under a car's sill, with a screw and handle through its side hinges, its diagonals marked 40 across and 30 tall, crossing at right angles.",
        },
      },
      {
        title: "Diamond panes in a leaded window",
        text: "Old leaded windows are often glazed with diamond-shaped panes. A glazier working out how much glass to cut can use the diagonals: a pane $20$ cm tall and $12$ cm across has area $\\tfrac12 \\cdot 20 \\cdot 12 = 120$ square centimetres.",
        tags: ["building", "home"],
        image: {
          src: leadedWindowDiamondsImage,
          caption: "An old leaded window glazed with diamond panes: each pane's area is half the product of its diagonals.",
          alt: "A wooden window frame filled with diamond-shaped panes in a lead lattice, one pane highlighted with its diagonals marked 20 tall and 12 across, crossing at right angles.",
        },
      },
      {
        title: "Cutting fabric on the bias",
        text: "Woven cloth is a grid of threads at right angles, so each little cell is a square. Pull it along the bias, a diagonal at $45^\\circ$ to the threads, and the cells lean into rhombuses: the threads keep their length, while one diagonal grows and the other shrinks. A cell of side $1$ mm, with diagonals of about $1.41$ mm, can stretch to diagonals of $1.6$ mm and $1.2$ mm, since $0.8^2 + 0.6^2 = 1^2$. That give is why binding and piping that must bend round curves are cut on the bias, while along the threads the cloth hardly stretches.",
        tags: ["fiber-arts"],
        image: {
          src: fabricBiasCutImage,
          caption: "Cutting on the bias: pulled along a diagonal, each square cell of the weave leans into a rhombus with the same sides, so the cloth stretches.",
          alt: "A red woven fabric swatch with a square thread grid and a gold dashed strip marked across it at 45 degrees, beside a magnified cell stretched into a rhombus with gold dashed diagonals marked 1.6 and 1.2, a side marked 1, and arrows pulling it wider.",
        },
      },
    ],

    draw(g) {
      const { Cc, E } = measure();
      const sides: [Vec, Vec][] = [[A, B], [B, Cc], [Cc, D], [D, A]];

      g.polygon([A, B, Cc, D], { fill: GLASS, stroke: null });
      [A, B, Cc, D].forEach((p, i, all) => {
        g.polygon([p, all[(i + 1) % 4], E], { fill: tint(i % 2 ? C.violet : C.pink, 0.2), stroke: null });
      });
      g.chevrons(A, B, 1, { color: C.pink });
      g.chevrons(D, Cc, 1, { color: C.pink });
      g.chevrons(A, D, 2, { color: C.green });
      g.chevrons(B, Cc, 2, { color: C.green });

      g.segment(A, Cc, { color: D1, width: 3.5 });
      g.segment(B, D, { color: D2, width: 3.5 });
      g.angle(B, E, Cc, { r: 16, width: 2 });
      g.ticks(A, E, 2, { color: D1 });
      g.ticks(E, Cc, 2, { color: D1 });
      g.ticks(B, E, 3, { color: D2 });
      g.ticks(E, D, 3, { color: D2 });
      g.point(E);
      g.label(E, "E", { dx: -14, dy: 16 });
      g.along(A, E, "½d₁", { color: D1, offset: -15 });
      g.along(E, B, "½d₂", { color: D2, offset: -18 });

      for (const [p, q] of sides) {
        g.segment(p, q, { color: g.accent, width: 4 });
        g.ticks(p, q, 1, { color: g.accent });
      }
      g.along(A, B, "s", { color: g.accent, offset: -16 });
      g.point(A, { color: g.accent });
      g.label(A, "A", { color: g.accent, dx: -16, bold: true });
      g.point(Cc, { color: g.accent });
      g.label(Cc, "C", { color: g.accent, dx: 16, bold: true });
    },

    readout() {
      const { Cc, E, s: sideLength, d1, d2 } = measure();
      const crossing = toDeg(angleAt(A, E, B));
      const fromHalves = Math.hypot(d1 / 2, d2 / 2);
      return [
        { label: "Side", tex: `s = ${fmt(sideLength, 2)}` },
        { label: "Diagonals", tex: `d_1 = AC = ${fmt(d1, 2)},\\quad d_2 = BD = ${fmt(d2, 2)}` },
        {
          label: "Where they cross",
          tex: `\\angle AEB = ${fmt(crossing)}^\\circ`,
          tone: same(crossing, 90) ? "good" : "warn",
        },
        {
          label: "Half the product",
          tex: `\\tfrac12 d_1 d_2 = \\tfrac12 \\cdot ${fmt(d1, 2)} \\cdot ${fmt(d2, 2)} = ${fmt((d1 * d2) / 2)}`,
        },
        { label: "Area, measured", tex: `[ABCD] = ${fmt(polygonArea([A, B, Cc, D]))}`, tone: "good" },
        {
          label: "Side from the half-diagonals",
          tex: `\\sqrt{${fmt(d1 / 2, 2)}^2 + ${fmt(d2 / 2, 2)}^2} = ${fmt(fromHalves, 2)}`,
          tone: same(fromHalves, sideLength) ? "good" : "warn",
        },
      ];
    },
  };
});
