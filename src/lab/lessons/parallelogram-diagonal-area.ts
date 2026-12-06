// The area of a parallelogram from its diagonals: they bisect each other at E
// and cross at an angle θ, cutting it into four triangles, each with sides
// ½d₁ and ½d₂ about an angle whose sine is sin θ. The finished figure tints
// the four triangles and marks the halves and the angle θ.

import { C, tint } from "../draw.ts";
import { angleAt, clamp, dist, fmt, mid, toDeg, vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import kiteCrossedSticksImage from "../../images/kite-crossed-sticks.svg";

const A = vec(-2.5, -3.2);
const MIN_BASE = 2.5;
const MAX_BASE = 4.8;
const TOP_MIN = -0.8;
const TOP_MAX = 3.6;

const THETA = C.violet;
const SIDE = C.gold;

export default lesson((s) => {
  const B = s.point(1.7, A.y, { label: "B" });
  const D = s.point(-0.4, 2.2, { label: "D" });
  // The top side may overhang the base by at most the base's own length.
  B.constrain = (p) => vec(clamp(p.x, A.x + Math.max(MIN_BASE, Math.abs(D.x - A.x)), A.x + MAX_BASE), A.y);
  D.constrain = (p) => {
    const b = B.x - A.x;
    return vec(clamp(p.x, A.x - b, A.x + b), clamp(p.y, TOP_MIN, TOP_MAX));
  };

  const measure = () => {
    const b = B.x - A.x;
    const Cc = vec(D.x + b, D.y);
    const E = mid(A, Cc);
    return { b, Cc, E, d1: dist(A, Cc), d2: dist(B, D), theta: angleAt(A, E, B), h: D.y - A.y };
  };

  return {
    idea: {
      title: "Area from the diagonals",
      text: "A parallelogram's area can be read off its diagonals alone: $\\tfrac12 d_1 d_2 \\sin\\theta$, where $d_1 = AC$ and $d_2 = BD$ cross at the angle $\\theta$. The diagonals bisect each other at $E$, so they cut the parallelogram into four triangles, each with sides $\\tfrac12 d_1$ and $\\tfrac12 d_2$ about an angle of $\\theta$ or $180^\\circ - \\theta$, which have the same sine. Each triangle has area $\\tfrac12 \\cdot \\tfrac12 d_1 \\cdot \\tfrac12 d_2 \\sin\\theta = \\tfrac18 d_1 d_2 \\sin\\theta$, and four of them make $\\tfrac12 d_1 d_2 \\sin\\theta$.",
    },

    likes: [
      {
        title: "Cutting a tray bake corner to corner",
        text: "Cut a slanted tray bake along both diagonals and the four pieces look nothing alike, two long and thin, two short and wide. Yet they are the same size: each has the same two half-diagonals for sides and the same sine of the angle between them, so everyone gets a quarter.",
      },
    ],
    uses: [
      {
        title: "Covering a kite",
        text: "A kite is built on two crossed sticks, its diagonals. With sticks $90$ cm and $60$ cm long crossing at right angles, $\\sin 90^\\circ = 1$ and the sail needs $\\tfrac12 \\cdot 90 \\cdot 60 = 2700$ square centimetres of fabric, before a hem. The same four triangles round the crossing give $\\tfrac12 d_1 d_2 \\sin\\theta$ for any four-sided shape whose diagonals cross inside it.",
        tags: ["art", "sport"],
        image: {
          src: kiteCrossedSticksImage,
          caption: "The kite's crossed sticks, 90 cm and 60 cm at right angles, split the sail into four triangles that together cover ½ · 90 · 60 square centimetres.",
          alt: "A red and white kite on two crossed wooden sticks labelled 90 and 60 with a right-angle mark, its four triangular panels pulled slightly apart and each outlined in gold dashes.",
        },
      },
    ],

    draw(g) {
      const { Cc, E } = measure();
      g.polygon([A, B, E], { fill: tint(THETA, 0.22), stroke: null });
      g.polygon([Cc, D, E], { fill: tint(THETA, 0.22), stroke: null });
      g.polygon([B, Cc, E], { fill: tint(SIDE, 0.14), stroke: null });
      g.polygon([D, A, E], { fill: tint(SIDE, 0.14), stroke: null });
      g.polygon([A, B, Cc, D], { color: g.accent, term: "area" });
      g.segment(A, Cc, { color: C.ink, width: 2.5 });
      g.segment(B, D, { color: C.ink, width: 2.5 });
      g.ticks(A, E, 1);
      g.ticks(E, Cc, 1);
      g.ticks(B, E, 2);
      g.ticks(E, D, 2);
      g.angle(A, E, B, { color: THETA, fill: true, r: 26, label: "θ" });
      g.point(E);
      g.label(E, "E", { dy: 20 });

      g.point(A, { color: g.accent });
      g.label(A, "A", { color: g.accent, dx: -14, dy: -14, bold: true });
      g.point(Cc, { color: g.accent });
      g.label(Cc, "C", { color: g.accent, dx: 14, dy: 14, bold: true });
    },

    readout() {
      const m = measure();
      return [
        {
          label: "Diagonals",
          tex: `d_1 = ${fmt(m.d1)},\\quad d_2 = ${fmt(m.d2)},\\quad \\theta = ${fmt(toDeg(m.theta), 0)}^\\circ`,
        },
        { label: "Base × height", tex: `bh = ${fmt(m.b)} \\cdot ${fmt(m.h)} = ${fmt(m.b * m.h)}`, tone: "good" },
      ];
    },

    key() {
      const m = measure();
      return {
        label: "Area from the diagonals",
        tex: `\\tfrac12 d_1 d_2 \\sin\\theta = ${term("area", fmt((m.d1 * m.d2 * Math.sin(m.theta)) / 2))}`,
        tone: "good",
      };
    },
  };
});
