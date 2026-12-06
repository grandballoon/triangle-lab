// Beyond quadratics. A polynomial of degree n with roots r₁ … rₙ is
// (x − r₁)…(x − rₙ), one factor for each root, and it is zero exactly there.
// Multiplying out puts the roots' sum, the sums of their products, and their
// product into the coefficients. The finished figure is the curve through
// its roots, of degree 2, 3 or 4.

import { C } from "../draw.ts";
import { clamp, fmt } from "../geo.ts";
import { axes, fromRoots, onStage, plot, texPolynomial, type Graph } from "../kit/algebra.ts";
import { lesson, type Handle } from "../scene.ts";
import cardOpenBoxImage from "../../images/card-open-box.svg";
import hullBattenCurveImage from "../../images/hull-batten-curve.svg";

const ROOT = C.gold;
const DEGREES = ["2", "3", "4"] as const;
/** The vertical axis is squeezed more for higher degrees, whose values grow faster. */
const SQUEEZE: Record<(typeof DEGREES)[number], number> = { "2": 2, "3": 8, "4": 30 };

/** `(x - 3)`, `(x + 2)`, or `x` for a root at 0. */
const factor = (r: number): string => (r === 0 ? "x" : `(x ${r > 0 ? "-" : "+"} ${fmt(Math.abs(r))})`);

export default lesson((s) => {
  const degree = s.choice("Degree", DEGREES, "3");
  const onAxis = (p: { x: number; y: number }) => ({ x: clamp(Math.round(p.x), -7, 7), y: 0 });
  const handles: Handle[] = [-4, -1, 2, 5].map((x, i) =>
    s.point(x, 0, { label: `r${"₁₂₃₄"[i]}`, color: ROOT, constrain: onAxis }),
  );

  const n = (): number => Number(degree.value);
  const roots = (): number[] => handles.slice(0, n()).map((h) => h.x);
  const graph = (): Graph => ({ origin: { x: 0, y: 0 }, unit: { x: 1, y: SQUEEZE[degree.value] } });
  const value = (x: number): number => roots().reduce((p, r) => p * (x - r), 1);

  return {
    idea: {
      title: "One factor for each root",
      text: "The curve is the product $(x - r_1)(x - r_2)\\cdots$, one factor for each root, and a product is zero only when a factor is, so it meets the axis at the roots and nowhere else. At each root it changes sign and between neighbouring roots it turns back, except where two roots coincide: there it touches the axis and turns away, as a perfect square does. Multiplied out, the roots' sum and product sit in the coefficients with alternating signs, as they do for a quadratic.",
    },

    draw(g) {
      handles.forEach((h, i) => {
        h.hidden = i >= n();
        h.enabled = i < n();
      });
      const gr = graph();
      axes(g, gr, { xName: "x" });
      plot(g, gr, value, { color: g.accent });
      for (const r of roots()) g.label(onStage(gr, { x: r, y: 0 }), fmt(r), { color: ROOT, size: 13, dy: -26 });
    },

    readout() {
      const rs = roots();
      const coefficients = fromRoots(rs);
      const last = coefficients[coefficients.length - 1];
      return [
        { label: "Factored", tex: rs.map(factor).join("") },
        { label: "Multiplied out", tex: texPolynomial(coefficients) },
        {
          label: "Sum of the roots",
          tex: `${rs.map((r) => fmt(r)).join(" + ").replace(/\+ -/g, "- ")} = ${fmt(-coefficients[1])} = -(${fmt(coefficients[1])})`,
        },
        {
          label: "Product of the roots",
          tex: `${rs.map((r) => (r < 0 ? `(${fmt(r)})` : fmt(r))).join(" \\cdot ")} = ${fmt((rs.length % 2 === 0 ? 1 : -1) * last)} = ${rs.length % 2 === 0 ? "" : "-"}(${fmt(last)})`,
        },
      ];
    },

    likes: [
      {
        title: "A winding road beside a river",
        text: "Picture the curve as a winding road and the axis as a river. Each time the road crosses the river is a root, and between two crossings it must turn back; where it only touches the bank and turns away, two roots have met.",
      },
    ],

    uses: [
      {
        title: "An open box from a sheet of card",
        text: "Cut an $x$ cm square from each corner of a 30 by 20 cm sheet and fold up the sides: the box holds $V = x(30 - 2x)(20 - 2x)$ cm³. This cubic's roots, 0, 10 and 15, are where there is no box at all, so only cuts between 0 and 10 cm make one, and the biggest box lies between those roots.",
        tags: ["home"],
        image: {
          src: cardOpenBoxImage,
          caption: "An open box folded from a 30 by 20 cm card: the corner cut x must lie between the cubic's roots 0 and 10 for there to be a box at all.",
          alt: "A flat card marked 30 and 20 with dashed squares of side x at its corners and fold lines, and an arrow to the folded open box of height x.",
        },
      },
      {
        title: "Smooth curves in design",
        text: "Fonts, car bodies and the paths in drawing software are built from cubic curves, because a cubic can bend one way and then the other. Boatbuilders fairing a hull bend a thin, flexible strip of wood through marked points, and it settles into much the same shape: a chain of cubic pieces.",
        tags: ["computing", "art", "machines"],
        image: {
          src: hullBattenCurveImage,
          caption: "A boatbuilder's batten bent through marked points: the thin wood strip settles into a smooth S-shaped cubic curve.",
          alt: "A wooden strip bent in an S-curve through five pins on a gridded lofting floor, traced by a dashed curve, with a small boat hull above.",
        },
      },
    ],
  };
});
