// The area of a trapezoid is its median times its height. The finished figure
// cuts straight down from the midpoints X and Y of the legs and turns each
// corner outside the cuts half a turn about its midpoint: it lands in the gap
// above, leaving a rectangle as wide as the median and as tall as the trapezoid.

import { C, tint } from "../draw.ts";
import { clamp, dist, fmt, mid, polygonArea, rotateAbout, vec } from "../geo.ts";
import { GLASS } from "../kit/quadrilaterals.ts";
import { lesson, term } from "../scene.ts";
import drainageDitchImage from "../../images/drainage-ditch.svg";
import hippedRoofFaceImage from "../../images/hipped-roof-face.svg";
import streamOffsetStripsImage from "../../images/stream-offset-strips.svg";

const BASE_Y = -3.2;
const TOP_MIN = -0.6;
const TOP_MAX = 3.6;
const LEFT = -7.2;
const RIGHT = 7.2;
// The top base stays above the bottom one with at least this much overhang on
// each side, so the corners turned about X and Y stay outside the top base.
const OVERHANG = 0.7;
const MIN_TOP = 1.6;

const BASE = C.blue;
const MOVED = C.pink;

export default lesson((s) => {
  const D = s.point(-6.2, BASE_Y, { label: "D" });
  const Cc = s.point(6.6, BASE_Y, { label: "C" });
  const A = s.point(-3.2, 2.2, { label: "A" });
  const B = s.point(1.8, 2.2, { label: "B" });

  D.constrain = (p) => vec(clamp(p.x, LEFT, A.x - OVERHANG), BASE_Y);
  Cc.constrain = (p) => vec(clamp(p.x, B.x + OVERHANG, RIGHT), BASE_Y);
  // A and B share the top base, so lifting either one lifts the other with it.
  A.constrain = (p) => {
    B.y = clamp(p.y, TOP_MIN, TOP_MAX);
    return vec(clamp(p.x, D.x + OVERHANG, B.x - MIN_TOP), B.y);
  };
  B.constrain = (p) => {
    A.y = clamp(p.y, TOP_MIN, TOP_MAX);
    return vec(clamp(p.x, A.x + MIN_TOP, Cc.x - OVERHANG), A.y);
  };

  const measure = () => {
    const X = mid(A, D);
    const Y = mid(B, Cc);
    return {
      X,
      Y,
      E: vec(A.x, BASE_Y),
      F: vec(B.x, BASE_Y),
      W: vec(A.x, X.y),
      Z: vec(B.x, X.y),
      top: dist(A, B),
      bottom: dist(D, Cc),
      median: dist(X, Y),
      height: A.y - BASE_Y,
    };
  };

  return {
    idea: {
      title: "Area is median times height",
      text: "A trapezoid has the same area as a rectangle as wide as its median $XY$ and as tall as the trapezoid: $[ABCD] = XY \\cdot h = \\tfrac12(AB + DC)\\,h$. Cut straight down from $X$ and $Y$: the corner outside each cut, turned half a turn about the midpoint of its leg, lands exactly in the gap above the median, shown in pink. Nothing is added or lost, and what is left is the outlined rectangle.",
    },

    likes: [
      {
        title: "Levelling a sloping trough of sand",
        text: "Seen from the side, sand in a trough that slopes evenly from $10$ cm deep at one end to $30$ cm at the other is a trapezoid whose parallel sides are the two ends. Rake it level and the sand from the deep half fills the shallow half exactly, leaving it $20$ cm deep everywhere, the depth it had in the middle. That is this lesson: the area is the trough's length times the median.",
      },
    ],

    uses: [
      {
        title: "Digging a ditch",
        text: "A drainage ditch is often dug with sloping sides, say $1.2$ m wide at the top, $0.6$ m wide at the bottom and $1$ m deep. Its cross-section is a trapezoid of area $\\tfrac12(1.2 + 0.6) \\cdot 1 = 0.9$ square metres, so each metre of ditch means $0.9$ cubic metres of soil to dig out and carry away.",
        tags: ["building", "gardening"],
        image: {
          src: drainageDitchImage,
          caption: "A drainage ditch with sloping sides: its cross-section is a trapezoid, so its area gives the soil to dig out for each metre of ditch.",
          alt: "A cross-section of a ditch cut into soil with a little water at the bottom, outlined as a trapezoid marked 1.2 across the top, 0.6 across the bottom and 1 deep, with its midline dashed and a spoil heap and spade beside it.",
        },
      },
      {
        title: "Tiling a hipped roof",
        text: "On a hipped roof the two long faces are trapezoids: the eaves along the bottom, the ridge along the top. If the eaves are $10$ m long, the ridge $6$ m and the slope from eaves to ridge $4$ m, a roofer orders tiles for $\\tfrac12(10 + 6) \\cdot 4 = 32$ square metres on each face, before adding a margin for cuts.",
        tags: ["building"],
        image: {
          src: hippedRoofFaceImage,
          caption: "A hipped roof: each long face is a trapezoid between the eaves and the ridge, so the roofer orders tiles for its area.",
          alt: "A house with a red tiled hipped roof, its front face outlined as a trapezoid with the ridge marked 6, the eaves 10 and the slope 4, and its midline dashed.",
        },
      },
      {
        title: "Measuring an irregular plot",
        text: "To find the area of land along a curving stream, surveyors run a straight baseline and measure how far the stream is from it at regular intervals. Each strip between two measurements is close to a trapezoid, so a strip $10$ m wide with offsets of $6$ m and $8$ m counts as $10 \\cdot \\tfrac12(6 + 8) = 70$ square metres. This is called the trapezoidal rule.",
        tags: ["navigation"],
        image: {
          src: streamOffsetStripsImage,
          caption: "Land along a curving stream: offsets measured from a straight baseline cut it into strips that are close to trapezoids, which is the trapezoidal rule.",
          alt: "A green strip of land between a straight baseline and a winding blue stream, with one strip between two offsets of 6 and 8, 10 apart, outlined as a trapezoid.",
        },
      },
    ],

    draw(g) {
      const { X, Y, height } = measure();

      g.polygon([D, Cc, B, A], { fill: GLASS, color: C.dim, width: 2 });
      g.segment(A, B, { color: BASE });
      g.segment(D, Cc, { color: BASE });
      g.chevrons(A, B, 1, { color: BASE });
      g.chevrons(D, Cc, 1, { color: BASE });
      g.ticks(A, X, 1);
      g.ticks(X, D, 1);
      g.ticks(B, Y, 2);
      g.ticks(Y, Cc, 2);

      // The corner below the median outside X, turned about X, lands on the
      // matching gap above it (X is the midpoint of AD); likewise at Y.
      for (const [M, corner] of [[X, D], [Y, Cc]] as const) {
        const foot = vec(M.x, BASE_Y);
        g.polygon([corner, foot, M], { stroke: C.dim, width: 1.5, dash: [4, 4] });
        g.polygon(
          [corner, foot, M].map((p) => rotateAbout(p, M, Math.PI)),
          { fill: tint(MOVED, 0.3), stroke: MOVED, width: 2 },
        );
      }
      g.polygon([vec(X.x, BASE_Y), vec(Y.x, BASE_Y), vec(Y.x, A.y), vec(X.x, A.y)], {
        fill: tint(g.accent, 0.1),
        stroke: g.accent,
        width: 2.5,
        term: "area",
      });
      g.along(vec(Y.x, BASE_Y), vec(Y.x, A.y), `h = ${fmt(height)}`, { color: g.accent, offset: -16 });

      g.segment(X, Y, { color: g.accent, width: 4 });
      g.point(X, { color: g.accent });
      g.label(X, "X", { color: g.accent, dx: -16, dy: 12, bold: true });
      g.point(Y, { color: g.accent });
      g.label(Y, "Y", { color: g.accent, dx: 16, dy: 12, bold: true });
    },

    readout() {
      const m = measure();
      return [
        { label: "Bases", tex: `AB = ${fmt(m.top)},\\quad DC = ${fmt(m.bottom)}` },
        { label: "Median", tex: `XY = \\tfrac12(${fmt(m.top)} + ${fmt(m.bottom)}) = ${fmt(m.median, 2)}` },
        { label: "Height", tex: `h = ${fmt(m.height)}` },
        { label: "Area, measured", tex: `[ABCD] = ${fmt(polygonArea([D, Cc, B, A]), 2)}` },
      ];
    },

    key() {
      const m = measure();
      return {
        label: "Area of the trapezoid",
        tex: `XY \\cdot h = ${fmt(m.median, 2)} \\cdot ${fmt(m.height)} = ${term("area", fmt(m.median * m.height, 2))}`,
        tone: "good",
      };
    },
  };
});
