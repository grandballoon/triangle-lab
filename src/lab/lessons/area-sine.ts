// Area = ½ab·sin C: two sides and the angle between them. The finished
// figure drops the altitude h from A to side a and shades the right triangle
// it makes with hypotenuse b, so h = b·sin C is there to read. When C is
// obtuse that right triangle sits outside, past C on CB extended, and holds
// the supplement of C, marked, which has the same sine.

import { C, tint } from "../draw.ts";
import { angleAt, dist, fmt, onSegment, toDeg, toRad, vec } from "../geo.ts";
import { inSector } from "../kit/triangles-measure.ts";
import { lesson, term } from "../scene.ts";
import cornerBed120Image from "../../images/corner-bed-120.svg";
import gameMeshImage from "../../images/game-mesh.svg";
import hexagonTileTrianglesImage from "../../images/hexagon-tile-triangles.svg";
import surveyorTwoSidesAngleImage from "../../images/surveyor-two-sides-angle.svg";

const O = vec(-1.5, -2.8); // the vertex C, where the angle is

const SIDE_A = C.blue;
const SIDE_B = C.gold;
const ANGLE = C.pink;
const HEIGHT = C.green;
const SUPPLEMENT = C.violet;

export default lesson((s) => {
  const B = s.point(3.5, -2.8, { label: "B", constrain: onSegment(vec(1.5, -2.8), vec(5, -2.8)) });
  const A = s.point(0.6, 1.6, { label: "A", constrain: inSector(O, 2.5, 6.5, toRad(20), toRad(155)) });

  const measure = () => {
    const a = dist(O, B);
    const b = dist(O, A);
    const X = vec(A.x, O.y);
    return {
      a, b, X,
      angle: angleAt(B, O, A),
      h: dist(A, X),
      obtuse: A.x < O.x,
    };
  };

  return {
    idea: {
      title: "Two sides and the angle between",
      text: "Take side $a$ as the base, so the area is $\\frac12 ah$, where $h$ is the altitude dropped from $A$ to the line $CB$. That altitude is the leg opposite $C$ in the shaded right triangle with hypotenuse $b$, so $h = b \\sin C$ and the area is $\\frac12 ab \\sin C$. When $C$ is obtuse the right triangle sits outside, past $C$, and holds the supplement $180^\\circ - C$ instead; an angle and its supplement have the same sine, so the formula holds unchanged.",
    },

    likes: [
      {
        title: "Opening a laptop",
        text: "The hinge is $C$, the keyboard is one side and the screen is the other. How high the top of the screen sits above the desk is $b \\sin C$, so the triangle they make is biggest when the screen stands upright at $90^\\circ$. Push it back to $120^\\circ$ and the top is as high as it was at $60^\\circ$: an angle and its supplement have the same sine.",
      },
      {
        title: "Pitching a ridge tent",
        text: "A ridge tent has two equal sloping walls of length $s$ meeting at the ridge. The space inside, seen end on, is $\\frac12 s^2 \\sin C$, where $C$ is the angle at the ridge. Pull the walls too flat or too steep and you lose room; it is roomiest when the walls meet at a right angle.",
      },
    ],

    uses: [
      {
        title: "Measuring a plot from one corner",
        text: "A surveyor standing at one corner of a triangular plot can measure two sides, 40 and 30 metres, and the angle between them, $50^\\circ$, without walking to the far side. The area is $\\frac12 \\cdot 40 \\cdot 30 \\cdot \\sin 50^\\circ \\approx 460$ square metres. No height needs to be found.",
        tags: ["navigation"],
        image: {
          src: surveyorTwoSidesAngleImage,
          caption: "A surveyor at one corner of a triangular plot measures two sides and the angle between them, which is enough to give the area without walking to the far side.",
          alt: "A surveyor with a tripod at the left corner of a green triangular plot, sides marked 40 and 30 and the angle between them marked 50°.",
        },
      },
      {
        title: "How much a hexagon tile covers",
        text: "A regular hexagon splits into six equilateral triangles. Each has two $20$ centimetre sides with $60^\\circ$ between them, so it covers $\\frac12 \\cdot 20 \\cdot 20 \\cdot \\sin 60^\\circ \\approx 173$ square centimetres, and a hexagonal floor tile with $20$ centimetre sides covers six times that, about $1039$, which is how you work out how many to order for a room.",
        tags: ["building", "home"],
        image: {
          src: hexagonTileTrianglesImage,
          caption: "A hexagonal floor tile: it splits into six equilateral triangles, so its area tells you how many tiles to order for a room.",
          alt: "A floor of hexagonal tiles, one tile highlighted and split by gold lines from its centre into six triangles, with a side marked 20.",
        },
      },
      {
        title: "Triangles in 3D graphics",
        text: "Game engines and 3D modelling software describe every surface as triangles, and often need their areas, for lighting or for scattering grass evenly over terrain. They get them with the cross product of two sides, whose length is $ab \\sin C$: twice the area, from two sides and the angle between them.",
        tags: ["game-design"],
        image: {
          src: gameMeshImage,
          caption: "A 3D model on screen is built from triangles, and the engine finds each one's area from two sides and the angle between them, for lighting or scattering grass.",
          alt: "A monitor showing a surface made of coloured triangles, one outlined in gold.",
        },
      },
      {
        title: "Mulching a bed in a corner",
        text: "Where a garden fence bends, a gardener fills the corner with a triangular bed running $3$ metres along one fence and $2$ metres along the other, with $120^\\circ$ between them. Its area is $\\frac12 \\cdot 3 \\cdot 2 \\cdot \\sin 120^\\circ \\approx 2.6$ square metres, the same as if the corner were $60^\\circ$, since an angle and its supplement have the same sine. Mulch $5$ centimetres deep then takes $2.6 \\cdot 0.05 = 0.13$ cubic metres, about $130$ litres, or three $50$ litre bags.",
        tags: ["gardening"],
        image: {
          src: cornerBed120Image,
          caption: "A triangular bed where a fence bends at 120°: the two sides along the fences and the angle between them give its area, half of 3 × 2 × sin 120°.",
          alt: "Seen from above, a wooden fence bends at a wide corner, with a triangular bed of soil and plants between its two arms. The bed is traced in dashed gold, with 3 and 2 along the fences and 120° marked at the corner.",
        },
      },
    ],

    draw(g) {
      const { X, obtuse } = measure();
      const beyond = vec(O.x - 1.2, O.y); // a point on CB extended past C

      g.polygon([O, B, A], { fill: tint(g.accent, 0.12), stroke: null, term: "area", feature: "area" });
      g.polygon([O, X, A], { fill: tint(SIDE_B, 0.16), stroke: null });
      g.segment(A, B, { color: C.ink });
      g.segment(O, B, { color: SIDE_A, width: 4, term: "side-a" });
      g.segment(O, A, { color: SIDE_B, width: 4, term: "side-b" });
      g.angle(B, O, A, { color: ANGLE, fill: true, r: 30, label: true });
      g.along(O, B, "a", { color: SIDE_A, offset: -17, size: 16 });
      g.along(O, A, "b", { color: SIDE_B, offset: 17, size: 16 });

      if (obtuse) {
        g.segment(O, X, { color: C.dim, width: 2, dash: [6, 5] });
        g.angle(A, O, beyond, { color: SUPPLEMENT, fill: true, r: 44, label: "180°−C" });
      }
      g.segment(A, X, { color: HEIGHT, dash: [7, 5], term: "height" });
      g.angle(A, X, obtuse ? O : B, { color: HEIGHT, r: 14, width: 2 });
      g.along(X, A, "h = b·sin C", { color: HEIGHT, offset: obtuse ? 17 : -17, size: 15, align: obtuse ? "right" : "left" });
      g.point(X, { color: HEIGHT, r: 4 });

      g.point(O, { r: 4 });
      g.label(O, "C", { dx: obtuse ? 12 : -12, dy: -16, bold: true });
    },

    readout() {
      const { a, b, angle, h } = measure();
      const deg = `${fmt(toDeg(angle))}^\\circ`;
      return [
        { label: "Given", tex: `a = ${term("side-a", fmt(a, 2))},\\quad b = ${term("side-b", fmt(b, 2))},\\quad C = ${deg}` },
        { label: "Height", tex: `h = b\\sin C = ${term("height", fmt(h, 2))}`, tone: "good" },
        { label: "Half base times height", tex: `\\tfrac12 ah = \\tfrac12(${fmt(a, 2)})(${fmt(h, 2)}) = ${fmt((a * h) / 2, 2)}`, tone: "good" },
      ];
    },

    key() {
      const { a, b, angle } = measure();
      return { label: "Area", tex: `\\tfrac12 ab \\sin C = ${term("area", fmt((a * b * Math.sin(angle)) / 2, 2))}`, tone: "good" };
    },
  };
});
