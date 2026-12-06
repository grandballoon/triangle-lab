// The three perpendicular bisectors of a triangle meet at the circumcenter O,
// the centre of the circle through the vertices. The finished figure shows
// all three bisectors through O, the three equal radii and the circle, with
// the two shaded halves of the triangle OAB that show why O is equally far
// from A and B. O's label says where it sits: inside an acute triangle, on
// the hypotenuse of a right one, outside an obtuse one.

import { C, tint } from "../draw.ts";
import { add, angleAt, circumcenter, clamp, dist, fmt, mid, perp, scale, sub, toDeg, type Vec } from "../geo.ts";
import { agree, holds } from "../kit/triangles-centres.ts";
import { lesson, term } from "../scene.ts";
import brokenPlateImage from "../../images/broken-plate.svg";
import terrainTrianglesImage from "../../images/terrain-triangles.svg";

const BASE = -1;
// How far below AB the circumcenter may sink before C is stopped.
const DEPTH = 3.4;
const SNAP = 0.2;

const OF_AB = C.gold;
const OF_AC = C.blue;
const OF_BC = C.pink;
const RADIUS = C.green;

type Kind = "acute" | "right" | "obtuse";

export default lesson((s) => {
  // AB stays level and C stays above it and between its ends, so the angles
  // at A and B are acute and only the angle at C decides the triangle's kind.
  const A = s.point(-3.2, BASE, { label: "A", constrain: (p) => ({ x: clamp(p.x, -4.5, -1.2), y: BASE }) });
  const B = s.point(3.2, BASE, { label: "B", constrain: (p) => ({ x: clamp(p.x, 1.2, 4.5), y: BASE }) });

  const V = s.point(1, 3.5, {
    label: "C",
    constrain: (p) => {
      const m = mid(A, B);
      const half = dist(A, B) / 2;
      const x = clamp(p.x, A.x + 0.8, B.x - 0.8);
      // O sits (h² − d₁d₂) / 2h above AB, where h is C's height and d₁, d₂
      // the parts its foot cuts AB into; this is the h that puts O at −DEPTH.
      const lowest = -DEPTH + Math.sqrt(DEPTH * DEPTH + (x - A.x) * (B.x - x));
      const q = { x, y: clamp(p.y, BASE + lowest, 4.2) };
      // Near the semicircle on AB, land on it: the angle at C is exactly 90°.
      const r = dist(q, m);
      return Math.abs(r - half) < SNAP ? add(m, scale(sub(q, m), half / r)) : q;
    },
  });

  const kindOf = (): Kind => {
    const gap = dist(B, V) ** 2 + dist(A, V) ** 2 - dist(A, B) ** 2;
    return Math.abs(gap) < 1e-6 ? "right" : gap > 0 ? "acute" : "obtuse";
  };

  return {
    idea: {
      title: "The circumcenter",
      text: "A point on the perpendicular bisector of $AB$ is equally far from $A$ and $B$: the two shaded right triangles share a side and have equal halves of $AB$ at $M$, so they are congruent. The point $O$ where the bisectors of $AB$ and $AC$ cross is therefore equally far from all three vertices, which puts it on the bisector of $BC$ as well. All three meet at the circumcenter $O$, and the circle round $O$ with radius $R = OA$ passes through $A$, $B$ and $C$. $O$ lies inside an acute triangle, on the hypotenuse of a right one, and outside an obtuse one.",
    },

    likes: [
      {
        title: "Choosing a fair meeting spot",
        text: "Two friends want to meet somewhere equally far from both their houses. Every fair spot lies on one straight line, crossing the road between the houses at its midpoint at a right angle: the perpendicular bisector. Add a third friend, and only the one spot where two of those lines cross is fair to all three. If the three houses are spread in a flat, obtuse triangle, that spot lands outside the triangle, just as $O$ does.",
      },
      {
        title: "Sitting round a campfire",
        text: "Everyone who sits the same distance from a fire sits on one circle around it. If three people have already sat down, there is exactly one place the fire could be so that all three are equally warm, and it is the centre $O$ of the circle through $A$, $B$ and $C$.",
      },
    ],

    uses: [
      {
        title: "How big was the broken plate?",
        text: "Archaeologists often find only a curved piece of the rim of a pot or plate, yet want its original size. One way is to mark three points along the rim and join them into two chords. The perpendicular bisectors of those chords cross at the centre of the whole rim, and the distance from there to the rim is its radius.",
        tags: ["home"],
        image: {
          src: brokenPlateImage,
          caption: "A broken plate rim: the perpendicular bisectors of two chords between three rim points cross at the centre of the whole plate.",
          alt: "A curved fragment of a plate rim with three gold points, two dashed chords and their perpendicular bisectors meeting at a centre, and a faint dashed circle showing the whole plate.",
        },
      },
      {
        title: "Turning survey points into a landscape",
        text: "Mapping software and game engines build terrain by joining measured points into triangles. A popular rule, the Delaunay triangulation, picks the triangles so that no other point lies inside any triangle's circumcircle. This avoids long thin slivers, so the surface between the points looks natural and smooth.",
        tags: ["game-design", "navigation"],
        image: {
          src: terrainTrianglesImage,
          caption: "A landscape built from survey points: in a Delaunay triangulation no other point lies inside any triangle's circumcircle.",
          alt: "Low-poly green hills made of triangles joining survey points, with one triangle highlighted and its dashed circumcircle holding no other point.",
        },
      },
    ],

    draw(g) {
      const O = circumcenter(A, B, V);
      const M = mid(A, B);
      const bisector = (a: Vec, b: Vec, color: string, ticks: number): void => {
        const m = mid(a, b);
        const up = add(m, perp(sub(b, a)));
        g.line(m, up, { color, width: 1.5, dash: [7, 6] });
        g.angle(up, m, b, { color, r: 13, width: 2 });
        g.ticks(a, m, ticks, { color });
        g.ticks(m, b, ticks, { color });
      };

      g.polygon([A, B, V], { fill: "rgba(255, 255, 255, 0.05)" });
      g.polygon([O, M, A], { fill: tint(C.blue, 0.2), stroke: null });
      g.polygon([O, M, B], { fill: tint(C.violet, 0.2), stroke: null });
      g.circle(O, dist(O, A), { color: g.accent, fill: tint(g.accent, 0.08), term: "R" });
      bisector(A, B, OF_AB, 1);
      bisector(A, V, OF_AC, 2);
      bisector(B, V, OF_BC, 3);

      for (const [vertex, id] of [[A, "oa"], [B, "ob"], [V, "oc"]] as const) {
        g.segment(O, vertex, { color: RADIUS, width: 2.5, term: id });
        g.ticks(O, vertex, 1, { color: RADIUS });
      }
      g.point(M, { label: "M", color: OF_AB });

      const kind = kindOf();
      const color = { acute: C.green, right: C.gold, obtuse: C.red }[kind];
      g.angle(A, V, B, { color, fill: true, r: 30, label: true });
      g.point(O, { color: g.accent });
      g.label(O, "O", { color: g.accent, dx: 14, dy: -14, bold: true });
      g.label(O, { acute: "inside", right: "on the hypotenuse", obtuse: "outside" }[kind], { color, bold: true, dy: -22 });
    },

    readout() {
      const O = circumcenter(A, B, V);
      const [OA, OB, OC] = [A, B, V].map((vertex) => dist(O, vertex));
      const equal = holds(agree(OA, OB, OC));
      return [
        { label: "From $O$ to $A$", tex: `OA = ${term("oa", fmt(OA, 2))}`, tone: equal },
        { label: "From $O$ to $B$", tex: `OB = ${term("ob", fmt(OB, 2))}`, tone: equal },
        { label: "From $O$ to $C$", tex: `OC = ${term("oc", fmt(OC, 2))}`, tone: equal },
        {
          label: "Angle at $C$",
          tex: `\\angle C = ${fmt(toDeg(angleAt(A, V, B)))}^\\circ\\ \\text{(${kindOf()})}`,
        },
      ];
    },

    key() {
      const O = circumcenter(A, B, V);
      return { label: "Circumradius", tex: `R = ${term("R", fmt(dist(O, A), 2))}` };
    },
  };
});
