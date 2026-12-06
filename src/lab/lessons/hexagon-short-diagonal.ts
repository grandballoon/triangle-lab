// The short diagonal of a regular hexagon, joining every other vertex, is s√3.
// Isosceles triangle ABC has a 120° apex, which leaves a right angle at A
// between AC and AF, and right triangle CAF, with hypotenuse the long
// diagonal CF = 2s, is a 30-60-90 triangle. The three short diagonals make
// the equilateral triangle ACE.

import { C, tint } from "../draw.ts";
import { angleOf, dist, fmt, inRing, regularPolygon, sub, vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import hexNutSpannerImage from "../../images/hex-nut-spanner.svg";

const O = vec(0, 0.3);
const SIDE = C.gold;
const LONG = C.pink;
const SHORT = C.green;
const APEX = C.orange;
const SQRT3 = Math.sqrt(3);

export default lesson((s) => {
  // One vertex sets the size and the tilt of the whole hexagon.
  const A = s.point(O.x - 3.2, O.y, { label: "A", constrain: inRing(O, 1.8, 3.8) });
  const corners = () => regularPolygon(O, dist(O, A), 6, angleOf(sub(A, O)));

  return {
    idea: {
      title: "The short diagonal",
      text: "The short diagonal of a regular hexagon, joining two vertices one apart such as $AC$, is $s\\sqrt3$. Triangle $ABC$ has two sides $s$ round a $120^\\circ$ apex, so $\\angle BAC = 30^\\circ$ and $\\angle CAF = 120^\\circ - 30^\\circ = 90^\\circ$; then right triangle $CAF$ has leg $AF = s$ and the long diagonal $CF = 2s$ for its hypotenuse, a 30-60-90 triangle, so $AC = s\\sqrt3$. The three short diagonals $AC$, $CE$ and $EA$ are equal, so they make the equilateral triangle $ACE$.",
    },

    likes: [
      {
        title: "Folding in every other corner",
        text: "Cut out a paper hexagon and fold corners $B$, $D$ and $F$ inwards along $AC$, $CE$ and $EA$. All three tips meet exactly at the centre $O$, because $ABCO$ is a rhombus with all sides $s$. What is left uncovered is triangle $ACE$, equilateral and exactly half the hexagon.",
      },
    ],

    uses: [
      {
        title: "Choosing a spanner",
        text: "A hex nut is sized by its width across the flats, which is the short diagonal $s\\sqrt3$. A $13$ mm nut therefore has sides of $\\tfrac{13}{\\sqrt3} \\approx 7.5$ mm and measures $2s \\approx 15$ mm across the corners, so a socket for it must grip $13$ mm flats while leaving room for $15$ mm corners to turn inside it.",
        tags: ["machines"],
        image: {
          src: hexNutSpannerImage,
          caption: "A spanner on a hex nut: its jaws grip the 13 mm flats, while the corners, 15 mm apart, need room to turn inside a socket.",
          alt: "A red open-ended spanner gripping the top and bottom flats of a steel hex nut, with a gold dashed hexagon over the nut, a 13 mark across the flats and a 15 mark across the corners.",
        },
      },
    ],

    draw(g) {
      const pts = corners();
      const [, B, Cc, , E, F] = pts;

      g.polygon(pts, { fill: "rgba(255, 255, 255, 0.05)" });
      g.polygon([A, Cc, E], { fill: tint(SHORT, 0.12), color: tint(SHORT, 0.6), width: 2 });
      for (const [p, q] of [[A, Cc], [Cc, E], [E, A]]) g.ticks(p, q, 2, { color: SHORT });
      g.polygon([Cc, A, F], { fill: tint(SHORT, 0.16), stroke: null });

      g.segment(Cc, F, { color: LONG, width: 2.5, dash: [7, 6] });
      g.along(Cc, F, "2s", { color: LONG });
      g.segment(A, Cc, { color: SHORT, width: 4.5, term: "short" });
      g.along(A, Cc, "s√3", { color: SHORT, offset: -18 });
      g.angle(A, B, Cc, { color: APEX, r: 20, width: 2, label: "120°" });
      g.angle(B, A, Cc, { color: APEX, r: 44, label: "30°" });
      g.angle(Cc, A, F, { color: SHORT, r: 20 });

      pts.forEach((p, i) => {
        g.ticks(p, pts[(i + 1) % 6], 1, { color: SIDE });
        if (i > 0) g.point(p, { label: "ABCDEF"[i] });
      });
      g.along(A, B, "s", { color: SIDE, offset: -18 });
    },

    readout() {
      const pts = corners();
      const [, B, Cc, , E, F] = pts;
      return [
        { label: "Side", tex: `s = AB = ${fmt(dist(A, B), 2)}` },
        { label: "Long diagonal, the hypotenuse", tex: `CF = 2s = ${fmt(dist(Cc, F), 2)}` },
        { label: "Triangle ACE", tex: `CE = ${fmt(dist(Cc, E), 2)},\\; EA = ${fmt(dist(E, A), 2)}`, tone: "good" },
      ];
    },

    key() {
      const pts = corners();
      const side = dist(pts[0], pts[1]);
      return { label: "Short diagonal", tex: `AC = s\\sqrt3 = ${fmt(side, 2)}\\sqrt3 = ${term("short", fmt(side * SQRT3, 2))}` };
    },
  };
});
