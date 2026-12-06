// The median of a trapezoid — the segment joining the midpoints of its legs —
// is parallel to the bases and as long as their average. The finished figure
// drops the two altitudes from the top base: they cut the median into a piece
// equal to the top base and two pieces that are half-scale copies of the
// overhangs, each piece coloured like the stretch of base it matches.

import { C, tint } from "../draw.ts";
import { clamp, dist, fmt, mid, vec } from "../geo.ts";
import { GLASS } from "../kit/quadrilaterals.ts";
import { lesson, term } from "../scene.ts";
import taperedLadderRungsImage from "../../images/tapered-ladder-rungs.svg";

const BASE_Y = -3.2;
const TOP_MIN = -0.6;
const TOP_MAX = 3.6;
const LEFT = -7.2;
const RIGHT = 7.2;
// The top base stays above the bottom one with at least this much overhang on
// each side, so both altitudes land inside the bottom base.
const OVERHANG = 0.7;
const MIN_TOP = 1.6;

const BASE = C.blue;
const LEFT_PIECE = C.gold;
const MIDDLE_PIECE = C.green;
const RIGHT_PIECE = C.orange;

export default lesson((s) => {
  const D = s.point(-6.2, BASE_Y, { label: "D" });
  const Cc = s.point(6.6, BASE_Y, { label: "C" });
  const A = s.point(-3.2, 2.2, { label: "A" });
  const B = s.point(1.8, 2.2, { label: "B" });

  D.constrain = (p) => vec(clamp(p.x, LEFT, A.x - OVERHANG), BASE_Y);
  Cc.constrain = (p) => vec(clamp(p.x, B.x + OVERHANG, RIGHT), BASE_Y);
  // A and B share the top base, so lifting either one lifts the other with it.
  A.constrain = (p) => {
    B.y = clamp(p.y, TOP_MIN, TOP_MAX);
    return vec(clamp(p.x, D.x + OVERHANG, B.x - MIN_TOP), B.y);
  };
  B.constrain = (p) => {
    A.y = clamp(p.y, TOP_MIN, TOP_MAX);
    return vec(clamp(p.x, A.x + MIN_TOP, Cc.x - OVERHANG), A.y);
  };

  const measure = () => {
    const X = mid(A, D);
    const Y = mid(B, Cc);
    return {
      X,
      Y,
      E: vec(A.x, BASE_Y),
      F: vec(B.x, BASE_Y),
      W: vec(A.x, X.y),
      Z: vec(B.x, X.y),
      top: dist(A, B),
      bottom: dist(D, Cc),
      median: dist(X, Y),
      height: A.y - BASE_Y,
    };
  };

  return {
    idea: {
      title: "The median is the average of the bases",
      text: "$X$ and $Y$ are the midpoints of the legs, and the median $XY$ joining them is parallel to the bases and exactly their average, $XY = \\tfrac12(AB + DC)$. Both midpoints sit half the trapezoid's height above $DC$, so $XY \\parallel DC$. The altitudes $AE$ and $BF$ cut the median into $WZ = AB$ and two end pieces: $AX$ is half of $AD$, so $\\triangle AXW$ is a half-scale copy of $\\triangle ADE$ and $XW = \\tfrac12 DE$, and likewise $ZY = \\tfrac12 FC$. Adding the matching colours, $XY = \\tfrac12 DE + AB + \\tfrac12 FC = \\tfrac12(AB + DC)$.",
    },

    likes: [
      {
        title: "A ladder that narrows to the top",
        text: "Picture a ladder whose sides lean in evenly, $50$ cm apart at the foot and $30$ cm apart at the top. The rungs are all parallel to the top and bottom, and the rung halfway up is exactly $40$ cm wide, the average of the two ends: going up, the width shrinks by the same amount for every step, so halfway up it has lost half the difference. The sides of the ladder are the legs, the top and bottom rungs are the bases, and the middle rung is the median.",
      },
    ],

    uses: [
      {
        title: "Cutting the rungs of a tapered ladder",
        text: "An orchard ladder narrows towards the top so it can lean into a tree. If its sides are $60$ cm apart at the foot and $30$ cm apart at the top, the rung halfway up must be cut $\\tfrac12(60 + 30) = 45$ cm long. The same halving finds every rung: the one halfway between the $45$ cm rung and the foot is $\\tfrac12(45 + 60) = 52.5$ cm.",
        tags: ["carpentry", "gardening"],
        image: {
          src: taperedLadderRungsImage,
          caption: "The rung halfway up a ladder 60 cm wide at the foot and 30 cm at the top is the average of the two, 45 cm.",
          alt: "A wooden ladder narrowing towards the top with five rungs, the bottom marked 60, the top 30 and the gold middle rung 45.",
        },
      },
    ],

    draw(g) {
      const { X, Y, E, F, W, Z } = measure();

      g.polygon([D, Cc, B, A], { fill: GLASS, color: C.dim, width: 2 });
      g.polygon([A, B, Z, W], { fill: tint(MIDDLE_PIECE, 0.12), stroke: null });
      g.polygon([W, Z, F, E], { fill: tint(MIDDLE_PIECE, 0.12), stroke: null });
      g.polygon([A, D, E], { fill: tint(LEFT_PIECE, 0.12), stroke: null });
      g.polygon([A, X, W], { fill: tint(LEFT_PIECE, 0.3), stroke: null });
      g.polygon([B, F, Cc], { fill: tint(RIGHT_PIECE, 0.12), stroke: null });
      g.polygon([B, Z, Y], { fill: tint(RIGHT_PIECE, 0.3), stroke: null });

      g.chevrons(A, B, 1, { color: BASE });
      g.chevrons(D, Cc, 1, { color: BASE });
      g.ticks(A, X, 1);
      g.ticks(X, D, 1);
      g.ticks(B, Y, 2);
      g.ticks(Y, Cc, 2);

      g.segment(A, E, { color: C.ink, width: 2, dash: [6, 5] });
      g.segment(B, F, { color: C.ink, width: 2, dash: [6, 5] });
      g.angle(A, E, Cc, { r: 14, width: 2 });
      g.angle(B, F, Cc, { r: 14, width: 2 });
      g.angle(A, W, Z, { r: 14, width: 2 });
      g.angle(B, Z, Y, { r: 14, width: 2 });

      const piece = { width: 6 };
      g.segment(D, E, { ...piece, color: LEFT_PIECE });
      g.segment(E, F, { ...piece, color: MIDDLE_PIECE });
      g.segment(F, Cc, { ...piece, color: RIGHT_PIECE });
      g.segment(A, B, { ...piece, color: MIDDLE_PIECE });
      g.segment(X, Y, { color: g.accent, width: 10, term: "median" });
      g.segment(X, W, { ...piece, color: LEFT_PIECE });
      g.segment(W, Z, { ...piece, color: MIDDLE_PIECE });
      g.segment(Z, Y, { ...piece, color: RIGHT_PIECE });
      g.chevrons(X, Y, 1, { color: g.accent });

      for (const [p, name] of [[E, "E"], [F, "F"]] as const) {
        g.point(p);
        g.label(p, name, { dy: -18 });
      }
      for (const [p, name, dx] of [[W, "W", 14], [Z, "Z", -14]] as const) {
        g.point(p);
        g.label(p, name, { dx, dy: 14 });
      }
      g.point(X, { color: g.accent });
      g.label(X, "X", { color: g.accent, dx: -16, dy: 12, bold: true });
      g.point(Y, { color: g.accent });
      g.label(Y, "Y", { color: g.accent, dx: 16, dy: 12, bold: true });
    },

    readout() {
      const m = measure();
      return [
        { label: "Bases", tex: `AB = ${fmt(m.top)},\\quad DC = ${fmt(m.bottom)}` },
        { label: "Overhangs", tex: `DE = ${fmt(dist(D, m.E), 2)},\\quad FC = ${fmt(dist(m.F, Cc), 2)}` },
        {
          label: "Pieces of the median",
          tex: `XW = ${fmt(dist(m.X, m.W), 2)},\\quad WZ = ${fmt(dist(m.W, m.Z), 2)},\\quad ZY = ${fmt(dist(m.Z, m.Y), 2)}`,
        },
      ];
    },

    key() {
      const m = measure();
      return {
        label: "The median",
        tex: `XY = \\tfrac12(AB + DC) = ${term("median", fmt(m.median, 2))}`,
        tone: "good",
      };
    },
  };
});
