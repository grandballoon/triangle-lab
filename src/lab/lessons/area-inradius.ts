// Area = r·s, inradius times semiperimeter. The finished figure joins the
// incentre to the three vertices, cutting the triangle into three shaded
// triangles whose bases are the sides a, b, c and whose heights, the radii to
// the sides, are all r. Read backwards the formula finds an
// inradius: r = Area / s, e.g. r = 3 for the 8-15-17 right triangle.

import { C, tint } from "../draw.ts";
import { dist, distToLine, fmt, inBox, incenter, lerp, project, triangleArea, vec } from "../geo.ts";
import { labelAway, ratio } from "../kit/triangles-measure.ts";
import { lesson, term } from "../scene.ts";
import cornerPondImage from "../../images/corner-pond.svg";
import roofDuctImage from "../../images/roof-duct.svg";

// Lengths are reported in units of half a stage unit, so that an 8-15-17
// triangle fits on the stage.
const PER_STAGE_UNIT = 2;

const ON_A = C.gold; // the piece standing on side a = BC
const ON_B = C.blue; // … on side b = CA
const ON_C = C.pink; // … on side c = AB

export default lesson((s) => {
  // A above, B lower right, C lower left: the boxes are disjoint and A's lies
  // above the others, so the triangle keeps its orientation and never flattens.
  const A = s.point(-1.5, 3.4, { label: "A", constrain: inBox(-6, 6, 0.8, 4.2) });
  const B = s.point(4.5, -2.6, { label: "B", constrain: inBox(1, 7, -4, -1.4) });
  const P = s.point(-5, -2.2, { label: "C", constrain: inBox(-7, -1, -4, -1.4) });
  s.button("8-15-17 triangle", () => {
    P.set(vec(-3.75, -2.2));
    B.set(vec(3.75, -2.2));
    A.set(vec(-3.75, 1.8));
  });

  const measure = () => {
    const I = incenter(A, B, P);
    const a = dist(B, P) * PER_STAGE_UNIT;
    const b = dist(P, A) * PER_STAGE_UNIT;
    const c = dist(A, B) * PER_STAGE_UNIT;
    return {
      I, a, b, c,
      s: (a + b + c) / 2,
      r: distToLine(I, B, P) * PER_STAGE_UNIT,
      area: triangleArea(A, B, P) * PER_STAGE_UNIT ** 2,
    };
  };

  return {
    idea: {
      title: "Inradius times semiperimeter",
      text: "A radius meets its tangent at a right angle, so the incentre $I$ stands at height exactly $r$ above every side. Joined to the corners, it cuts the triangle into three shaded pieces with bases $a$, $b$, $c$ and that same height, so the area is $\\frac12 ra + \\frac12 rb + \\frac12 rc = r \\cdot \\frac{a + b + c}{2} = rs$, with $s$ the semiperimeter. Read backwards, $r = [ABC]/s$: the 8-15-17 right triangle has area $\\frac12 \\cdot 8 \\cdot 15 = 60$ and $s = 20$, so its inradius is $3$.",
    },

    likes: [
      {
        title: "Cutting a triangular cake from the centre",
        text: "Cut a triangular cake from the middle point $I$ out to each corner. You get three slices, each with one side of the cake as its crust, and since $I$ is the same distance $r$ from every side, all three slices have the same height. So the whole cake is half of $r$ times the total length of crust.",
      },
      {
        title: "Standing the slices in a row",
        text: "Now stand those three slices on a counter with their crusts end to end. The crusts make a line $a + b + c$ long, and every tip is $r$ above it. Three triangles of the same height side by side have area $\\frac12 \\cdot r \\cdot (a + b + c)$, which is $rs$.",
      },
    ],

    uses: [
      {
        title: "The biggest pond in a corner garden",
        text: "A triangular garden has sides of 5, 12 and 13 metres, so it is right-angled with area $\\frac12 \\cdot 5 \\cdot 12 = 30$ square metres. Its semiperimeter is 15, so $r = 30 / 15 = 2$ metres. A round pond or trampoline any wider than 4 metres across will not fit inside.",
        tags: ["gardening", "home"],
        image: {
          src: cornerPondImage,
          caption: "A round pond in a 5-12-13 corner garden: the widest that fits is the inscribed circle, 2 metres in radius.",
          alt: "A right-angled grassy garden seen from above, sides labelled 5, 12 and 13, with a blue round pond touching all three fences; dashed gold radii run from the pond's centre to each fence.",
        },
      },
      {
        title: "A round duct in a roof space",
        text: "The space under a roof is 8 metres wide with sloping sides of 5 metres each, so it is 3 metres high and its area is $\\frac12 \\cdot 8 \\cdot 3 = 12$ square metres. The semiperimeter is 9, so the largest round duct that fits has radius $12 / 9 \\approx 1.33$ metres.",
        tags: ["building"],
        image: {
          src: roofDuctImage,
          caption: "A round duct in a loft: the widest that fits under the roof is the circle touching both slopes and the floor.",
          alt: "A house with a red pitched roof, a grey round duct filling the triangular loft space; dashed gold radii run from the duct's centre to the floor and to both roof slopes.",
        },
      },
    ],

    draw(g) {
      const { I, r } = measure();
      const pieces = [
        { p: B, q: P, name: "a", color: ON_A },
        { p: P, q: A, name: "b", color: ON_B },
        { p: A, q: B, name: "c", color: ON_C },
      ];

      for (const { p, q, color } of pieces) {
        g.polygon([p, q, I], { fill: tint(color, 0.2), stroke: null, term: "area", feature: "area" });
      }
      for (const v of [A, B, P]) g.segment(I, v, { color: C.ink, width: 2 });
      g.circle(I, r / PER_STAGE_UNIT, { color: g.accent, width: 2.5 });
      for (const { p, q, name, color } of pieces) {
        g.segment(p, q, { color, width: 4 });
        labelAway(g, lerp(p, q, 0.5), name, I, { color, px: 17, bold: false, size: 16 });
      }
      for (const { p, q, color } of pieces) {
        const touch = project(I, p, q);
        g.segment(I, touch, { color, width: 2.5, dash: [6, 4], term: "r" });
        g.angle(I, touch, p, { color, r: 11, width: 2 });
        g.along(I, touch, "r", { color, offset: 11, size: 14 });
      }
      g.point(I, { color: g.accent });
      g.label(I, "I", { color: g.accent, dy: 16, bold: true });
    },

    readout() {
      const { a, b, c, s: semi, r, area } = measure();
      return [
        { label: "Semiperimeter", tex: `s = \\tfrac12(${fmt(a)} + ${fmt(b)} + ${fmt(c)}) = ${fmt(semi, 2)}` },
        { label: "Inradius", tex: `r = ${term("r", fmt(r, 2))}` },
        {
          label: "Pieces $\\frac12 ra + \\frac12 rb + \\frac12 rc$",
          tex: `${fmt((r * a) / 2)} + ${fmt((r * b) / 2)} + ${fmt((r * c) / 2)} = ${fmt((r * (a + b + c)) / 2)}`,
          tone: "good",
        },
        {
          label: "Backwards",
          tex: `r = \\frac{[ABC]}{s} = \\frac{${fmt(area)}}{${fmt(semi, 2)}} = ${fmt(ratio(area, semi), 2)}`,
          tone: "good",
        },
      ];
    },

    key() {
      const { s: semi, r } = measure();
      return { label: "Inradius times semiperimeter", tex: `[ABC] = rs = ${term("area", fmt(r * semi))}`, tone: "good" };
    },
  };
});
