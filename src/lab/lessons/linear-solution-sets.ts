// What makes an equation linear. An equation in x and y is a test that each
// point of the plane passes or fails; the points that pass are its solutions.
// The finished figure draws them all: for x + y = 3 they make a straight
// line, with the whole-number solutions dotted on it and the line solved for
// y beside it. Equations with a term of degree two, such as xy or x², are
// drawn the same way, and their solutions bend. P tests any point.

import { C } from "../draw.ts";
import { fmt, type Vec } from "../geo.ts";
import { plot, PLANE } from "../kit/algebra.ts";
import { pair, par, plane, snapping } from "../kit/coordinates.ts";
import { lesson, type Readout } from "../scene.ts";
import coinsNickelsDimesImage from "../../images/coins-nickels-dimes.svg";
import gardenBedEdgingShapesImage from "../../images/garden-bed-edging-shapes.svg";
import stairRiseGoingImage from "../../images/stair-rise-going.svg";

const FOUND = C.gold;

interface Equation {
  /** The toolbar's name for it. */
  name: string;
  tex: string;
  /** The left side at a point, and the number it must equal. */
  lhs(p: Vec): number;
  rhs: number;
  /** The left side with P's coordinates put in. */
  substituted(p: Vec): string;
  /** The solutions as a graph y = curve(x). */
  curve(x: number): number;
  solvedTex: string;
  /** The same, for a canvas label. */
  solvedText: string;
  degreeTex: string;
  linear: boolean;
}

const EQUATIONS: readonly Equation[] = [
  {
    name: "x + y = 3",
    tex: "x + y = 3",
    lhs: (p) => p.x + p.y,
    rhs: 3,
    substituted: (p) => `${par(p.x)} + ${par(p.y)}`,
    curve: (x) => 3 - x,
    solvedTex: "y = 3 - x",
    solvedText: "y = 3 − x",
    degreeTex: "x,\\ y:\\ \\text{degree } 1",
    linear: true,
  },
  {
    name: "2x − y = 1",
    tex: "2x - y = 1",
    lhs: (p) => 2 * p.x - p.y,
    rhs: 1,
    substituted: (p) => `2 \\cdot ${par(p.x)} - ${par(p.y)}`,
    curve: (x) => 2 * x - 1,
    solvedTex: "y = 2x - 1",
    solvedText: "y = 2x − 1",
    degreeTex: "2x,\\ y:\\ \\text{degree } 1",
    linear: true,
  },
  {
    name: "xy = 4",
    tex: "xy = 4",
    lhs: (p) => p.x * p.y,
    rhs: 4,
    substituted: (p) => `${par(p.x)} \\cdot ${par(p.y)}`,
    curve: (x) => 4 / x,
    solvedTex: "y = \\frac{4}{x}",
    solvedText: "y = 4/x",
    degreeTex: "xy:\\ \\text{degree } 1 + 1 = 2",
    linear: false,
  },
  {
    name: "x² + y = 4",
    tex: "x^2 + y = 4",
    lhs: (p) => p.x * p.x + p.y,
    rhs: 4,
    substituted: (p) => `${par(p.x)}^2 + ${par(p.y)}`,
    curve: (x) => 4 - x * x,
    solvedTex: "y = 4 - x^2",
    solvedText: "y = 4 − x²",
    degreeTex: "x^2:\\ \\text{degree } 2",
    linear: false,
  },
];

export default lesson((s) => {
  const which = s.choice(
    "Equation",
    EQUATIONS.map((e) => e.name),
  );
  const snap = s.toggle("Snap to grid", true);
  const P = s.point(-2, 1, { label: "P", color: C.ink, constrain: snapping(snap) });
  const equation = (): Equation => EQUATIONS.find((e) => e.name === which.value) ?? EQUATIONS[0];
  const solves = (p: Vec): boolean => {
    const e = equation();
    return Math.abs(e.lhs(p) - e.rhs) < (snap.on ? 1e-9 : 0.08);
  };

  return {
    idea: () => {
      const e = equation();
      return e.linear
        ? {
            title: "Degree one makes a line",
            text: `An equation in $x$ and $y$ is a test that each point passes or fails, and $${e.tex}$ has infinitely many solutions: the gold dots are a few of them. Solved for $y$ it reads $${e.solvedTex}$, one $y$ for each $x$, changing by the same amount each time $x$ grows by $1$, so together the solutions make a straight line. Every term has degree $1$, and that is what makes an equation linear.`,
          }
        : {
            title: "Degree two bends",
            text: `The degree of a term is the sum of its variables' powers, and $${e.tex}$ has a term of degree $2$. Its solutions, dotted in gold and solved as $${e.solvedTex}$, do not change by equal amounts as $x$ grows by equal amounts, so they bend away from any straight line: the equation is not linear.`,
          };
    },

    draw(g) {
      const e = equation();
      plane(g);
      plot(g, PLANE, e.curve, { color: g.accent });
      for (let x = -7; x <= 7; x++) {
        const y = e.curve(x);
        if (Number.isInteger(y) && Math.abs(y) <= 4.5) g.point({ x, y }, { color: FOUND, r: 6 });
      }
      g.label({ x: -7.7, y: 4.5 }, e.name, { color: g.accent, size: 20, bold: true, align: "left" });
      g.label({ x: -7.7, y: 3.9 }, e.solvedText, { color: g.accent, size: 16, align: "left" });
      const ok = solves({ x: P.x, y: P.y });
      g.label(P, pair(P, 2), { color: ok ? FOUND : C.dim, size: 13, dx: 14, dy: -18, align: "left" });
    },

    readout() {
      const e = equation();
      const here = { x: P.x, y: P.y };
      const ok = solves(here);
      const rows: Readout[] = [
        { label: "Equation", tex: e.tex },
        {
          label: ok ? "P is a solution" : "P is not a solution",
          tex: `${e.substituted(here)} = ${fmt(e.lhs(here), 2)} ${ok ? "=" : "\\ne"} ${e.rhs}`,
          tone: ok ? "good" : "plain",
        },
        { label: "Solved for y", tex: e.solvedTex },
        { label: e.linear ? "Linear" : "Not linear", tex: e.degreeTex, tone: e.linear ? "good" : "warn" },
      ];
      return rows;
    },

    likes: [
      {
        title: "Splitting sweets between two bowls",
        text: "Pour 30 sweets into two bowls, $x$ in one and $y$ in the other. Any split passes the test $x + y = 30$, so there are many solutions, not one. Move a sweet across and one count goes up by exactly as much as the other goes down, so the splits step along steadily: a straight line.",
      },
      {
        title: "Laying tiles in a rectangle",
        text: "Now lay 24 square tiles in a rectangle: 1 by 24, 2 by 12, 3 by 8 or 4 by 6, the solutions of $xy = 24$. Here a longer side does not take a fixed amount off the other; it shrinks it by a share, so doubling the length halves the width. The steps are uneven and the solutions bend into a curve, the mark of a term of degree two.",
      },
    ],

    uses: [
      {
        title: "Making change",
        text: "How many ways can you pay 50 cents in nickels and dimes? With $x$ nickels and $y$ dimes, $5x + 10y = 50$. The answers (10, 0), (8, 1), (6, 2), (4, 3), (2, 4) and (0, 5) lie on one straight line, because each dime you add replaces exactly two nickels.",
        tags: ["money"],
        image: {
          src: coinsNickelsDimesImage,
          caption: "Ways to make 50 cents from nickels and dimes: every combination lies on one straight line, since each dime replaces two nickels.",
          alt: "A nickel and a dime labelled 5 and 10, beside a graph of six gold dots along a dashed gold straight line.",
        },
      },
      {
        title: "Edging for a garden bed",
        text: "With 12 m of edging for a rectangular bed, the length and width must satisfy $2x + 2y = 12$: 5 by 1, 4 by 2 and 3 by 3 all use it up, and they line up. Ask instead for a bed of area 8 m², $xy = 8$, and the shapes that work (8 by 1, 4 by 2, 2 by 4…) curve away instead.",
        tags: ["gardening"],
        image: {
          src: gardenBedEdgingShapesImage,
          caption: "Garden beds from 12 m of edging: the far corners of the 5 by 1, 4 by 2 and 3 by 3 beds line up, while beds of equal area curve away.",
          alt: "Three overlapping rectangular beds sharing a corner, their opposite corners on a dashed gold straight line, with a fainter dotted gold curve beside it.",
        },
      },
      {
        title: "Rise and going on a staircase",
        text: "UK building rules ask a staircase to keep twice the rise of a step plus its going, $2R + G$, between 550 and 700 mm, within separate limits on each, so every step suits a walking stride. Choose 600 mm and every pair on the line $2R + G = 600$ fits: rises of 170, 180 or 190 mm go with goings of 260, 240 or 220 mm. A joiner climbing 2.52 m in 14 equal steps has $R = 180$, and the line gives $G = 240$.",
        tags: ["carpentry", "building", "trade-tricks"],
        image: {
          src: stairRiseGoingImage,
          caption: "A staircase: every rise and going with 2R + G = 600 mm lies on one line, so choosing the rise fixes the going.",
          alt: "A side view of a wooden staircase climbing to a landing, with a handrail, one step's rise and going traced in dashed gold and labelled R and G, and 2R + G written above.",
        },
      },
    ],
  };
});
