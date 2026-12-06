// Areas cut off by the diagonals of a trapezoid. The finished figure shows
// the two triangles on the parallel sides with their matching angles marked,
// similar with areas in the ratio of the squared bases, and the two side
// triangles of equal area with the equal altitudes from D and C up to AB that
// make them so.

import { C, tint } from "../draw.ts";
import { centroid, dist, fmt, inBox, lineLine, triangleArea, vec, type Vec } from "../geo.ts";
import { agree } from "../kit/areas.ts";
import { lesson, term } from "../scene.ts";
import pinholeCameraImage from "../../images/pinhole-camera.svg";
import riverWidthSimilarImage from "../../images/river-width-similar.svg";

const TOP = 2.9;
const BOTTOM = -2.7;

const SIMILAR = C.blue;
const SIDES = C.pink;
const FIRST_ANGLE = C.gold;
const SECOND_ANGLE = C.green;
const HEIGHT = C.gold;

const DASH = [6, 5];

export default lesson((s) => {
  // Trapezoid ABCD with AB ∥ DC. Each corner keeps to its own half of its
  // line, so the figure stays convex and the diagonals always cross inside.
  const rail = (y: number, left: boolean) => (left ? inBox(-7, -0.8, y, y) : inBox(0.8, 7, y, y));
  const A = s.point(-2, TOP, { label: "A", constrain: rail(TOP, true) });
  const B = s.point(1.6, TOP, { label: "B", constrain: rail(TOP, false) });
  const K = s.point(5.4, BOTTOM, { label: "C", constrain: rail(BOTTOM, false) });
  const D = s.point(-5.6, BOTTOM, { label: "D", constrain: rail(BOTTOM, true) });

  const trapezoid = [A, B, K, D];
  const crossing = (): Vec => lineLine(A, K, B, D) ?? centroid(trapezoid);

  return {
    idea: {
      title: "Four triangles between the diagonals",
      text: "The diagonals cut trapezoid $ABCD$ into four triangles. The two on the parallel sides, $ABE$ and $CDE$, have their angles matched in pairs by the parallels, marked alike, so they are similar with ratio $k = \\frac{CD}{AB}$ and their areas are in the ratio $k^2$. The two side triangles always have equal area, $[AED] = [BEC]$: triangles $ABD$ and $ABC$ share the base $AB$ and have equal gold altitudes from $D$ and $C$, so they are equal, and taking their shared piece $ABE$ from both leaves equal remainders.",
    },

    likes: [
      {
        title: "An ironing board's crossed legs",
        text: "An ironing board's legs cross at a pivot, with the board above and the floor below, both level. The triangle of legs above the pivot and the one below are the same shape, one upside down, just like $ABE$ and $CDE$. If the tops of the legs are half as far apart as their feet, the top triangle is half the size in every length, and so a quarter of the area.",
      },
      {
        title: "Two shopping bags with the same loaf",
        text: "Two shopping bags weigh the same, and each has the same loaf in it. Take the loaf out of both and what is left weighs the same too. Triangles $ABD$ and $ABC$ are the equal bags, $ABE$ is the shared loaf, and what is left over is $[AED] = [BEC]$.",
      },
    ],
    uses: [
      {
        title: "A pinhole camera",
        text: "In a pinhole camera, light from the top and bottom of a person crosses at the pinhole and lands upside down on the back of the box, which is parallel to them. That is the trapezoid's figure: two similar triangles meeting at $E$. A person 1.8 m tall standing 6 m away from a box 15 cm deep makes an image $\\frac{0.15}{6} = \\frac{1}{40}$ as tall, 4.5 cm.",
        tags: ["light"],
        image: {
          src: pinholeCameraImage,
          caption: "A pinhole camera: light from a person's head and feet crosses at the pinhole, so the image on the back of the box is upside down and smaller by the ratio of the box's depth to the person's distance.",
          alt: "A person stands to the left of a wooden box with a small hole in its front, and a small upside-down copy of the person is on the back wall inside. Gold dashed lines from the person's head and feet cross at the hole, making two similar triangles that meet at a point.",
        },
      },
      {
        title: "Measuring across a river",
        text: "To find the width of a river without crossing it, pick a tree $A$ on the far bank and stand at $B$ opposite it. Walk 20 paces along the bank to a post $E$, then 10 more to $D$, and turn away from the river until you see $E$ and the tree lined up; say that point $C$ is 15 paces from $D$. Triangles $ABE$ and $CDE$ are similar with $AB$ twice $CD$, so the river is 30 paces wide.",
        tags: ["navigation", "trade-tricks"],
        image: {
          src: riverWidthSimilarImage,
          caption: "Measuring across a river: pacing 20 along the bank to a post and 10 more, then stepping back until the post lines up with a tree, makes two similar triangles, so the river is twice the short side.",
          alt: "Top view of a river with a tree on the far bank, a post on the near bank and a person standing back from it. Gold dashed lines make a large right triangle from the tree across the river to the post, and a smaller one from the post to the person, meeting at the post, with the bank sides marked 20 and 10.",
        },
      },
    ],

    draw(g) {
      const E = crossing();
      g.polygon([A, B, E], { fill: tint(SIMILAR, 0.3), stroke: null, term: "similar" });
      g.polygon([K, D, E], { fill: tint(SIMILAR, 0.3), stroke: null, term: "similar" });
      g.polygon([A, E, D], { fill: tint(SIDES, 0.22), stroke: null });
      g.polygon([B, E, K], { fill: tint(SIDES, 0.22), stroke: null });

      // Triangles ABD and ABC stand on AB and reach down to the same parallel.
      const left = vec(Math.min(A.x, D.x), TOP);
      const right = vec(Math.max(B.x, K.x), TOP);
      g.segment(left, right, { color: C.dim, width: 1.5, dash: DASH });
      g.segment(D, vec(D.x, TOP), { color: HEIGHT, width: 2, dash: DASH });
      g.segment(K, vec(K.x, TOP), { color: HEIGHT, width: 2, dash: DASH });
      g.ticks(D, vec(D.x, TOP), 1, { color: HEIGHT });
      g.ticks(K, vec(K.x, TOP), 1, { color: HEIGHT });
      g.angle(D, vec(D.x, TOP), vec(D.x + 1, TOP), { color: HEIGHT, r: 12, width: 1.5 });
      g.angle(K, vec(K.x, TOP), vec(K.x - 1, TOP), { color: HEIGHT, r: 12, width: 1.5 });

      g.polygon(trapezoid, {});
      g.segment(A, K, { width: 2.5 });
      g.segment(B, D, { width: 2.5 });
      g.chevrons(A, B, 1, { color: g.accent });
      g.chevrons(D, K, 1, { color: g.accent });

      g.angle(B, A, E, { color: FIRST_ANGLE, fill: true, r: 30 });
      g.angle(D, K, E, { color: FIRST_ANGLE, fill: true, r: 30 });
      g.angle(A, B, E, { color: SECOND_ANGLE, fill: true, r: 24, arcs: 2 });
      g.angle(K, D, E, { color: SECOND_ANGLE, fill: true, r: 24, arcs: 2 });
      g.along(A, B, `AB = ${fmt(dist(A, B))}`, { color: SIMILAR, offset: 16 });
      g.along(D, K, `CD = ${fmt(dist(D, K))}`, { color: SIMILAR, offset: -16 });

      const area = (p: Vec, q: Vec, color: string): void =>
        g.label(centroid([p, q, E]), fmt(triangleArea(p, q, E)), { color, size: 14, bold: true });
      area(A, B, SIMILAR);
      area(K, D, SIMILAR);
      area(A, D, SIDES);
      area(B, K, SIDES);
      g.point(E, { label: "E" });
    },

    readout() {
      const E = crossing();
      const ab = dist(A, B);
      const cd = dist(D, K);
      const left = triangleArea(A, E, D);
      const right = triangleArea(B, E, K);
      return [
        { label: "Parallel sides", tex: `AB = ${fmt(ab)},\\quad CD = ${fmt(cd)}` },
        { label: "Ratio of similarity", tex: `k = \\frac{CD}{AB} = ${fmt(cd / ab, 3)}` },
        { label: "Triangles on the bases", tex: `[ABE] = ${fmt(triangleArea(A, B, E), 2)},\\quad [CDE] = ${fmt(triangleArea(K, D, E), 2)}` },
        {
          label: "Side triangles",
          tex: `[AED] = ${fmt(left, 2)},\\quad [BEC] = ${fmt(right, 2)}`,
          tone: agree(left, right) ? "good" : "warn",
        },
      ];
    },

    key() {
      const E = crossing();
      const k = dist(D, K) / dist(A, B);
      const ratio = triangleArea(K, D, E) / triangleArea(A, B, E);
      return {
        label: "Similar triangles: areas go as the square",
        tex: `\\frac{[CDE]}{[ABE]} = k^2 = ${term("similar", fmt(ratio, 3))}`,
        tone: agree(ratio, k * k) ? "good" : "warn",
      };
    },
  };
});
