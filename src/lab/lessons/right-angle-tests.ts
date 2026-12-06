// Four ways to recognise a right triangle, all watching the same triangle:
// the two smaller angles are complementary; the squares on the two shorter
// sides add up to the square on the longest; the median to the longest side
// is half of it; the third vertex lies on the circle with that side as
// diameter. The finished figure shows all four on the one triangle, and they
// all light up together, or not at all.

import { C, tint } from "../draw.ts";
import {
  add, angleAt, both, dist, fmt, inBox, lerp, onCircle, perp, project, sub, toDeg,
  type Constraint, type Vec,
} from "../geo.ts";
import { labelAway, sq } from "../kit/triangles-measure.ts";
import { lesson, term, type Handle } from "../scene.ts";
import frameDiagonalsImage from "../../images/frame-diagonals.svg";
import setSquareDiameterImage from "../../images/set-square-diameter.svg";

const SNAP = 0.2; // stage units within which a corner clicks into a right angle
const RIGHT_TOLERANCE = 0.05; // degrees; snapped corners are exact, this absorbs rounding

const YES = C.green;
const FIRST = C.gold; // the angles at the two ends of the longest side
const SECOND = C.blue;
const MEDIAN = C.pink;

const CORNERS = [
  { name: "A", x: -1, y: 2.7, box: inBox(-4.5, 4.5, 0.6, 3.4) },
  { name: "B", x: 4, y: -2.2, box: inBox(1, 5, -3.4, -1.4) },
  { name: "C", x: -4, y: -2.2, box: inBox(-5, -1, -3.4, -1.4) },
];

/**
 * Pull a corner onto the nearest place that makes the triangle right-angled:
 * the circle on the other two corners as diameter (right angle here), or the
 * perpendicular to their side at either of them (right angle there).
 */
function snapRight(p1: Vec, p2: Vec): Constraint {
  return (p) => {
    const across = add(p1, perp(sub(p2, p1)));
    const targets = [
      onCircle(lerp(p1, p2, 0.5), dist(p1, p2) / 2)(p),
      project(p, p1, across),
      project(p, p2, add(p2, sub(across, p1))),
    ];
    const best = targets.reduce((a, b) => (dist(a, p) <= dist(b, p) ? a : b));
    return dist(best, p) < SNAP ? best : p;
  };
}

export default lesson((s) => {
  // A above, B lower right, C lower left: the boxes cannot overlap or line up,
  // so the triangle never flattens. Each corner snaps against the other two,
  // once they exist.
  const corners: Handle[] = [];
  CORNERS.forEach(({ name, x, y, box }, i) => {
    const snap: Constraint = (p) =>
      corners.length < 3 ? p : snapRight(corners[(i + 1) % 3], corners[(i + 2) % 3])(p);
    corners.push(s.point(x, y, { label: name, constrain: both(box, snap) }));
  });
  const names = CORNERS.map((c) => c.name);

  /** Sort the triangle around its longest side PQ; R is the corner opposite. */
  const read = () => {
    const opposite = corners.map((_, i) => dist(corners[(i + 1) % 3], corners[(i + 2) % 3]));
    const k = opposite.indexOf(Math.max(...opposite));
    const [r, p, q] = [k, (k + 1) % 3, (k + 2) % 3];
    const [R, P, Q] = [corners[r], corners[p], corners[q]];
    const M = lerp(P, Q, 0.5);
    const largest = toDeg(angleAt(P, R, Q));
    return {
      R, P, Q, M,
      nameR: names[r], nameP: names[p], nameQ: names[q],
      long: opposite[r], sideP: opposite[p], sideQ: opposite[q],
      largest,
      atP: toDeg(angleAt(R, P, Q)),
      atQ: toDeg(angleAt(R, Q, P)),
      median: dist(R, M),
      right: Math.abs(largest - 90) < RIGHT_TOLERANCE,
    };
  };

  return {
    idea: {
      title: "Four tests for a right angle",
      text: "A right angle can only sit opposite the longest side, drawn thick, and four tests on the one triangle each detect it, all lighting up together or not at all. The angles total $180^\\circ$, so the largest is $90^\\circ$ exactly when the other two are complementary. The squares on the two shorter sides add up to the square on the longest only for a right triangle, beating it when the triangle is acute and falling short when it is obtuse. The median to the longest side is half of it exactly when the far corner lies on the circle with that side as diameter, which is when its angle is right: outside the circle it is acute, inside obtuse.",
    },

    likes: [
      {
        title: "Tearing off the corners",
        text: "Cut a right-angled triangle from paper and tear off its two sharp corners. Put them side by side and together they make a perfect square corner, exactly as big as the one left behind. Try it with any other triangle and the two smaller corners will not make a square corner together.",
      },
      {
        title: "Looking across a round table",
        text: "Sit anywhere at the edge of a round table and point at two people sitting directly opposite each other. Your arms always make a right angle. Pull your chair back from the table and the angle narrows; lean in past the edge and it opens wider.",
      },
    ],

    uses: [
      {
        title: "Are the diagonals equal?",
        text: "Carpenters check that a frame, a drawer or a door opening is truly rectangular by measuring both diagonals with a tape. The diagonals of a four-sided frame with parallel opposite sides cut each other in half. If they are equal too, their crossing point is equally far from all four corners, which is the median test: every corner is a right angle.",
        tags: ["carpentry", "trade-tricks"],
        image: {
          src: frameDiagonalsImage,
          caption: "Checking a frame with a tape: when both diagonals measure the same, every corner is a right angle.",
          alt: "A rectangular wooden frame with a red tape measure at one corner, dashed gold diagonals crossing at a gold centre point, equal tick marks on the four halves and right-angle marks in the corners.",
        },
      },
      {
        title: "Finding a diameter with a set square",
        text: "Put the square corner of a set square or a sheet of paper on the edge of a round plate or a disc of wood, and mark where its two edges cross the rim. Because the right angle sits on the circle, those two marks are the ends of a diameter. Do it twice, and the diameters cross at the centre.",
        tags: ["carpentry", "trade-tricks"],
        image: {
          src: setSquareDiameterImage,
          caption: "Finding a diameter: with a set square's corner on the rim of a disc, the two points where its edges cross the rim are the ends of a diameter.",
          alt: "A round wooden disc with a teal set square whose right-angled corner touches the bottom of the rim, gold dots where its edges cross the rim, and a dashed gold diameter between them.",
        },
      },
    ],

    draw(g) {
      const { R, P, Q, M, long, right, largest } = read();
      const verdict = right ? YES : C.ink;

      g.circle(M, long / 2, {
        color: right ? YES : C.dim, width: 2, dash: right ? [] : [7, 6],
        fill: right ? tint(YES, 0.07) : undefined,
      });
      g.polygon([R, P, Q], { fill: "rgba(255, 255, 255, 0.05)", color: C.ink });
      g.segment(P, Q, { color: g.accent, width: 5 });
      g.angle(P, R, Q, { color: verdict, fill: true, r: 30, square: right, label: `${fmt(largest)}°`, term: "largest" });

      g.angle(R, P, Q, { color: FIRST, fill: true, r: 34, label: true });
      g.angle(R, Q, P, { color: SECOND, fill: true, r: 34, label: true });
      g.segment(R, M, { color: MEDIAN, dash: right ? [] : [7, 5] });
      g.ticks(P, M, 2);
      g.ticks(M, Q, 2);
      if (right) g.ticks(R, M, 2, { color: MEDIAN });
      g.point(M, { color: MEDIAN });
      labelAway(g, M, "M", R, { color: MEDIAN });

      const kind = right ? "right triangle" : largest < 90 ? "acute triangle" : "obtuse triangle";
      g.label({ x: 0, y: 4.5 }, kind, { color: right ? YES : C.dim, size: 20, bold: true });
    },

    readout() {
      const { nameR, nameP, nameQ, long, sideP, sideQ, largest, atP, atQ, median, right } = read();
      const tone = right ? "good" : "warn";
      const side = (x: string, y: string): string => [x, y].sort().join("");
      const longName = side(nameP, nameQ);
      const place = right ? "on" : largest < 90 ? "outside" : "inside";
      return [
        {
          label: "Other two angles",
          tex: `\\angle ${nameP} + \\angle ${nameQ} = ${fmt(atP)}^\\circ + ${fmt(atQ)}^\\circ = ${fmt(atP + atQ)}^\\circ`,
          tone,
        },
        {
          // sideP is the side opposite P, so it joins R and Q; likewise sideQ.
          label: "Squares of the sides",
          tex: `${side(nameR, nameQ)}^2 + ${side(nameR, nameP)}^2 = ${fmt(sq(sideP) + sq(sideQ))},\\quad ${longName}^2 = ${fmt(sq(long))}`,
          tone,
        },
        {
          label: `Median to $${longName}$`,
          tex: `${nameR}M = ${fmt(median, 2)},\\quad \\tfrac12 ${longName} = ${fmt(long / 2, 2)}`,
          tone,
        },
        {
          label: `Circle on diameter $${longName}$`,
          tex: `${nameR} \\text{ is ${place} the circle}`,
          tone,
        },
      ];
    },

    key() {
      const { nameR, largest, right } = read();
      return {
        label: "Largest angle",
        tex: `\\angle ${nameR} = ${term("largest", `${fmt(largest)}^\\circ`)}`,
        tone: right ? "good" : "plain",
      };
    },
  };
});
