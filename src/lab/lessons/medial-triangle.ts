// Joining the midpoints of a triangle's sides makes a triangle similar to the
// original with every side halved, so it holds a quarter of the area — and the
// three corner triangles left over are congruent to it. The finished figure
// pairs each midsegment with the side it halves, by colour and tick marks, and
// tints all four small triangles.

import { C, tint } from "../draw.ts";
import { dist, fmt, mid, triangleArea } from "../geo.ts";
import { agree, looseTriangle } from "../kit/areas.ts";
import { lesson, term } from "../scene.ts";
import meshSubdivisionImage from "../../images/mesh-subdivision.svg";
import triangleFieldFourPlotsImage from "../../images/triangle-field-four-plots.svg";

// Each side shares a colour with the midsegment parallel to it.
const SIDE_A = C.gold; // BC and EF
const SIDE_B = C.blue; // CA and FD
const SIDE_C = C.pink; // AB and DE

export default lesson((s) => {
  const [A, B, P] = looseTriangle(s);

  const midpoints = () => ({ D: mid(B, P), E: mid(P, A), F: mid(A, B) });

  return {
    idea: {
      title: "The midpoint triangle",
      text: "Joining the midpoints $D$, $E$ and $F$ cuts triangle $ABC$ into four smaller triangles. Each midsegment is half the side it runs beside, matched by colour: $EF = \\tfrac12 BC$, $FD = \\tfrac12 CA$ and $DE = \\tfrac12 AB$. So all four small triangles have the same three sides, half of those of $ABC$, and are congruent by SSS. The midpoint triangle $DEF$ is similar to $ABC$ with ratio $\\tfrac12$ and holds exactly a quarter of its area.",
    },

    likes: [
      {
        title: "Cutting a sandwich into four",
        text: "Cut a triangular sandwich along the three lines that join the middles of its edges and you get four small triangles. Each is a half-size copy of the whole, half as long in every direction, so each holds a quarter. The one in the middle looks different only because it is turned upside down.",
      },
      {
        title: "Shrinking a picture on a photocopier",
        text: "Set the copier to 50% and every edge of the picture comes out half as long. Yet the copy takes up only a quarter of the page, so four of them fit on one sheet: halving the lengths quarters the area, just as $k = \\tfrac12$ gives $[DEF] = \\tfrac14 [ABC]$.",
      },
    ],
    uses: [
      {
        title: "Smoother 3D models",
        text: "3D modelling programs and game engines often refine a surface made of triangles by splitting each triangle into four, joining the midpoints of its sides. Each new triangle is a quarter of the old one, so every round multiplies the count by 4. A sphere built this way from a 20-triangle starting shape goes 20, 80, 320, 1280 triangles as it gets rounder.",
        tags: ["game-design"],
        image: {
          src: meshSubdivisionImage,
          caption: "A 3D model being refined: joining the midpoints of each triangle's sides splits it into four, so each round multiplies the triangle count by 4.",
          alt: "A computer screen showing one triangle, then the same triangle split into 4, then into 16, with the midpoint triangle in dashed gold and the counts 1, 4 and 16 beneath.",
        },
      },
      {
        title: "Splitting a triangular plot four ways",
        text: "To divide a triangular field into four plots of exactly the same size and shape, you do not need to measure any angles or areas. Find the middle of each side with a tape measure, run fences between the three midpoints, and the four pieces are congruent.",
        tags: ["navigation"],
        image: {
          src: triangleFieldFourPlotsImage,
          caption: "A triangular field with fences run between the midpoints of its sides, giving four plots of exactly the same size and shape.",
          alt: "A triangular field divided by wooden fences joining the midpoints of its sides into four plots in green, tan, teal and purple, the outline and the middle triangle in dashed gold, with ticks marking each side's halves.",
        },
      },
    ],

    draw(g) {
      const { D, E, F } = midpoints();

      g.polygon([A, B, P], { fill: "rgba(255, 255, 255, 0.05)", term: "whole" });
      g.polygon([A, F, E], { fill: tint(SIDE_A, 0.3), stroke: null });
      g.polygon([F, B, D], { fill: tint(SIDE_B, 0.3), stroke: null });
      g.polygon([E, D, P], { fill: tint(SIDE_C, 0.3), stroke: null });
      g.polygon([D, E, F], { fill: tint(g.accent, 0.3), color: g.accent, term: "inner" });

      // Each side and the midsegment it is twice, in one colour; ticks mark the halves.
      g.ticks(A, F, 1, { color: SIDE_C });
      g.ticks(F, B, 1, { color: SIDE_C });
      g.ticks(A, E, 2, { color: SIDE_B });
      g.ticks(E, P, 2, { color: SIDE_B });
      g.ticks(B, D, 3, { color: SIDE_A });
      g.ticks(D, P, 3, { color: SIDE_A });
      g.segment(E, F, { color: SIDE_A });
      g.segment(B, P, { color: SIDE_A });
      g.segment(F, D, { color: SIDE_B });
      g.segment(P, A, { color: SIDE_B });
      g.segment(D, E, { color: SIDE_C });
      g.segment(A, B, { color: SIDE_C });
      g.along(F, E, fmt(dist(E, F), 2), { color: SIDE_A, offset: -14 });
      g.along(B, P, fmt(dist(B, P), 2), { color: SIDE_A, offset: -18 });
      g.along(D, F, fmt(dist(F, D), 2), { color: SIDE_B, offset: -14 });
      g.along(P, A, fmt(dist(P, A), 2), { color: SIDE_B, offset: -18 });
      g.along(E, D, fmt(dist(D, E), 2), { color: SIDE_C, offset: -14 });
      g.along(A, B, fmt(dist(A, B), 2), { color: SIDE_C, offset: -18 });

      g.point(D, { label: "D", color: g.accent });
      g.point(E, { label: "E", color: g.accent });
      g.point(F, { label: "F", color: g.accent });
    },

    readout() {
      const { D, E, F } = midpoints();
      const inner = triangleArea(D, E, F);
      const corners = [triangleArea(A, F, E), triangleArea(F, B, D), triangleArea(E, D, P)];
      const congruent = corners.every((c) => agree(c, inner));
      return [
        {
          label: "Midsegment and side",
          tex: `EF = ${fmt(dist(E, F), 2)},\\quad \\tfrac12 BC = ${fmt(dist(B, P) / 2, 2)}`,
        },
        { tex: `FD = ${fmt(dist(F, D), 2)},\\quad \\tfrac12 CA = ${fmt(dist(P, A) / 2, 2)}` },
        { tex: `DE = ${fmt(dist(D, E), 2)},\\quad \\tfrac12 AB = ${fmt(dist(A, B) / 2, 2)}` },
        {
          label: "Corner triangles",
          tex: `[AFE] = [FBD] = [EDC] = ${fmt(corners[0], 2)}`,
          tone: congruent ? "good" : "warn",
        },
      ];
    },

    key() {
      const { D, E, F } = midpoints();
      const whole = triangleArea(A, B, P);
      const inner = triangleArea(D, E, F);
      return {
        label: "Midpoint triangle over the whole",
        tex: `\\frac{[DEF]}{[ABC]} = \\frac{${term("inner", fmt(inner, 2))}}{${term("whole", fmt(whole, 2))}} = \\tfrac14`,
        tone: agree(inner, whole / 4) ? "good" : "warn",
      };
    },
  };
});
