// An angle chase. Four equal links zigzag between the sides of an angle at B:
// BQ = QP = PA = AC, with Q and A on one side, P and C on the other, and
// triangle ABC is isosceles (BA = BC). The finished figure marks the chase.
//
// Writing b for the angle at B, isosceles triangles and exterior angles give
// b at P, 2b at Q and A, and 3b at P and C. BA = BC then makes the angle at A
// equal to 3b as well, so b + 3b + 3b = 180° and b = 180°/7.
//
// The k-th point of such a zigzag lies at distance d·sin(kb)/sin(b) from B
// (d the link length), which is how the figure is built for any b: the slider
// opens the zigzag, which settles on the answer when near it, and the chain
// b, 2b, 3b holds all the way along.

import { C, tint } from "../draw.ts";
import { angleAt, dist, fmt, polar, toDeg, toRad, vec } from "../geo.ts";
import { lesson, term, type Readout } from "../scene.ts";
import cornerReflectorMirrorsImage from "../../images/corner-reflector-mirrors.svg";
import periscopeMirrorsImage from "../../images/periscope-mirrors.svg";

const B = vec(-7, 0.3);
const LONGER_LEG = 12.6;
const ANSWER = Math.PI / 7;
// Below 30° the links reach outward in order (Q before A, P before C).
const MIN_DEG = 18;
const MAX_DEG = 29;
/** The slider settles on the exact answer when it comes this close. */
const MAGNET = toRad(0.25);

const LINK = C.gold;
const ONE = C.blue;
const TWO = C.green;
const THREE = C.pink;

export default lesson((s) => {
  const apex = s.slider({
    label: "angle at B",
    at: vec(-7.4, -4.3),
    width: 5,
    min: MIN_DEG,
    max: MAX_DEG,
    value: toDeg(ANSWER),
    format: () => "",
  });

  const figure = () => {
    const chosen = toRad(apex.value);
    const b = Math.abs(chosen - ANSWER) < MAGNET ? ANSWER : chosen;
    const link = (LONGER_LEG * Math.sin(b)) / Math.max(Math.sin(3 * b), Math.sin(4 * b));
    const at = (k: number) => polar(B, (link * Math.sin(k * b)) / Math.sin(b), k % 2 ? b / 2 : -b / 2);
    return { b, Q: at(1), P: at(2), A: at(3), Cc: at(4) };
  };

  return {
    idea: {
      title: "A chain of equal links",
      text: "Four equal gold links zigzag out from $B$, $BQ = QP = PA = AC$, and each link closes an isosceles triangle whose exterior angle feeds the next. Calling the angle at $B$ simply $b$, that chain gives $b$ at $P$, then $2b$ at $Q$ and at $A$, then $3b$ at $P$ and at $C$, for any opening. When triangle $ABC$ is isosceles, $BA = BC$, its angle at $A$ matches the $3b$ at $C$, so $b + 3b + 3b = 180^\\circ$ and $b = \\tfrac{180^\\circ}{7} \\approx 25.7^\\circ$.",
    },

    likes: [
      {
        title: "Bouncing a ball into a corner",
        text: "Roll a ball into a narrow V between two walls and each time it bounces it leaves at a steeper angle than before, steeper by exactly the angle of the V. The zigzag here climbs the same way: the links meet the sides at $b$, then $2b$, then $3b$. Here equal links, not bounces, force each step, but the reason is the same: an exterior angle is the sum of the two far angles.",
      },
      {
        title: "Following a trail of clues",
        text: "In a treasure hunt you do not need to know where the prize is to start; each clue tells you where the next one is. The chase works the same way: call the unknown angle $b$ and let each isosceles triangle or exterior angle lead to the next, until the last clue, $BA = BC$, turns the trail into an equation you can solve.",
      },
    ],

    uses: [
      {
        title: "Corner reflectors",
        text: "A ray bouncing between two mirrors set at an angle $\\phi$ is turned through $2\\phi$ in all, wherever it comes in: chasing angles round the triangle it makes with the mirrors shows the angle of entry cancels. With the mirrors at $90^\\circ$ the ray is sent straight back the way it came, and the same idea with three mirrors in a cube corner is behind the reflectors on a bicycle.",
        tags: ["light", "travel"],
        image: {
          src: cornerReflectorMirrorsImage,
          caption: "Two mirrors at a right angle: a ray bounces off both and goes straight back the way it came, as in a bicycle reflector.",
          alt: "Two blue mirrors meeting at a right angle, a pink ray coming in, bouncing off each mirror and leaving parallel to its path in, with the triangle the ray makes with the mirrors in dashed gold and marked 90°.",
        },
      },
      {
        title: "Looking through a periscope",
        text: "A periscope has two parallel mirrors, each at $45^\\circ$ to the tube. Light coming in level meets the top mirror at $45^\\circ$, leaves it at $45^\\circ$, and so is turned through $90^\\circ$ down the tube; the second mirror, parallel to the first, turns it back through $90^\\circ$ by the same chase. The light comes out travelling the way it went in, just lower down, at your eye.",
        tags: ["light"],
        image: {
          src: periscopeMirrorsImage,
          caption: "A periscope: two parallel mirrors at 45° turn the light down the tube and back again, so it reaches your eye travelling the way it set off.",
          alt: "A purple upright tube with a window at top left and bottom right and two parallel blue mirrors at 45° inside; a dashed gold light path runs from a tree, down the tube, and out to a person's eye, with a 45° mark at the top mirror.",
        },
      },
    ],

    draw(g) {
      const { b, Q, P, A, Cc } = figure();
      const solved = Math.abs(7 * b - Math.PI) < 1e-9;

      g.polygon([B, A, Cc], { fill: tint(g.accent, 0.1), stroke: null });
      g.polygon([B, Q, P], { fill: tint(ONE, 0.16), stroke: null });
      g.polygon([Q, P, A], { fill: tint(TWO, 0.16), stroke: null });
      g.polygon([P, A, Cc], { fill: tint(THREE, 0.16), stroke: null });

      g.segment(B, A);
      g.segment(B, Cc);
      for (const [p, q] of [[B, Q], [Q, P], [P, A], [A, Cc]]) {
        g.segment(p, q, { color: LINK, width: 4 });
        g.ticks(p, q, 1, { color: LINK });
      }

      g.angle(A, B, Cc, { color: ONE, r: 64, label: "b", term: "b" });
      g.angle(Q, P, B, { color: ONE, r: 34, label: "b" });
      g.angle(A, Q, P, { color: TWO, r: 26, label: "2b" });
      g.angle(Q, A, P, { color: TWO, r: 30, label: "2b" });
      g.angle(A, P, Cc, { color: THREE, r: 24, label: "3b" });
      g.angle(A, Cc, P, { color: THREE, r: 24, label: "3b" });
      g.angle(B, A, Cc, { color: THREE, r: 52, label: solved ? "3b" : true });

      g.point(B, { label: "B" });
      g.point(Q, { label: "Q" });
      g.point(A, { label: "A" });
      g.label(P, "P", { dx: 4, dy: -20 });
      g.point(P);
      g.label(Cc, "C", { dx: 12, dy: -16 });
      g.point(Cc);
    },

    readout() {
      const { b, Q, P, A, Cc } = figure();
      const deg = (a: number): string => `${fmt(toDeg(a), 1)}^\\circ`;
      const isosceles = Math.abs(dist(B, A) - dist(B, Cc)) < 1e-6;
      const rows: Readout[] = [
        {
          label: isosceles ? "Legs — isosceles" : "Legs — not isosceles",
          tex: `BA = ${fmt(dist(B, A), 2)},\\quad BC = ${fmt(dist(B, Cc), 2)}`,
          tone: isosceles ? "good" : "warn",
        },
        { label: "At P", tex: `\\angle QPB = b = ${deg(angleAt(Q, P, B))}` },
        { label: "At Q (and at A)", tex: `\\angle AQP = 2b = ${deg(angleAt(A, Q, P))}` },
        { label: "At P (and at C)", tex: `\\angle APC = 3b = ${deg(angleAt(A, P, Cc))}` },
        {
          label: "Triangle ABC",
          tex: `b + 3b + \\angle BAC = ${deg(b)} + ${deg(3 * b)} + ${deg(angleAt(B, A, Cc))} = 180^\\circ`,
        },
      ];
      return rows;
    },

    key() {
      const { b } = figure();
      const solved = Math.abs(7 * b - Math.PI) < 1e-9;
      const value = term("b", `${fmt(toDeg(b), 1)}^\\circ`);
      return solved
        ? { label: "Angle at B, legs equal: 180° ÷ 7", tex: `b = ${value}`, tone: "good" }
        : { label: "Angle at B, legs not equal", tex: `b = ${value}`, tone: "warn" };
    },
  };
});
