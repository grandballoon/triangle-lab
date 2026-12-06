// The exterior angles of a convex polygon sum to 360°, whatever the number of
// sides. Algebra: n straight angles minus the interior sum. Picture: the
// exterior angles, each copied without turning to one point beside the
// polygon, close up into one full turn. Shrinking the polygon to that point
// would move no side's direction, so it is the same picture.

import { C } from "../draw.ts";
import { angleOf, fmt, polar, sub, toDeg, vec, wrapAngle, type Vec } from "../geo.ts";
import { convexPolygon, interiorAngles, pieceColor } from "../kit/polygons.ts";
import { lesson } from "../scene.ts";
import bentStripHexagonImage from "../../images/bent-strip-hexagon.svg";
import turtlePentagonImage from "../../images/turtle-pentagon.svg";

const MAX_SIDES = 10;
const WEDGE = 36; // px
const EXTENSION = 64; // px
const HUB = vec(5.2, 0.6); // where the exterior angles are gathered
const HUB_WEDGE = 54; // px

export default lesson((s) => {
  const sides = s.slider({ label: "n =", at: vec(-7.4, -4.3), width: 4, min: 3, max: MAX_SIDES, value: 5, step: 1 });
  const polygon = convexPolygon(s, {
    max: MAX_SIDES,
    sides: () => sides.value,
    center: vec(-2.6, 0.65),
    radius: 2.4,
    box: [-6.4, 1.4, -2.2, 3.3],
  });

  // Exterior angle at each corner: the turn from the previous side's
  // direction to the next side's, counter-clockwise. Returns [from, sweep].
  const turns = (pts: readonly Vec[]): [number, number][] =>
    pts.map((p, i) => {
      const n = pts.length;
      const from = angleOf(sub(p, pts[(i + n - 1) % n]));
      return [from, wrapAngle(angleOf(sub(pts[(i + 1) % n], p)) - from)];
    });

  return {
    idea: {
      title: "The exterior angle sum",
      text: "The exterior angles of any convex polygon, the turns from each side onto the next, add up to $360^\\circ$, whatever the number of sides. Copied to one point without turning, as on the right, they close up into exactly one full turn. In numbers: at each corner the interior and exterior angles make a straight line, $180^\\circ$, so all of them make $180^\\circ n$, and taking away the interior angles' $180^\\circ(n - 2)$ leaves $360^\\circ$.",
    },

    likes: [
      {
        title: "Walking round the block",
        text: "Walk once round a block and turn at every corner to follow the next street. You end up back where you started facing the same way, so all your turns together make exactly one full turn, $360^\\circ$, whether the block has $4$ corners or $9$. Each turn is an exterior angle; this only works if every turn is the same way, as it is for a convex block.",
      },
      {
        title: "Zooming out on a map",
        text: "Zoom out on a map of the block and it shrinks towards a dot, but every street keeps its direction, so every turn keeps its size. When the block is a single point, the turns sit side by side round it and fill one full turn: that is the last step of the lesson.",
      },
    ],

    uses: [
      {
        title: "Drawing a polygon with a turtle",
        text: "In turtle graphics, a common first programming exercise, a cursor walks forward and turns. To draw a regular pentagon it repeats “forward 100, turn $72^\\circ$” five times, because five equal turns must add to $360^\\circ$. For any regular $n$-gon the turn is $\\tfrac{360^\\circ}{n}$.",
        tags: ["computing", "art"],
        image: {
          src: turtlePentagonImage,
          caption: "Turtle graphics: to draw a regular pentagon the turtle walks forward and turns 72° five times, one full turn in all.",
          alt: "A monitor showing a pentagon partly drawn by a small turtle, which has reached a corner and turns through an angle marked 72°.",
        },
      },
      {
        title: "Bending a frame from one strip",
        text: "A metalworker bending a single flat strip into a closed frame knows the bends must add to one full turn. For a regular hexagon that is six bends of $60^\\circ$ each; for a regular octagon, eight of $45^\\circ$.",
        tags: ["machines"],
        image: {
          src: bentStripHexagonImage,
          caption: "A hexagonal frame bent from one steel strip: its six bends of 60° each add up to one full turn.",
          alt: "A steel strip bent into a hexagon with its ends welded at the top, one bend marked with the 60° turn from the line of the side before it.",
        },
      },
    ],

    draw(g) {
      const pts = polygon.corners();
      const exterior = turns(pts);

      g.polygon(pts, { fill: "rgba(255, 255, 255, 0.05)" });
      pts.forEach((p, i) => {
        const [from, sweep] = exterior[i];
        g.segment(p, polar(p, g.px(EXTENSION), from), { color: C.dim, width: 2, dash: [6, 5] });
        g.angleMark(p, from, from + sweep, { color: pieceColor(i), r: WEDGE, fill: true, label: true, square: false });
        // The interior angle completes the straight line through the corner.
        g.angleMark(p, from + sweep, from + Math.PI, { color: C.ink, r: 18, width: 2, square: false });
      });

      // The same exterior angles gathered at one point, each keeping its directions.
      pts.forEach((_, i) => {
        const [from, sweep] = exterior[i];
        g.angleMark(HUB, from, from + sweep, { color: pieceColor(i), r: HUB_WEDGE, fill: true, square: false });
      });
      g.point(HUB);
    },

    readout() {
      const pts = polygon.corners();
      const n = pts.length;
      const exteriorSum = turns(pts).reduce((a, [, sweep]) => a + toDeg(sweep), 0);
      const interiorSum = interiorAngles(pts).reduce((a, b) => a + toDeg(b), 0);
      return [
        { label: "Sides", tex: `n = ${n}` },
        { label: "All the straight angles", tex: `180^\\circ n = ${180 * n}^\\circ` },
        { label: "Interior angles, measured", tex: `${fmt(interiorSum)}^\\circ = 180^\\circ \\cdot ${n - 2}` },
        { label: "Exterior angles, measured and added", tex: `${180 * n}^\\circ - ${fmt(interiorSum)}^\\circ = ${fmt(exteriorSum)}^\\circ`, tone: "good" },
      ];
    },
  };
});
