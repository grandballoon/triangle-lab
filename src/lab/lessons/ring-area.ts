// Area by subtraction: a ring is a disc of radius R with a disc of radius r
// taken out, so its area is πR² − πr². The finished figure shades the ring,
// outlines the removed inner disc in red and draws both radii.

import { C, tint } from "../draw.ts";
import { dist, fmt, inRing, TAU, vec } from "../geo.ts";
import { outline } from "../kit/areas.ts";
import { lesson, term } from "../scene.ts";
import pipeWallRingImage from "../../images/pipe-wall-ring.svg";

const CENTER = vec(0, 0.4);
const CUT = C.red; // what is taken away

export default lesson((s) => {
  // The two radii have separate ranges, so the ring can never close up.
  const inner = s.point(CENTER.x + 1.1, CENTER.y - 0.9, { label: "r", constrain: inRing(CENTER, 0.7, 2) });
  const outer = s.point(CENTER.x + 2.2, CENTER.y + 2.2, { label: "R", constrain: inRing(CENTER, 2.4, 3.6) });

  const radii = () => ({ r: dist(inner, CENTER), R: dist(outer, CENTER) });

  return {
    idea: {
      title: "A ring is a difference",
      text: "No formula gives the area of a ring directly, but it is a disc of radius $R$ with the red disc of radius $r$ taken out of its middle. So its area is the big disc's area less the small one's, $\\pi R^2 - \\pi r^2 = \\pi(R^2 - r^2)$, however wide or thin the ring is.",
    },

    likes: [
      {
        title: "Cutting a mount for a picture",
        text: "A card mount for a picture is a rectangle with a window cut out. No one has a formula for its odd shape, but you can find how much card it uses easily: the outer rectangle minus the window. A ring is the same: a disc minus a disc.",
      },
    ],
    uses: [
      {
        title: "How much metal is in a pipe?",
        text: "A pipe's cross-section is a ring. A pipe 10 cm across with walls 1 cm thick has outer radius 5 cm and inner radius 4 cm, so its wall has area $\\pi \\cdot 5^2 - \\pi \\cdot 4^2 = 9\\pi \\approx 28.3$ square centimetres. Multiply by the length to find how much metal it takes.",
        tags: ["plumbing", "machines"],
        image: {
          src: pipeWallRingImage,
          caption: "A pipe seen end on: its wall is a ring, the area between an outer circle of radius 5 cm and an inner one of radius 4 cm.",
          alt: "A steel pipe lying on the floor, its open end facing out. The ring of metal at the end is shaded gold between two dashed gold circles, with radii marked 5 and 4.",
        },
      },
    ],

    draw(g) {
      const { r, R } = radii();
      // Outer circle one way and inner circle the other: the fill leaves a hole.
      const ring = outline([[CENTER, R, 0, TAU], [CENTER, r, TAU, 0]], 96);
      g.polygon(ring, { fill: tint(g.accent, 0.35), stroke: null, term: "ring" });
      g.circle(CENTER, R, { color: g.accent });
      g.circle(CENTER, r, { fill: tint(CUT, 0.12), color: CUT, dash: [6, 5] });
      g.segment(CENTER, outer, { color: g.accent, width: 2 });
      g.segment(CENTER, inner, { color: CUT, width: 2 });
      g.point(CENTER, { r: 3.5 });
      g.label(vec(CENTER.x, CENTER.y - R), `ring ${fmt(Math.PI * (R * R - r * r), 2)}`, { color: g.accent, bold: true, dy: -20 });
    },

    readout() {
      const { r, R } = radii();
      return [
        { label: "Outer disc", tex: `\\pi R^2 = \\pi (${fmt(R, 2)})^2 = ${fmt(Math.PI * R * R, 2)}` },
        { label: "Inner disc", tex: `\\pi r^2 = \\pi (${fmt(r, 2)})^2 = ${fmt(Math.PI * r * r, 2)}` },
      ];
    },

    key() {
      const { r, R } = radii();
      return { label: "Area of the ring", tex: `\\pi R^2 - \\pi r^2 = ${term("ring", fmt(Math.PI * (R * R - r * r), 2))}` };
    },
  };
});
