// The medians of a triangle meet in one point, proved with coordinates. With
// the triangle set on the axes as A(a, 0), B(b, 0), C(0, c), two medians cross
// at ((a + b)/3, c/3) and the third passes through the same point: the
// centroid, the average of the vertices. The finished figure draws all three
// medians to their ticked midpoints and the point G where they meet; freeing
// the vertices shows the average rule holding anywhere.

import { C, tint } from "../draw.ts";
import { centroid, cross, fmt, lineLine, mid, sub, type Vec } from "../geo.ts";
import { guard, lattice, pair, par, plane, texPoint, texSum } from "../kit/coordinates.ts";
import { lesson } from "../scene.ts";
import seeThroughTrianglesDepthImage from "../../images/see-through-triangles-depth.svg";
import triangleSignPostImage from "../../images/triangle-sign-post.svg";

// One colour per median, named by the vertex it starts from.
const FROM_A = C.gold;
const FROM_B = C.cyan;
const FROM_C = C.pink;
const CENTROID = C.green;
const HOME = { A: { x: -5, y: 0 }, B: { x: 4, y: 0 }, C: { x: 0, y: 3 } };
/** Twice the least area allowed; positive, so A, B, C stay counter-clockwise. */
const MIN_DOUBLE_AREA = 4;

const doubleArea = (a: Vec, b: Vec, c: Vec): number => cross(sub(b, a), sub(c, a));

export default lesson((s) => {
  const free = s.toggle("Free the vertices", false);
  const A = s.point(HOME.A.x, HOME.A.y, { label: "A" });
  const B = s.point(HOME.B.x, HOME.B.y, { label: "B" });
  const P = s.point(HOME.C.x, HOME.C.y, { label: "C" });
  const onXAxis = (p: Vec): Vec => (free.on ? lattice(p) : { x: lattice(p).x, y: 0 });
  const onYAxis = (p: Vec): Vec => (free.on ? lattice(p) : { x: 0, y: lattice(p).y });
  guard(A, onXAxis, (q) => doubleArea(q, B, P) >= MIN_DOUBLE_AREA);
  guard(B, onXAxis, (q) => doubleArea(A, q, P) >= MIN_DOUBLE_AREA);
  guard(P, onYAxis, (q) => doubleArea(A, B, q) >= MIN_DOUBLE_AREA);

  let wasFree = free.on;

  /** Midpoints D, E, F opposite A, B, C; the centroid; and where AD meets BE. */
  function parts(): { D: Vec; E: Vec; F: Vec; G: Vec; crossing: Vec } {
    const D = mid(B, P);
    const E = mid(A, P);
    const G = centroid([A, B, P]);
    return { D, E, F: mid(A, B), G, crossing: lineLine(A, D, B, E) ?? G };
  }

  return {
    idea: {
      title: "The centroid is an average",
      text: "Laid on the axes as $A(a, 0)$, $B(b, 0)$ and $C(0, c)$, a triangle's medians, each from a corner to the ticked midpoint of the opposite side, can be written as equations. The gold median $AD$ and the cyan median $BE$ cross at $\\left(\\tfrac{a+b}{3}, \\tfrac c3\\right)$, and that point also satisfies the equation of the pink median $CF$, so all three meet at one point $G$, the centroid. Its coordinates are the average of the three vertices, and with the vertices freed the same average still lands on $G$.",
    },

    likes: [
      {
        title: "Balancing three cups on a tray",
        text: "Put three equal cups on a light tray and its balance point is the average of their positions. Two of the cups balance like one double-weight cup at their midpoint $D$. The third cup at $A$ is half as heavy as that pair, so the balance point sits twice as far from $A$ as from $D$: $AG = 2\\,GD$.",
      },
      {
        title: "Choosing a meeting place for three",
        text: "Three friends can find a spot in the middle of their homes by averaging: their east-west positions, then their north-south ones. That gives the centroid of their triangle. It is not always the spot with the least total walking, but it is a fair middle that takes everyone equally into account.",
      },
    ],
    uses: [
      {
        title: "Balancing a triangular sign",
        text: "A flat triangular sign of even thickness balances on its centroid. With corners at $(0, 0)$, $(60, 0)$ and $(30, 90)$ cm, the balance point is $\\left(\\frac{0 + 60 + 30}{3}, \\frac{0 + 0 + 90}{3}\\right) = (30, 30)$, so a single post fixed there holds it level.",
        tags: ["building"],
        image: {
          src: triangleSignPostImage,
          caption: "A triangular sign on a single post: fixed at the centroid, where the three medians meet, it balances level.",
          alt: "A purple triangular sign on a wooden post, with its three medians dashed in gold and crossing at a gold dot where the post meets it.",
        },
      },
      {
        title: "Sorting triangles in 3D graphics",
        text: "A 3D picture is made of thousands of triangles. When some are see-through, renderers often draw them from the back forwards, sorting each triangle by the depth of its centroid, found by averaging its three corners. Averaging is quick, which matters when it is done for every triangle in every frame.",
        tags: ["game-design"],
        image: {
          src: seeThroughTrianglesDepthImage,
          caption: "See-through triangles on a screen: a renderer sorts them back to front by the depth of each one's centroid, the average of its three corners.",
          alt: "A monitor showing three overlapping translucent triangles, each with a gold dot at its centroid, one outlined in dashed gold.",
        },
      },
    ],

    draw(g) {
      // Back on the axes, the triangle returns to its starting placement.
      if (wasFree && !free.on) {
        Object.assign(A, HOME.A);
        Object.assign(B, HOME.B);
        Object.assign(P, HOME.C);
      }
      wasFree = free.on;
      const { D, E, F, G } = parts();
      const medians = [
        { from: A, to: D, color: FROM_A },
        { from: B, to: E, color: FROM_B },
        { from: P, to: F, color: FROM_C },
      ];

      plane(g);
      g.polygon([A, B, P], { color: g.accent, fill: tint(g.accent, 0.1) });
      for (const m of medians) {
        g.segment(m.from, m.to, { color: m.color });
        g.point(m.to, { color: m.color, r: 5 });
      }
      g.label(D, "D", { color: FROM_A, dx: 16, dy: 10 });
      g.label(E, "E", { color: FROM_B, dx: -16, dy: 10 });
      g.label(F, "F", { color: FROM_C, dy: -18 });

      g.ticks(B, D, 1, { color: FROM_A });
      g.ticks(D, P, 1, { color: FROM_A });
      g.ticks(A, E, 2, { color: FROM_B });
      g.ticks(E, P, 2, { color: FROM_B });
      g.ticks(A, F, 3, { color: FROM_C });
      g.ticks(F, B, 3, { color: FROM_C });

      g.point(G, { color: CENTROID, r: 7 });
      g.label(G, `G ${pair(G, 2)}`, { color: CENTROID, bold: true, dx: 14, dy: -20, align: "left" });

      g.label(A, pair(A), { dx: -16, dy: -20, align: "right", size: 13 });
      g.label(B, pair(B), { dx: 16, dy: -20, align: "left", size: 13 });
      g.label(P, pair(P), { dx: -18, dy: 18, align: "right", size: 13 });
    },

    readout() {
      const { G, crossing } = parts();
      const average = {
        label: "Average of the vertices",
        tex: `\\left(\\tfrac{${fmt(A.x)} + ${par(B.x)} + ${par(P.x)}}{3},\\,\\tfrac{${fmt(A.y)} + ${par(B.y)} + ${par(P.y)}}{3}\\right) = ${texPoint(G, 2)}`,
        tone: "good" as const,
      };
      const meet = { label: "Solving $AD$ and $BE$ together", tex: `(x,\\,y) = ${texPoint(crossing, 2)}` };
      if (free.on) return [meet, average];

      const a = A.x;
      const b = B.x;
      const c = P.y;
      const left = 2 * c * crossing.x + (a + b) * crossing.y;
      return [
        { label: "Median $AD$", tex: `${texSum([[c, "x"], [2 * a - b, "y"]])} = ${fmt(a * c)}` },
        { label: "Median $BE$", tex: `${texSum([[c, "x"], [2 * b - a, "y"]])} = ${fmt(b * c)}` },
        meet,
        {
          label: "Median $CF$ passes through it",
          tex: `${fmt(2 * c)}(${fmt(crossing.x, 2)}) + ${par(a + b)}(${fmt(crossing.y, 2)}) = ${fmt(left, 2)} = ${fmt(c * (a + b))}`,
          tone: "good",
        },
        average,
      ];
    },
  };
});
