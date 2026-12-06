// Equal sides if and only if equal base angles. The finished figure drops the
// altitude from the apex and shades the two right triangles it makes: HL
// turns equal sides into equal angles, SA turns equal angles into equal sides.

import { C, tint } from "../draw.ts";
import { angleAt, clamp, dist, fmt, toDeg, type Vec } from "../geo.ts";
import { agree, holds } from "../kit/triangles-centres.ts";
import { lesson } from "../scene.ts";
import gableRaftersImage from "../../images/gable-rafters.svg";
import tree45DegreesImage from "../../images/tree-45-degrees.svg";

const BASE = -2.8;
const FOOT: Vec = { x: 0, y: BASE };

const SIDES = C.gold;
const ANGLES = C.pink;
const ALTITUDE = C.cyan;

export default lesson((s) => {
  const A = s.point(0, 3.4, { label: "A", constrain: (p) => ({ x: 0, y: clamp(p.y, 0.2, 4.2) }) });
  const V = s.point(3.6, BASE, { label: "C", constrain: (p) => ({ x: clamp(p.x, 1.5, 6.5), y: BASE }) });
  // B mirrors C in the axis through A, which is what keeps the triangle isosceles.
  const mirror = (): Vec => ({ x: -V.x, y: BASE });

  return {
    idea: {
      title: "Equal sides, equal base angles",
      text: "The altitude from $A$ meets the base at $X$ and splits the triangle into two shaded right triangles $AXB$ and $AXC$ that share the leg $AX$. If $AB = AC$, they have equal hypotenuses, so by HL they are congruent and $\\angle B = \\angle C$. If instead $\\angle B = \\angle C$, they have equal acute angles, so by SA they are congruent and $AB = AC$. Equal sides and equal base angles always come together.",
    },

    likes: [
      {
        title: "Folding a paper triangle in half",
        text: "Cut out a triangle with two equal sides and fold it so that $B$ lands on $C$. The fold runs down the altitude $AX$, the two equal sides lie exactly on top of each other, and so do the two base angles. The fold is the pair of congruent right triangles from the proof.",
      },
      {
        title: "Hanging a picture on one nail",
        text: "A picture hangs from a single nail on a cord tied to two hooks. If the cord is tied so the two halves are equally long, the picture hangs level and the cord makes the same angle with the frame at both hooks. Shift the knot so the halves differ, and the picture tilts: equal sides and equal angles come together.",
      },
    ],

    uses: [
      {
        title: "The 45 degree trick for heights",
        text: "To estimate how tall a tree or building is, walk back from it until you see its top at $45^\\circ$ above level, using a set square or a folded sheet of paper to sight along. The triangle you, the base and the top make has a right angle and two $45^\\circ$ angles, so it has two equal sides: the height above your eyes equals your distance from the base. Pace that distance out and add your eye height.",
        tags: ["navigation", "trade-tricks"],
        image: {
          src: tree45DegreesImage,
          caption: "The 45° trick: sighting a treetop at 45° makes a right triangle with two equal sides, so the tree's height above your eyes equals your distance from it.",
          alt: "A person sighting along a set square at a tree's top; a dashed gold right triangle from eye to trunk to treetop has the 45° angle marked and tick marks on its two equal sides.",
        },
      },
      {
        title: "Both sides of a gable roof",
        text: "On a symmetrical gable roof, the rafters on both sides are the same length and meet at the ridge above the middle of the span. The two slopes then meet the walls at the same angle, so the roofer only needs to work out the pitch once, and the tiles on both sides sit at the same slope.",
        tags: ["building", "carpentry"],
        image: {
          src: gableRaftersImage,
          caption: "A gable roof: equal rafters meet above the middle of the span, so both slopes meet the walls at the same angle and one pitch serves both sides.",
        },
      },
    ],

    draw(g) {
      const B = mirror();
      g.polygon([A, FOOT, B], { fill: tint(C.blue, 0.22), stroke: null });
      g.polygon([A, FOOT, V], { fill: tint(C.violet, 0.22), stroke: null });
      g.segment(B, V);

      for (const end of [B, V]) {
        g.segment(A, end, { color: SIDES });
        g.ticks(A, end, 1, { color: SIDES });
      }
      g.angle(A, B, V, { color: ANGLES, fill: true, r: 32 });
      g.angle(A, V, B, { color: ANGLES, fill: true, r: 32 });
      g.segment(A, FOOT, { color: ALTITUDE, width: 2.5, dash: [7, 5] });
      g.angle(A, FOOT, V, { color: ALTITUDE, r: 15, width: 2 });
      g.point(FOOT, { color: ALTITUDE });
      g.label(FOOT, "X", { color: ALTITUDE, bold: true, dy: -18 });

      g.point(B, { color: g.accent });
      g.label(B, "B", { color: g.accent, bold: true, dx: -18, dy: 18 });
    },

    readout() {
      const B = mirror();
      const AB = dist(A, B);
      const AC = dist(A, V);
      const atB = angleAt(A, B, V);
      const atC = angleAt(A, V, B);
      const BX = dist(B, FOOT);
      const XC = dist(FOOT, V);
      return [
        { label: "Sides", tex: `AB = ${fmt(AB, 2)},\\quad AC = ${fmt(AC, 2)}`, tone: holds(agree(AB, AC)) },
        {
          label: "Base angles",
          tex: `\\angle B = ${fmt(toDeg(atB))}^\\circ,\\quad \\angle C = ${fmt(toDeg(atC))}^\\circ`,
          tone: holds(agree(atB, atC)),
        },
        { label: "Shared leg", tex: `AX = ${fmt(dist(A, FOOT), 2)}` },
        { label: "Halves of the base", tex: `BX = ${fmt(BX, 2)},\\quad XC = ${fmt(XC, 2)}`, tone: holds(agree(BX, XC)) },
      ];
    },
  };
});
