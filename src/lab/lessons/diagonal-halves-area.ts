// When one diagonal of a quadrilateral passes through the midpoint of the
// other, it cuts the quadrilateral into two triangles of equal area. The
// finished figure drops the altitudes BY and DZ to the diagonal AC: the right
// triangles BYX and DZX are congruent, so the two triangles on AC have equal
// altitudes over the same base.

import { C, tint } from "../draw.ts";
import { centroid, clamp, dist, dot, fmt, inBox, lerp, project, sub, triangleArea, vec, type Vec } from "../geo.ts";
import { agree } from "../kit/areas.ts";
import { lesson } from "../scene.ts";
import plotDiagonalHalvesImage from "../../images/plot-diagonal-halves.svg";

const UPPER = C.blue; // triangle ACB
const LOWER = C.pink; // triangle ACD
const HEIGHT = C.gold;
const VERTICAL = C.green;

const DASH = [6, 5];

export default lesson((s) => {
  // Diagonal AC passes through the midpoint X of BD: B is free above the
  // diagonal and D is its reflection in X. The diagonal is kept shallow enough
  // that its line never climbs to B's lowest height.
  const A = s.point(-5.6, -0.4, { label: "A", constrain: inBox(-7, -2.5, -0.6, 0.4) });
  const K = s.point(5.6, 0.2, { label: "C", constrain: inBox(2.5, 7, -0.6, 0.4) });
  const X = s.point(-0.6, 0, {
    label: "X",
    color: C.ink,
    constrain: (p) => {
      const along = sub(K, A);
      return lerp(A, K, clamp(dot(sub(p, A), along) / dot(along, along), 0.2, 0.8));
    },
  });
  // The limits that depend on X keep the mirrored corner D on the stage.
  const B = s.point(1.2, 3.2, {
    label: "B",
    constrain: (p) =>
      vec(clamp(p.x, Math.max(-7, 2 * X.x - 7), Math.min(7, 2 * X.x + 7)), clamp(p.y, 1.8, Math.min(4.2, 2 * X.y + 4.4))),
  });

  /** The figure, with X and B re-settled after A or C has moved. */
  function figure(): { D: Vec; Y: Vec; Z: Vec } {
    X.set(X);
    B.set(B);
    const D = vec(2 * X.x - B.x, 2 * X.y - B.y);
    return { D, Y: project(B, A, K), Z: project(D, A, K) };
  }

  return {
    idea: {
      title: "A diagonal through a midpoint",
      text: "Diagonal $AC$ passes through $X$, the midpoint of the other diagonal $BD$, and that is enough to cut quadrilateral $ABCD$ into two triangles of equal area, $[ACB] = [ACD]$. The gold altitudes $BY$ and $DZ$ to line $AC$ make right triangles $BYX$ and $DZX$, with equal vertical angles at $X$ and equal hypotenuses $BX = XD$, so they are congruent and $BY = DZ$. The two triangles share the base $AC$ and have equal altitudes, so their areas match.",
    },

    likes: [
      {
        title: "A see-saw pivoting at its middle",
        text: "When a see-saw pivots at its middle, one end rises exactly as far above the pivot as the other dips below it. $BD$ is the plank and $X$ its middle, so $B$ and $D$ are equally far from any line through $X$, such as $AC$: equal altitudes, equal areas.",
      },
    ],
    uses: [
      {
        title: "Halving a four-sided plot",
        text: "To split a four-sided garden plot into two equal halves, stretch a string along one diagonal $BD$ and mark its middle $X$. A fence from corner $A$ to $X$ and on to corner $C$ halves the plot: each of the triangles $ABD$ and $CBD$ is halved by the line to the middle of its side. When $X$ happens to lie on the other diagonal, the fence runs straight from $A$ to $C$.",
        tags: ["gardening", "trade-tricks"],
        image: {
          src: plotDiagonalHalvesImage,
          caption: "A string along diagonal BD marks its middle X, and a fence from A to X to C cuts the plot into two halves of equal area.",
          alt: "A green four-sided plot with corners A, B, C and D, a dashed white string from B to D with its midpoint X in gold, a wooden fence from A to X to C, and the half on the B side shaded gold.",
        },
      },
    ],

    draw(g) {
      const { D, Y, Z } = figure();
      g.polygon([A, K, B], { fill: tint(UPPER, 0.25), stroke: null });
      g.polygon([A, K, D], { fill: tint(LOWER, 0.25), stroke: null });

      g.polygon([B, Y, X], { fill: tint(HEIGHT, 0.3), stroke: null });
      g.polygon([D, Z, X], { fill: tint(HEIGHT, 0.3), stroke: null });
      // The diagonal's line, extended as far as the feet of the altitudes.
      g.segment(Y, Z, { color: C.dim, width: 1.5, dash: DASH });
      g.segment(A, Y, { color: C.dim, width: 1.5, dash: DASH });
      g.segment(K, Z, { color: C.dim, width: 1.5, dash: DASH });
      g.segment(B, Y, { color: HEIGHT, width: 2.5, dash: DASH });
      g.segment(D, Z, { color: HEIGHT, width: 2.5, dash: DASH });
      // When B stands directly over X the right triangles collapse onto the altitudes.
      if (dist(X, Y) > 0.25) {
        g.angle(B, Y, X, { color: HEIGHT, r: 12, width: 1.5 });
        g.angle(D, Z, X, { color: HEIGHT, r: 12, width: 1.5 });
        g.angle(B, X, Y, { color: VERTICAL, fill: true, r: 22 });
        g.angle(D, X, Z, { color: VERTICAL, fill: true, r: 22 });
      }
      g.point(Y, { label: "Y", color: HEIGHT });
      g.point(Z, { label: "Z", color: HEIGHT });

      g.polygon([A, B, K, D], {});
      g.segment(A, K, { color: g.accent });
      g.segment(B, D, { width: 2.5 });
      g.ticks(B, X, 2);
      g.ticks(X, D, 2);
      g.point(D);
      g.label(D, "D", { dx: 16, dy: -16, bold: true });
      g.label(centroid([A, K, B]), fmt(triangleArea(A, K, B)), { color: UPPER, bold: true, dy: 26 });
      g.label(centroid([A, K, D]), fmt(triangleArea(A, K, D)), { color: LOWER, bold: true, dy: -26 });
    },

    readout() {
      const { D, Y, Z } = figure();
      const ac = dist(A, K);
      const by = dist(B, Y);
      const dz = dist(D, Z);
      const upper = triangleArea(A, K, B);
      const lower = triangleArea(A, K, D);
      const halves = agree(upper, lower) ? "good" : "warn";
      return [
        { label: "Bisected diagonal", tex: `BX = ${fmt(dist(B, X), 2)},\\quad XD = ${fmt(dist(X, D), 2)}` },
        {
          label: "Altitudes to AC",
          tex: `BY = ${fmt(by, 2)},\\quad DZ = ${fmt(dz, 2)}`,
          tone: agree(by, dz) ? "good" : "warn",
        },
        { label: "Above the diagonal", tex: `[ACB] = \\tfrac12 (${fmt(ac, 2)})(${fmt(by, 2)}) = ${fmt(upper, 2)}`, tone: halves },
        { label: "Below the diagonal", tex: `[ACD] = \\tfrac12 (${fmt(ac, 2)})(${fmt(dz, 2)}) = ${fmt(lower, 2)}`, tone: halves },
      ];
    },
  };
});
