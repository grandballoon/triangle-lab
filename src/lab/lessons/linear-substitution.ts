// Solving two linear equations by substitution. A pair (x, y) solves both
// when it lies on both lines, at their crossing. Solving the first equation
// for x describes every point of the first line by its y alone — the dots
// along it sit at whole-number heights — and putting that into the second
// equation leaves one equation in y. The finished figure marks its answer,
// the crossing's height, with a gold line across to the y-axis.

import { C } from "../draw.ts";
import { fmt } from "../geo.ts";
import { lineText, lineThrough, meet, type Line } from "../kit/algebra.ts";
import { keepApart, lattice, pair, plane, texPoint, texRatio, texSum } from "../kit/coordinates.ts";
import { lesson, type Readout } from "../scene.ts";
import fertiliserBagsMixImage from "../../images/fertiliser-bags-mix.svg";
import pottingSoilMixImage from "../../images/potting-soil-mix.svg";
import raisedBedBoardsImage from "../../images/raised-bed-boards.svg";

const FIRST = C.cyan;
const SECOND = C.orange;
const ANSWER = C.gold;

/**
 * The first equation solved for one variable: x when it has an x term, else
 * y. `other` is the variable left free.
 */
interface Isolated {
  solved: "x" | "y";
  other: "x" | "y";
  /** The solved variable as LaTeX in terms of the other. */
  tex: string;
}

function isolate(l: Line): Isolated {
  const [solved, other, k, m] = l.A !== 0 ? (["x", "y", l.A, l.B] as const) : (["y", "x", l.B, l.A] as const);
  // k·solved + m·other = C, so solved = (C − m·other) / k.
  const top = texSum([
    [l.C, ""],
    [-m, other],
  ]);
  return { solved, other, tex: `${solved} = ${k === 1 ? top : k === -1 ? `-(${top})` : `\\frac{${top}}{${fmt(k)}}`}` };
}

export default lesson((s) => {
  const P1 = s.point(3, 0, { color: FIRST });
  const Q1 = s.point(0, 3, { color: FIRST });
  const P2 = s.point(1, 0, { color: SECOND });
  const Q2 = s.point(4, 3, { color: SECOND });
  keepApart(P1, Q1, lattice);
  keepApart(P2, Q2, lattice);

  const first = (): Line => lineThrough(P1, Q1);
  const second = (): Line => lineThrough(P2, Q2);

  return {
    idea: {
      title: "One unknown at a time",
      text: "A pair $(x, y)$ solves both equations when it lies on both lines, at their crossing. Solving the first equation for $x$ describes every point of the first line by its $y$ alone, as the dots along it at each whole-number height show. Putting that expression in place of $x$ in the second equation leaves one equation in $y$, and its answer is the crossing's height, marked by the gold line to the $y$-axis; the expression for $x$ then gives the rest of the pair.",
    },

    draw(g) {
      const l1 = first();
      const l2 = second();
      const meeting = meet(l1, l2);

      plane(g);
      g.line(P2, Q2, { color: SECOND });
      g.line(P1, Q1, { color: FIRST });
      // The first line read by its height: one point for each whole y.
      if (l1.A !== 0) {
        for (let y = -4; y <= 4; y++) {
          const x = (l1.C - l1.B * y) / l1.A;
          if (Math.abs(x) <= 7.5) g.point({ x, y }, { color: FIRST, r: 4 });
        }
      }
      if (meeting.kind === "point") {
        const p = meeting.at;
        if (Math.abs(p.x) <= 8 && Math.abs(p.y) <= 5) {
          g.segment(p, { x: 0, y: p.y }, { color: ANSWER, width: 2, dash: [5, 5] });
          g.point({ x: 0, y: p.y }, { color: ANSWER, r: 5 });
        }
        g.point(p, { color: ANSWER, r: 8 });
        g.label(p, pair(p, 2), { color: ANSWER, size: 14, bold: true, dx: -14, dy: -20, align: "right" });
      }
      g.label({ x: -7.7, y: 4.5 }, `first: ${lineText(l1)}`, { color: FIRST, size: 17, bold: true, align: "left" });
      g.label({ x: -7.7, y: 3.9 }, `second: ${lineText(l2)}`, { color: SECOND, size: 17, bold: true, align: "left" });
    },

    readout() {
      const l1 = first();
      const l2 = second();
      const iso = isolate(l1);
      const meeting = meet(l1, l2);
      const solvedRow: Readout = { label: `First, solved for ${iso.solved}`, tex: iso.tex };

      // The second equation with the first's expression put in for iso.solved.
      const [cs, co] = iso.solved === "x" ? [l2.A, l2.B] : [l2.B, l2.A];
      const expr = iso.tex.slice(iso.tex.indexOf("=") + 2);
      const lead = cs === 1 ? "" : cs === -1 ? "-" : fmt(cs);
      const rest = co === 0 ? "" : ` ${co < 0 ? "-" : "+"} ${texSum([[Math.abs(co), iso.other]])}`;
      const substitutedRow: Readout = { label: `Second, in ${iso.other} alone`, tex: `${lead}\\left(${expr}\\right)${rest} = ${fmt(l2.C)}` };

      // Multiplying the substituted equation through by the first's
      // coefficient of iso.solved leaves det·other = rhs.
      const det = l1.A * l2.B - l2.A * l1.B;
      const [k, rhs] = iso.solved === "x" ? [det, l1.A * l2.C - l2.A * l1.C] : [-det, l1.B * l2.C - l2.B * l1.C];
      if (meeting.kind !== "point") {
        return [
          solvedRow,
          substitutedRow,
          meeting.kind === "same"
            ? { label: "The same line", tex: "0 = 0:\\ \\text{every point of the line works}", tone: "good" }
            : { label: "Parallel lines", tex: `0 = ${fmt(rhs)}:\\ \\text{no pair works}`, tone: "warn" },
        ];
      }
      const p = meeting.at;
      return [
        solvedRow,
        substitutedRow,
        { label: `Solve for ${iso.other}`, tex: `${texSum([[k, iso.other]])} = ${fmt(rhs)} \;\\Rightarrow\; ${iso.other} = ${texRatio(rhs, k)}` },
        { label: "Solution", tex: texPoint(p, 2), tone: "good" },
      ];
    },

    likes: [
      {
        title: "Walking a footpath to a road",
        text: "You are on a footpath and want the spot where it crosses a road. While you stay on the path, your position is told by how far along you are: one number instead of two. Solving the first equation for $x$ puts you on its path, described by $y$ alone, and substituting into the second asks how far along to walk before the road's condition holds too.",
      },
      {
        title: "A recipe in proportions",
        text: "A recipe asks for twice as much flour as sugar, and 600 g of the two together. Rather than juggle two unknowns, read the flour as “two sugars”: then three sugars weigh 600 g, so the sugar is 200 g. Going back to the first rule gives the flour, 400 g, just as the expression for $x$ does once $y$ is known.",
      },
    ],

    uses: [
      {
        title: "Boards for a raised bed",
        text: "You want a rectangular raised bed whose long sides are 40 cm longer than its short ones, from 240 cm of board in all. So $\\ell = s + 40$ and $2\\ell + 2s = 240$. Substituting the first into the second gives $2(s + 40) + 2s = 240$: the short sides are 40 cm and the long ones 80 cm.",
        tags: ["gardening", "carpentry"],
        image: {
          src: raisedBedBoardsImage,
          caption: "A raised bed from 240 cm of board, its long sides 40 cm longer than its short ones: 80 cm by 40 cm.",
          alt: "Top view of a wooden raised bed with plants, outlined in dashed gold and marked 80 and 40.",
        },
      },
      {
        title: "Mixing potting soil",
        text: "A houseplant wants soil that is 30% perlite, and you have bags that are 50% and 20% perlite. For 10 litres, $x + y = 10$ and $0.5x + 0.2y = 3$. Putting $x = 10 - y$ into the second gives $5 - 0.3y = 3$: about 6.7 litres from the 20% bag and 3.3 from the 50% one.",
        tags: ["gardening"],
        image: {
          src: pottingSoilMixImage,
          caption: "Ten litres of 30% perlite soil mixed from two bags: about 3.3 litres of the 50% mix and 6.7 of the 20% one.",
          alt: "Bags marked 50% and 20% pouring into a pot, labelled 3.3 and 6.7, with a gold bar below split in that ratio.",
        },
      },
      {
        title: "Feeding a vegetable bed",
        text: "Suppose a soil test says a bed needs 35 g of nitrogen and 60 g of potash, and the shed holds Growmore, which is 7% each of nitrogen, phosphate and potash, and sulphate of potash, which is 50% potash and no nitrogen. With $x$ g of Growmore and $y$ g of sulphate, $0.07x = 35$ and $0.07x + 0.5y = 60$. The first gives $x = 500$, and substituting it into the second leaves $35 + 0.5y = 60$, so $y = 50$ g.",
        tags: ["gardening"],
        image: {
          src: fertiliserBagsMixImage,
          caption: "Two fertilisers for one bed: the nitrogen fixes the Growmore, and substituting it into the potash equation gives the sulphate of potash.",
          alt: "A green sack labelled 7-7-7 and a blue sack labelled 0-0-50 beside a vegetable bed, with dashed gold arcs from each sack to the bed marked 500 g and 50 g.",
        },
      },
    ],
  };
});
