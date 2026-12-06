// An isosceles trapezoid three ways: equal legs, equal base angles and equal
// diagonals all arrive together. Sliding the top base shows the three
// comparisons flip at the same moment. The finished figure drops the two
// altitudes, so the equalities can be read off two pairs of right triangles
// that are congruent exactly when the top base is centred.

import { C, tint } from "../draw.ts";
import { angleAt, clamp, dist, fmt, toDeg, vec } from "../geo.ts";
import { eq, GLASS, same } from "../kit/quadrilaterals.ts";
import { lesson } from "../scene.ts";
import splayedPlanterImage from "../../images/splayed-planter.svg";
import taperedWindowDiagonalsImage from "../../images/tapered-window-diagonals.svg";

const BASE_Y = -3.2;
const TOP_MIN = -0.4;
const TOP_MAX = 3.4;
const RIGHT = 7.2;
// Each altitude lands at least this far inside the bottom base, so the right
// triangles never collapse.
const OVERHANG = 0.8;
const MIN_TOP = 1.2;
// How close to symmetric the top base must be before it clicks into place.
const SNAP = 0.2;

const LEG = C.gold;
const ANGLE = C.pink;
const DIAGONAL = C.blue;
const ALTITUDE = C.green;

export default lesson((s) => {
  // The bottom base is symmetric about the y-axis: D is the mirror image of C.
  const Cc = s.point(6, BASE_Y, { label: "C" });
  const A = s.point(-2.2, 2.4, { label: "A" });
  const B = s.point(4.2, 2.4, { label: "B" });
  Cc.constrain = (p) => vec(clamp(p.x, Math.max(B.x, -A.x) + OVERHANG, RIGHT), BASE_Y);
  // A and B share the top base, so lifting either one lifts the other with it.
  A.constrain = (p) => {
    const x = clamp(p.x, -Cc.x + OVERHANG, B.x - MIN_TOP);
    B.y = clamp(p.y, TOP_MIN, TOP_MAX);
    return vec(Math.abs(x + B.x) < SNAP && -B.x <= B.x - MIN_TOP ? -B.x : x, B.y);
  };
  B.constrain = (p) => {
    A.y = clamp(p.y, TOP_MIN, TOP_MAX);
    const x = clamp(p.x, A.x + MIN_TOP, Cc.x - OVERHANG);
    return vec(Math.abs(x + A.x) < SNAP && -A.x >= A.x + MIN_TOP ? -A.x : x, A.y);
  };

  const measure = () => {
    const D = vec(-Cc.x, BASE_Y);
    return {
      D,
      X: vec(A.x, BASE_Y),
      Y: vec(B.x, BASE_Y),
      legs: [dist(A, D), dist(B, Cc)],
      base: [angleAt(A, D, Cc), angleAt(B, Cc, D)],
      upper: [angleAt(D, A, B), angleAt(Cc, B, A)],
      diagonals: [dist(A, Cc), dist(B, D)],
    };
  };

  return {
    idea: {
      title: "Legs, base angles and diagonals",
      text: "Equal legs, equal base angles and equal diagonals come together in a trapezoid: any one of them brings the other two, and with the top base off centre all three fail at once. The green altitudes $AX$ and $BY$ span the same parallels, so $AX = BY$. With equal legs the gold right triangles $AXD$ and $BYC$ are congruent (HL), giving $DX = YC$ and $\\angle D = \\angle C$; then $XC = DY$, so the blue right triangles $AXC$ and $BYD$ are congruent (LL) and $AC = BD$. The same triangles, read the other way, turn equal diagonals or equal base angles back into equal legs.",
    },

    likes: [
      {
        title: "Folding a paper trapezoid in half",
        text: "Cut an isosceles trapezoid out of paper and fold it along the line through the middles of its two bases. One leg lands exactly on the other, one base angle on the other and one diagonal on the other. That is why the three equalities arrive together: they are all the same fold, and losing any one of them means the halves no longer match.",
      },
      {
        title: "Building a sawhorse",
        text: "Seen end on, a sawhorse is an isosceles trapezoid: a short top bar, two splayed legs and the floor between their feet. Cut both legs to the same length and they meet the floor at the same angle, and a brace from each top corner to the opposite foot comes out the same length. Cut the legs unequal and all three of those go wrong together.",
      },
    ],

    uses: [
      {
        title: "Checking a tapered frame by its diagonals",
        text: "A builder setting out an isosceles trapezoid, such as a tapered window frame or raised bed, measures the two diagonals. Reading the right triangles backwards says this is enough: if the bases are parallel and the diagonals agree, the legs are equal and the base angles match, so the frame is symmetric without a protractor in sight.",
        tags: ["carpentry", "building", "trade-tricks"],
        image: {
          src: taperedWindowDiagonalsImage,
          caption: "A tapered window frame: if its top and bottom are parallel and its two diagonals measure the same, the frame is symmetric.",
          alt: "A wooden tapered window frame with blue glass, its two diagonals dashed and marked equal, equal legs ticked and equal base angles marked.",
        },
      },
      {
        title: "Cutting the sides of a splayed planter",
        text: "Each side of a planter that flares out towards the top is an isosceles trapezoid. Because its two base angles are equal, a woodworker can set the saw to one angle and cut both ends of every side panel without changing it, and the panels come out with equal legs that meet cleanly at the corners.",
        tags: ["carpentry", "gardening"],
        image: {
          src: splayedPlanterImage,
          caption: "A planter that flares out towards the top: each side is an isosceles trapezoid with equal base angles, so one saw setting cuts every panel.",
          alt: "A wooden planter wider at the top than the bottom, full of plants, its front panel outlined with equal legs ticked and its two base angles marked.",
        },
      },
    ],

    draw(g) {
      const m = measure();
      const { D, X, Y } = m;
      const equal = same(m.legs[0], m.legs[1]);

      g.polygon([D, Cc, B, A], { fill: GLASS, color: C.dim, width: 2 });
      g.chevrons(A, B, 1, { color: C.dim });
      g.chevrons(D, Cc, 1, { color: C.dim });

      g.polygon([A, X, Cc], { fill: tint(DIAGONAL, 0.1), stroke: null });
      g.polygon([B, Y, D], { fill: tint(DIAGONAL, 0.1), stroke: null });
      g.polygon([A, X, D], { fill: tint(LEG, 0.22), stroke: null });
      g.polygon([B, Y, Cc], { fill: tint(LEG, 0.22), stroke: null });

      g.segment(A, Cc, { color: DIAGONAL, width: 3 });
      g.segment(B, D, { color: DIAGONAL, width: 3 });
      g.segment(A, D, { color: LEG, width: 4 });
      g.segment(B, Cc, { color: LEG, width: 4 });
      if (equal) {
        g.ticks(A, D, 1, { color: LEG });
        g.ticks(B, Cc, 1, { color: LEG });
        g.ticks(D, X, 2, { color: C.ink });
        g.ticks(Y, Cc, 2, { color: C.ink });
      }
      g.angle(Cc, D, A, { color: ANGLE, fill: true, r: 30, label: true });
      g.angle(B, Cc, D, { color: ANGLE, fill: true, r: 30, label: true });

      g.segment(A, X, { color: ALTITUDE, width: 2.5, dash: [6, 5] });
      g.segment(B, Y, { color: ALTITUDE, width: 2.5, dash: [6, 5] });
      g.ticks(A, X, 3, { color: ALTITUDE });
      g.ticks(B, Y, 3, { color: ALTITUDE });
      g.angle(A, X, D, { color: ALTITUDE, r: 14, width: 2 });
      g.angle(B, Y, Cc, { color: ALTITUDE, r: 14, width: 2 });
      g.point(X, { color: ALTITUDE });
      g.label(X, "X", { color: ALTITUDE, dy: -18 });
      g.point(Y, { color: ALTITUDE });
      g.label(Y, "Y", { color: ALTITUDE, dy: -18 });

      g.point(D, { color: g.accent });
      g.label(D, "D", { color: g.accent, dx: -16, dy: 14, bold: true });
    },

    readout() {
      const m = measure();
      const compare = (label: string, left: string, right: string, values: number[], unit = "") => {
        const equal = same(values[0], values[1]);
        return {
          label,
          tex: `${left} = ${fmt(values[0], 2)}${unit} ${eq(equal)} ${right} = ${fmt(values[1], 2)}${unit}`,
          tone: equal ? ("good" as const) : ("warn" as const),
        };
      };
      const degrees = (pair: number[]): number[] => pair.map(toDeg);
      return [
        compare("Legs", "AD", "BC", m.legs),
        compare("Base angles", "\\angle D", "\\angle C", degrees(m.base), "^\\circ"),
        compare("Upper angles", "\\angle A", "\\angle B", degrees(m.upper), "^\\circ"),
        compare("Diagonals", "AC", "BD", m.diagonals),
      ];
    },
  };
});
