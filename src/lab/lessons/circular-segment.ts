// The circular segment: the region between a chord AB and its arc. It is the
// sector AOB with triangle AOB taken off, ½r²θ − ½r² sin θ, or, once the arc
// passes a half turn and the centre falls inside the segment, with the
// triangle put on instead.

import { C, tint } from "../draw.ts";
import { angleOf, clamp, fmt, onSegment, polar, sub, TAU, toDeg, vec, wrapAngle } from "../geo.ts";
import { arcPoints } from "../kit/circles.ts";
import { lesson, term } from "../scene.ts";
import oilTankSegmentImage from "../../images/oil-tank-segment.svg";

const O = vec(0, 0.4);
const R_MIN = 1.6;
const R_MAX = 3.5;
const MIN_ARC = 0.2; // radians: the arc is never empty and never the whole circle
const SECTOR = C.gold;
const TRIANGLE = C.blue;
const SEGMENT = C.pink;

export default lesson((s) => {
  const A = s.point(O.x + 2.9, O.y, {
    label: "A",
    constrain: onSegment(vec(O.x + R_MIN, O.y), vec(O.x + R_MAX, O.y)),
  });
  const radius = (): number => A.x - O.x;
  const B = s.point(O.x - 1.2, O.y + 2.6, {
    label: "B",
    constrain: (p) => polar(O, radius(), clamp(wrapAngle(angleOf(sub(p, O))), MIN_ARC, TAU - MIN_ARC)),
  });

  /** Radius and central angle, with B brought back onto the resized circle, and the three areas. */
  const figure = () => {
    B.set(B);
    const r = radius();
    const theta = wrapAngle(angleOf(sub(B, O)));
    const sector = (r * r * theta) / 2;
    const triangle = (r * r * Math.abs(Math.sin(theta))) / 2;
    const minor = theta <= Math.PI;
    return { r, theta, minor, sector, triangle, segment: minor ? sector - triangle : sector + triangle };
  };

  return {
    idea: {
      title: "The circular segment",
      text: "A circular segment is the region between a chord $AB$ and its arc. The pink segment is the gold sector $AOB$ with the blue triangle $AOB$ taken away, so its area is $\\tfrac12 r^2\\theta - \\tfrac12 r^2 \\sin\\theta$, with $\\theta$ in radians. Once the arc passes a half turn, the centre $O$ lies inside the segment, and the triangle is added to the sector instead.",
    },

    likes: [
      {
        title: "Trimming a slice of cake",
        text: "A slice of round cake, cut from the centre, is a sector. Cut straight across it from one end of the curved edge to the other and it falls into two pieces: a triangle with its point at the centre, and a thin curved strip along the icing. That strip is a circular segment, and its size is the slice minus the triangle.",
      },
    ],

    uses: [
      {
        title: "Oil in a lying tank",
        text: "A cylindrical tank lying on its side, like a home heating oil tank, has a circular end. When it is partly full, the liquid's end face is a circular segment: sector minus triangle. Dip charts that turn a depth reading into litres are worked out this way.",
        tags: ["home", "plumbing"],
        image: {
          src: oilTankSegmentImage,
          caption: "A heating oil tank lying on its side: the oil's end face is a circular segment, the sector minus the triangle, which is how dip charts turn depth into litres.",
          alt: "A cylindrical tank on two supports, its round end showing oil in the bottom, with the sector from the centre and the chord at the oil's surface traced in gold.",
        },
      },
    ],

    draw(g) {
      const { r, theta } = figure();

      g.circle(O, r, { color: C.faint, width: 2 });
      g.polygon(arcPoints(O, r, 0, theta), { fill: tint(SEGMENT, 0.4), stroke: null, term: "segment", feature: "area" });
      g.polygon([O, A, B], { fill: tint(TRIANGLE, 0.4), stroke: null, term: "triangle", feature: "area" });
      g.sector(O, r, 0, theta, { color: SECTOR, width: 2, dash: [7, 6], term: "sector", feature: "area" });
      g.segment(A, B, { color: C.ink, width: 2.5 });
      g.segment(O, A, { color: C.ink });
      g.segment(O, B, { color: C.ink });
      g.along(O, A, `r = ${fmt(r, 2)}`, { offset: -16 });
      g.arc(O, r, 0, theta, { color: g.accent, width: 5 });
      g.angleMark(O, 0, theta, { color: SECTOR, r: 30, label: `${fmt(toDeg(theta))}°`, square: false });
      g.point(O, { label: "O" });
    },

    readout() {
      const { minor, sector, triangle } = figure();
      return [
        { label: "Sector", tex: `\\tfrac12 r^2\\theta = ${term("sector", fmt(sector, 2))}` },
        {
          label: "Triangle AOB",
          tex: `\\tfrac12 r^2 ${minor ? "\\sin\\theta" : "|\\sin\\theta|"} = ${term("triangle", fmt(triangle, 2))}`,
        },
      ];
    },

    key() {
      const { minor, sector, triangle, segment } = figure();
      return {
        label: minor ? "Segment = sector − triangle" : "Segment = sector + triangle",
        tex: `${fmt(sector, 2)} ${minor ? "-" : "+"} ${fmt(triangle, 2)} = ${term("segment", fmt(segment, 2))}`,
      };
    },
  };
});
