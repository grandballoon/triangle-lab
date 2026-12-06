// The lens where two circles overlap is two circular segments back to back on
// the common chord. Each segment is a sector minus a triangle, so its area is
// ½R²(θ − sin θ). The finished figure shows the chord, both sectors and both
// triangles at once.

import { C, tint } from "../draw.ts";
import { angleOf, clamp, dist, fmt, polar, sub, vec, type Vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import eclipseSunCoveredImage from "../../images/eclipse-sun-covered.svg";
import sprinklersOverlapLensImage from "../../images/sprinklers-overlap-lens.svg";
import vennToScaleImage from "../../images/venn-to-scale.svg";

const O1 = vec(-2, 0.6);
// O₂ may swing this far (radians) either side of horizontal from O₁.
const SWING = 0.4;
const MARGIN = 0.25;

const ONE = C.gold;
const TWO = C.blue;

const ARC_SAMPLES = 28;

function arcPoints(center: Vec, r: number, from: number, to: number): Vec[] {
  return Array.from({ length: ARC_SAMPLES + 1 }, (_, i) => polar(center, r, from + ((to - from) * i) / ARC_SAMPLES));
}

export default lesson((s) => {
  const first = s.slider({ label: "R₁ =", at: vec(-7.6, -4.3), width: 3.4, min: 1.2, max: 2.2, value: 2.1, step: 0.1, format: (v) => fmt(v) });
  const second = s.slider({ label: "R₂ =", at: vec(-3.2, -4.3), width: 3.4, min: 1.2, max: 2.2, value: 1.7, step: 0.1, format: (v) => fmt(v) });

  // The circles must cross (d < R₁ + R₂), and the common chord must pass
  // between the centres (d² > |R₁² − R₂²|) so that each segment is smaller
  // than a half disc and really is "sector minus triangle".
  const O2 = s.point(0.8, 1, {
    label: "O₂",
    constrain: (p) => {
      const R1 = first.value;
      const R2 = second.value;
      const off = sub(p, O1);
      const d = clamp(dist(p, O1), Math.sqrt(Math.abs(R1 * R1 - R2 * R2)) + MARGIN, R1 + R2 - MARGIN);
      return polar(O1, d, clamp(angleOf(off), -SWING, SWING));
    },
  });

  function figure() {
    O2.set(O2); // the radii may have changed what the constraint allows
    const R1 = first.value;
    const R2 = second.value;
    const d = dist(O1, O2);
    // Distance from O₁ to the chord, along the line of centres.
    const a = (d * d + R1 * R1 - R2 * R2) / (2 * d);
    const half1 = Math.acos(clamp(a / R1, -1, 1));
    const half2 = Math.acos(clamp((d - a) / R2, -1, 1));
    const dir = angleOf(sub(O2, O1));
    const theta1 = 2 * half1;
    const theta2 = 2 * half2;
    return {
      R1,
      R2,
      d,
      dir,
      half1,
      half2,
      theta1,
      theta2,
      P: polar(O1, R1, dir + half1),
      Q: polar(O1, R1, dir - half1),
      segment1: 0.5 * R1 * R1 * (theta1 - Math.sin(theta1)),
      segment2: 0.5 * R2 * R2 * (theta2 - Math.sin(theta2)),
    };
  }

  return {
    idea: {
      title: "The area of a lens",
      text: "The circles cross at $P$ and $Q$, and the common chord $PQ$ cuts the lens into two circular segments, each bounded by the chord and an arc of one circle. The gold segment is the sector $O_1PQ$ with the triangle $O_1PQ$ taken away: with central angle $\\theta_1$ in radians, that is $\\tfrac12 R_1^2\\theta_1 - \\tfrac12 R_1^2\\sin\\theta_1 = \\tfrac12 R_1^2(\\theta_1 - \\sin\\theta_1)$. The blue segment is $\\tfrac12 R_2^2(\\theta_2 - \\sin\\theta_2)$ in the same way, and the lens is the two together.",
    },

    likes: [
      {
        title: "Trimming a slice of pizza",
        text: "Take a slice of pizza and cut straight across from one end of the crust to the other. You are left with a triangle and a thin curved strip of crust. That strip is a circular segment: the slice (a sector) minus the triangle, just as each half of the lens is.",
      },
      {
        title: "Two torches on a wall",
        text: "Shine two round torch beams on a wall so they overlap: the patch lit by both is the lens. Draw a line through the two points where the circles of light cross. It cuts the bright patch into two pieces, each the edge of one torch's circle trimmed off by that shared line, so you can measure each piece using only its own circle.",
      },
    ],
    uses: [
      {
        title: "Overlapping sprinklers",
        text: "Two lawn sprinklers that each reach $5$ m, set $6$ m apart, water a lens twice. Here each central angle is $2\\cos^{-1}\\tfrac35 \\approx 1.85$ rad, so each segment is $\\tfrac12 \\cdot 25(1.85 - \\sin 1.85) \\approx 11.2$ square metres, and about $22.4$ square metres get a double dose. Gardeners spacing sprinklers trade this overlap against dry gaps.",
        tags: ["gardening"],
        image: {
          src: sprinklersOverlapLensImage,
          caption: "Two lawn sprinklers set closer than twice their reach water a lens-shaped patch twice over.",
          alt: "A lawn seen from above with two sprinkler heads and their overlapping blue watering circles, the lens where they overlap outlined and shaded in dashed gold.",
        },
      },
      {
        title: "How much of the Sun is covered?",
        text: "During a partial solar eclipse, the Moon's disc covers a lens-shaped part of the Sun's. Astronomers report the obscuration, the fraction of the Sun's disc covered, which is exactly this lens area divided by the area of the Sun's disc, worked out from the two discs' sizes and how far apart their centres appear.",
        tags: ["astronomy"],
        image: {
          src: eclipseSunCoveredImage,
          caption: "A partial solar eclipse: the Moon's disc covers a lens-shaped part of the Sun's, and that lens's share of the Sun's area is the obscuration.",
          alt: "A yellow Sun partly covered by a dark Moon disc, the covered lens outlined in dashed gold.",
        },
      },
      {
        title: "Venn diagrams drawn to scale",
        text: "In an area-proportional Venn diagram, each circle's area matches the size of a group and the overlap matches the people in both. To draw one, software picks the radii from the group sizes and then adjusts the distance between centres until the lens area equals the overlap.",
        tags: ["computing"],
        image: {
          src: vennToScaleImage,
          caption: "A Venn diagram drawn to scale on a screen: the circles' areas match the two groups, and the centres are spaced so the lens matches the overlap.",
          alt: "A computer monitor showing a large pink circle and a smaller teal circle overlapping, the lens outlined in dashed gold and a dashed gold line joining the two centres.",
        },
      },
    ],

    draw(g) {
      const { R1, R2, dir, half1, half2, P, Q } = figure();
      const arc1 = arcPoints(O1, R1, dir - half1, dir + half1); // Q round to P, bulging toward O₂
      const arc2 = arcPoints(O2, R2, dir + Math.PI - half2, dir + Math.PI + half2); // P round to Q

      g.circle(O1, R1, { color: ONE, width: 2.5, fill: tint(ONE, 0.05) });
      g.circle(O2, R2, { color: TWO, width: 2.5, fill: tint(TWO, 0.05) });
      g.polygon([...arc1, ...arc2], { fill: tint(g.accent, 0.3), color: g.accent, width: 3, term: "lens", feature: "area" });

      g.sector(O1, R1, dir - half1, dir + half1, { fill: tint(ONE, 0.14), stroke: null });
      g.polygon(arc1, { fill: tint(ONE, 0.45), stroke: null, term: "gold", feature: "area" });
      g.path([P, O1, Q], { color: ONE, width: 2.5 });
      g.angleMark(O1, dir - half1, dir + half1, { color: ONE, r: 24, label: "θ₁", square: false });
      g.sector(O2, R2, dir + Math.PI - half2, dir + Math.PI + half2, { fill: tint(TWO, 0.14), stroke: null });
      g.polygon(arc2, { fill: tint(TWO, 0.45), stroke: null, term: "blue", feature: "area" });
      g.path([P, O2, Q], { color: TWO, width: 2.5 });
      g.angleMark(O2, dir + Math.PI - half2, dir + Math.PI + half2, { color: TWO, r: 24, label: "θ₂", square: false });

      g.segment(P, Q, { color: C.ink, width: 3 });
      g.point(P);
      g.point(Q);
      g.label(P, "P", { dy: 18 });
      g.label(Q, "Q", { dy: -18 });

      g.point(O1, { color: ONE });
      g.label(O1, "O₁", { color: ONE, dx: -16, dy: -14 });
    },

    readout() {
      const { theta1, theta2, segment1, segment2 } = figure();
      return [
        { label: "Central angles, in radians", tex: `\\theta_1 = ${fmt(theta1, 2)},\\quad \\theta_2 = ${fmt(theta2, 2)}` },
        { label: "Gold segment", tex: `\\tfrac12 R_1^2(\\theta_1 - \\sin\\theta_1) = ${term("gold", fmt(segment1, 2))}` },
        { label: "Blue segment", tex: `\\tfrac12 R_2^2(\\theta_2 - \\sin\\theta_2) = ${term("blue", fmt(segment2, 2))}` },
      ];
    },

    key() {
      const { segment1, segment2 } = figure();
      return { label: "Area of the lens", tex: `\\text{gold} + \\text{blue} = ${term("lens", fmt(segment1 + segment2, 2))}` };
    },
  };
});
