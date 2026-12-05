// Viviani's theorem: from any point inside an equilateral triangle, the three
// perpendicular distances to the sides add up to the altitude. Joining the
// point to the vertices cuts the triangle into three triangles on bases of
// length s, and comparing areas gives d₁ + d₂ + d₃ = h. The finished figure
// shades the three pieces and stands the three distances end to end beside
// the altitude. (The equilateral triangle's own altitude and area are the
// regular-hexagon lesson's business.)

import { C, tint } from "../draw.ts";
import { centroid, closestOnSegment, cross, dist, fmt, lerp, project, sub, triangleArea, vec, type Vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import alloyMixTriangleImage from "../../images/alloy-mix-triangle.svg";
import soilTextureTriangleImage from "../../images/soil-texture-triangle.svg";

const BASE_Y = -3.3;
const CENTER_X = -1.6;
const STACK_X = 5;
const ALTITUDE_X = 6.2;
const HALF_ROOT3 = Math.sqrt(3) / 2;
// How far the point is kept from the sides, so no distance shrinks to nothing.
const INSET = 0.35;

const TO_AB = C.gold;
const TO_BC = C.blue;
const TO_CA = C.pink;

export default lesson((s) => {
  const side = s.slider({ label: "s =", at: vec(-7.6, -4.3), width: 3.4, min: 5, max: 8, value: 7, step: 0.5, format: (v) => fmt(v) });

  /** Vertices A, B, C counter-clockwise, with AB as the base. */
  function triangle(): [Vec, Vec, Vec] {
    const half = side.value / 2;
    return [vec(CENTER_X - half, BASE_Y), vec(CENTER_X + half, BASE_Y), vec(CENTER_X, BASE_Y + side.value * HALF_ROOT3)];
  }

  const P = s.point(-0.6, -1.2, {
    label: "P",
    constrain: (p) => {
      const corners = triangle();
      const g = centroid(corners);
      const inradius = side.value * HALF_ROOT3 / 3;
      const [a, b, c] = corners.map((v) => lerp(g, v, (inradius - INSET) / inradius));
      const inside = cross(sub(b, a), sub(p, a)) >= 0 && cross(sub(c, b), sub(p, b)) >= 0 && cross(sub(a, c), sub(p, c)) >= 0;
      if (inside) return p;
      return [closestOnSegment(p, a, b), closestOnSegment(p, b, c), closestOnSegment(p, c, a)].reduce((best, q) =>
        dist(q, p) < dist(best, p) ? q : best,
      );
    },
  });

  function figure() {
    P.set(P); // the triangle may have shrunk around the point
    const [A, B, K] = triangle();
    const feet = [project(P, A, B), project(P, B, K), project(P, K, A)];
    return { A, B, K, feet, d: feet.map((foot) => dist(P, foot)), h: side.value * HALF_ROOT3 };
  }

  return {
    idea: {
      title: "Viviani's theorem",
      text: "From any point $P$ inside an equilateral triangle, the three perpendicular distances to the sides add up to the altitude: $d_1 + d_2 + d_3 = h$, as the stack on the right shows beside $h$. Joining $P$ to the corners cuts the triangle into three shaded pieces, each with a side of length $s$ as its base and one distance as its height. Together they fill the triangle, so $\\tfrac12 s d_1 + \\tfrac12 s d_2 + \\tfrac12 s d_3 = \\tfrac12 s h$, and since every side is the same $s$, it divides out.",
    },

    likes: [
      {
        title: "Cutting a triangular sandwich into three",
        text: "Pick any point inside a triangular sandwich and cut to the three corners. The three pieces always make up the whole sandwich. Each piece has one of the equal crust edges as its base, so their heights, the three distances, must always add up to the same total, the altitude.",
      },
      {
        title: "Pouring between three glasses",
        text: "Pour water back and forth between three glasses: one fills as another empties, but the total never changes. Moving $P$ is like that: step nearer one side and the distances to the others grow by exactly as much in total. The comparison stops at the shape: it only works because the triangle's sides are equal.",
      },
    ],
    uses: [
      {
        title: "Reading a soil texture triangle",
        text: "Soil scientists and gardeners classify soil with a triangle chart whose three sides stand for sand, silt and clay. A point's distances to the sides give the three percentages, and they always total $100\\%$ because the triangle is equilateral: they add to the altitude. A sample with $40\\%$ sand, $40\\%$ silt and $20\\%$ clay lands in the region called loam.",
        tags: ["gardening"],
        image: {
          src: soilTextureTriangleImage,
          caption: "A soil texture triangle: a sample's distances to the three sides give its sand, silt and clay, which always add to 100%.",
          alt: "A jar of soil settled into layers beside a gridded triangle chart; a gold point in the green loam patch has dashed gold perpendiculars to all three sides.",
        },
      },
      {
        title: "Mixing three ingredients",
        text: "Metallurgists and chemists plot mixtures of three ingredients, such as three metals in an alloy, on the same kind of equilateral triangle. Each corner is a pure ingredient, and any point inside is a mix whose three amounts add to the whole. Viviani's result is what makes every point a valid recipe.",
        tags: ["machines"],
        image: {
          src: alloyMixTriangleImage,
          caption: "Mixing an alloy from three metals: any point in the equilateral triangle is a recipe whose three amounts add to the whole.",
          alt: "A triangle chart with a metal ingot at each corner and a crucible of molten metal beside it; a pink point inside has dashed gold perpendiculars to the three sides.",
        },
      },
    ],

    draw(g) {
      const { A, B, K, feet, d, h } = figure();
      const colors = [TO_AB, TO_BC, TO_CA];
      const sides: [Vec, Vec][] = [[A, B], [B, K], [K, A]];

      g.polygon([A, B, K], { fill: "rgba(255, 255, 255, 0.05)" });

      sides.forEach(([u, v], i) => g.polygon([P, u, v], { fill: tint(colors[i], 0.16), stroke: null }));
      for (const v of [A, B, K]) g.segment(P, v, { color: C.ink, width: 2, dash: [5, 5] });
      sides.forEach(([u, v], i) => g.along(u, v, "s", { color: colors[i], offset: -15 }));

      feet.forEach((foot, i) => {
        const [u] = sides[i];
        g.segment(P, foot, { color: colors[i], width: 3.5, term: `d${i + 1}` });
        g.angle(P, foot, u, { color: colors[i], r: 13, width: 2 });
        g.along(P, foot, `d${"₁₂₃"[i]}`, { color: colors[i], offset: 14 });
      });

      // The three distances stood end to end, beside the altitude.
      const top = BASE_Y + h;
      g.segment(vec(CENTER_X, top), vec(ALTITUDE_X + 0.5, top), { color: C.faint, width: 1.5, dash: [4, 6] });
      g.segment(vec(STACK_X - 0.5, BASE_Y), vec(ALTITUDE_X + 0.5, BASE_Y), { color: C.dim, width: 2 });
      let y = BASE_Y;
      d.forEach((length, i) => {
        g.segment(vec(STACK_X, y), vec(STACK_X, y + length), { color: colors[i], width: 9 });
        g.label(vec(STACK_X, y + length / 2), `d${"₁₂₃"[i]}`, { color: colors[i], dx: -22, size: 14 });
        y += length;
      });
      g.segment(vec(ALTITUDE_X, BASE_Y), vec(ALTITUDE_X, top), { color: g.accent, width: 9, term: "h" });
      g.label(vec(ALTITUDE_X, BASE_Y + h / 2), "h", { color: g.accent, dx: 20, size: 14 });

      g.label(A, "A", { dx: -13, dy: -11 });
      g.label(B, "B", { dx: 13, dy: -11 });
      g.label(K, "C", { dy: 16 });
    },

    readout() {
      const { A, B, K, d, h } = figure();
      const pieces = triangleArea(P, A, B) + triangleArea(P, B, K) + triangleArea(P, K, A);
      return [
        {
          label: "The three distances",
          tex: `d_1 + d_2 + d_3 = ${term("d1", fmt(d[0], 2))} + ${term("d2", fmt(d[1], 2))} + ${term("d3", fmt(d[2], 2))}`,
        },
        { label: "Area, as three pieces", tex: `\\tfrac12 s(d_1 + d_2 + d_3) = ${fmt(pieces, 2)}` },
        { label: "Area, as one triangle", tex: `\\tfrac12 sh = ${fmt((side.value * h) / 2, 2)}`, tone: "good" },
      ];
    },

    key() {
      const { d, h } = figure();
      return {
        label: "The distances stack to the altitude",
        tex: `d_1 + d_2 + d_3 = h = ${term("h", fmt(h, 2))}`,
        tone: Math.abs(d[0] + d[1] + d[2] - h) < 1e-6 ? "good" : "warn",
      };
    },
  };
});
