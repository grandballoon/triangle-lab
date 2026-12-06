// Area is half of base times altitude, so triangles with one of the two in
// common have areas in the ratio of the other. A point sliding along the base
// splits a triangle in the ratio of the pieces; an apex sliding along a
// parallel to the base keeps the area fixed; raising the parallel scales it
// against a fixed triangle PBC on the same base. The finished figure shows the
// split, the parallel, both altitudes and the reference triangle at once.

import { C, tint } from "../draw.ts";
import { centroid, clamp, dist, fmt, triangleArea, vec } from "../geo.ts";
import { agree } from "../kit/areas.ts";
import { lesson, term } from "../scene.ts";
import crookedFenceStraightenedImage from "../../images/crooked-fence-straightened.svg";
import fieldFenceRatioImage from "../../images/field-fence-ratio.svg";

const BASE_Y = -2.6;
const B = vec(-5, BASE_Y);
const K = vec(5, BASE_Y); // the corner labelled C

// A fixed triangle on the same base, to compare altitudes against.
const REFERENCE_HEIGHT = 2.5;
const P = vec(-3.4, BASE_Y + REFERENCE_HEIGHT);

const LEFT = C.blue;
const RIGHT = C.pink;
const HEIGHT = C.gold;
const REFERENCE = C.violet;

export default lesson((s) => {
  const altitude = s.slider({ label: "h =", at: { x: -7.6, y: -4.3 }, width: 4, min: 1.5, max: 6.4, value: 5, step: 0.1 });
  const D = s.point(-1, BASE_Y, {
    label: "D",
    constrain: (p) => vec(clamp(p.x, B.x + 1, K.x - 1), BASE_Y),
  });
  // A rides the line parallel to the base at the slider's height.
  const A = s.point(1.6, BASE_Y + altitude.value, {
    label: "A",
    constrain: (p) => vec(clamp(p.x, -6.5, 6.5), BASE_Y + altitude.value),
  });

  /** A, put back on its line after the slider has moved the line. */
  const apex = () => {
    A.set(A);
    return A;
  };

  return {
    idea: {
      title: "Same base, same altitude",
      text: "A triangle's area is $\\tfrac12 \\cdot \\text{base} \\cdot \\text{altitude}$, so triangles that share one of the two have areas in the ratio of the other. Triangles $ABD$ and $ADC$ share the gold altitude $h$ from $A$, so their areas are in the ratio $BD : DC$ of their bases. Every point of the dashed line parallel to $BC$ is the same height $h$ above it, so $[ABC]$ is the same wherever $A$ sits on that line. Triangle $PBC$ shares the base $BC$ instead, so $[ABC] : [PBC] = h : h_0$.",
    },

    likes: [
      {
        title: "Leaning a stack of paper",
        text: "Push the top of a neat stack of paper sideways and it leans, but it is still the same sheets and the same height. Think of the triangle as thin strips lying parallel to the base: sliding $A$ along its line shifts each strip sideways without changing its length, so the area stays $\\tfrac12 \\cdot BC \\cdot h$.",
      },
      {
        title: "Cutting a slice from the tip",
        text: "Cut a triangular tray bake from its top corner straight down to the bottom edge. Both pieces rise to the same corner, so they have the same height, and their sizes go only by how much of the bottom edge each one gets. Cut a third of the way along and you have a third and two thirds.",
      },
    ],
    uses: [
      {
        title: "Sharing a field fairly",
        text: "Two buyers want parts of a triangular field that both reach the corner at the gate. A straight fence from that corner to the far side splits the area in the same ratio as it splits the far side. To give one buyer twice as much as the other, put the fence two thirds of the way along.",
        tags: ["navigation"],
        image: {
          src: fieldFenceRatioImage,
          caption: "A triangular field with a fence from the gate corner two thirds of the way along the far side, so one buyer gets twice the area of the other.",
          alt: "A triangular field with a red gate at its top corner and a wooden fence from there to the far side, which is ticked into thirds; the larger plot is marked 2 and the smaller 1, with the outline and fence in dashed gold.",
        },
      },
      {
        title: "Straightening a crooked fence",
        text: "A fence between two fields runs from $A$ to a bend at $P$ and on to $B$ on a road. To replace it with one straight fence from $A$, surveyors draw a line through $P$ parallel to $AB$; where it meets the road is the new corner $Q$. Triangles $ABP$ and $ABQ$ share the base $AB$ and have the same altitude, so they have equal areas, and each owner keeps exactly as much land as before.",
        tags: ["navigation", "trade-tricks"],
        image: {
          src: crookedFenceStraightenedImage,
          caption: "A crooked fence from A through P to B is replaced by a straight one from A to Q, found by drawing through P parallel to AB, so each field keeps the same area.",
          alt: "Two fields above a road, an old dotted fence bending at P, a new straight wooden fence from A down to Q on the road, and in dashed gold the line AB, the parallel line through P and the triangles ABP and ABQ.",
        },
      },
    ],

    draw(g) {
      const a = apex();
      const foot = vec(a.x, BASE_Y);
      const pFoot = vec(P.x, BASE_Y);

      g.polygon([P, B, K], { color: REFERENCE, width: 2, dash: [3, 6] });
      g.segment(P, pFoot, { color: REFERENCE, width: 2, dash: [6, 5] });
      g.point(P, { color: REFERENCE });
      g.label(P, "P", { color: REFERENCE, dx: -14, dy: 12, bold: true });
      g.label(vec(P.x, BASE_Y + REFERENCE_HEIGHT / 2), `h₀ = ${fmt(REFERENCE_HEIGHT)}`, {
        color: REFERENCE,
        size: 14,
        align: "right",
        dx: -8,
      });

      g.polygon([a, B, D], { fill: tint(LEFT, 0.25), stroke: null });
      g.polygon([a, D, K], { fill: tint(RIGHT, 0.25), stroke: null });
      g.polygon([a, B, K], {});
      g.segment(a, D, { width: 2.5 });
      // The two pieces of the base: the marks the key ratio lights.
      g.segment(B, D, { color: LEFT, width: 4, term: "split" });
      g.segment(D, K, { color: RIGHT, width: 4, term: "split" });
      g.along(B, D, `BD = ${fmt(dist(B, D))}`, { color: LEFT, offset: -16 });
      g.along(D, K, `DC = ${fmt(dist(D, K))}`, { color: RIGHT, offset: -16 });
      g.label(centroid([a, B, D]), fmt(triangleArea(a, B, D)), { color: LEFT, bold: true });
      g.label(centroid([a, D, K]), fmt(triangleArea(a, D, K)), { color: RIGHT, bold: true });
      g.label(B, "B", { dx: -16, dy: -4, bold: true });
      g.label(K, "C", { dx: 16, dy: -4, bold: true });

      // The line A slides along, parallel to the base.
      const rail = { color: C.dim, width: 2, dash: [8, 6] };
      g.line(a, vec(a.x + 1, a.y), rail);
      g.chevrons(vec(5.6, a.y), vec(7, a.y), 1, { color: rail.color });
      g.chevrons(vec(5.6, BASE_Y), vec(7, BASE_Y), 1, { color: rail.color });
      g.segment(K, vec(7.6, BASE_Y), { color: C.dim, width: 2, dash: [8, 6] });
      g.segment(vec(-7.6, BASE_Y), B, { color: C.dim, width: 2, dash: [8, 6] });

      g.segment(a, foot, { color: HEIGHT, width: 2.5, dash: [6, 5] });
      g.angle(a, foot, vec(foot.x + 1, BASE_Y), { color: HEIGHT, r: 14, width: 2 });
      g.label(vec(a.x, BASE_Y + altitude.value * 0.62), `h = ${fmt(altitude.value)}`, {
        color: HEIGHT,
        size: 14,
        align: "left",
        dx: 8,
      });
    },

    readout() {
      const a = apex();
      const h = altitude.value;
      const whole = triangleArea(a, B, K);
      const reference = triangleArea(P, B, K);
      return [
        { label: "Pieces of the base", tex: `BD = ${fmt(dist(B, D))},\\quad DC = ${fmt(dist(D, K))}` },
        { label: "Areas on them", tex: `[ABD] = ${fmt(triangleArea(a, B, D), 2)},\\quad [ADC] = ${fmt(triangleArea(a, D, K), 2)}` },
        {
          label: "Whole triangle",
          tex: `[ABC] = \\tfrac12 (${fmt(dist(B, K))})(${fmt(h)}) = ${fmt(whole, 2)}`,
        },
        {
          label: "Against triangle PBC",
          tex: `\\frac{[ABC]}{[PBC]} = ${fmt(whole / reference, 3)},\\quad \\frac{h}{h_0} = ${fmt(h / REFERENCE_HEIGHT, 3)}`,
          tone: agree(whole / reference, h / REFERENCE_HEIGHT) ? "good" : "warn",
        },
      ];
    },

    key() {
      const a = apex();
      const bd = dist(B, D);
      const dc = dist(D, K);
      const areas = triangleArea(a, B, D) / triangleArea(a, D, K);
      return {
        label: "Same altitude: areas in the ratio of the bases",
        tex: `\\frac{[ABD]}{[ADC]} = \\frac{BD}{DC} = ${term("split", fmt(bd / dc, 3))}`,
        tone: agree(areas, bd / dc) ? "good" : "warn",
      };
    },
  };
});
