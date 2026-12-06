// Which properties of the diagonals force which quadrilateral. The learner
// holds the two diagonals themselves: each end can be swung about the crossing
// point and pulled in or out. Three switches impose "bisect each other",
// "perpendicular" and "equal"; whatever freedom is left shows which shape the
// conditions really force — and that perpendicular diagonals alone do not make
// a rhombus, though they do still give the area ½·d₁·d₂. The finished figure
// shades the triangles that prove whichever shape the diagonals now make.

import { C, tint } from "../draw.ts";
import { angleOf, clamp, dist, fmt, len, polar, polygonArea, sub, toDeg, toRad, vec, wrapAngle, type Vec } from "../geo.ts";
import { eq, same } from "../kit/quadrilaterals.ts";
import { lesson, type Handle, type Idea, type Readout } from "../scene.ts";
import kiteSailImage from "../../images/kite-sail.svg";
import stringCrossBedImage from "../../images/string-cross-bed.svg";

const P = vec(0, -0.2);
const MIN_REACH = 1.2;
const MAX_REACH = 4.1;
// The diagonals never come closer to lying along each other than this.
const MIN_GAP = toRad(25);
// With a switch off, a dragged end still clicks into place when it comes this
// close to satisfying the condition, so every shape can also be found by hand.
const SNAP_LENGTH = 0.12;
const SNAP_ANGLE = toRad(3);

const D1 = C.cyan;
const D2 = C.violet;

interface Kind {
  name: string;
  color: string;
}

const FORCED = "The two diagonals decide the shape: whether they bisect each other, cross at right angles and are equal is all it takes.";

/** Why diagonals like these force the shape named `kind`, said of the shaded triangles. */
const WHY: Record<string, string> = {
  parallelogram: "Diagonals that bisect each other make a parallelogram. The green triangles $APB$ and $CPD$ have $PA = PC$, $PB = PD$ and equal vertical angles at $P$, so they are congruent (SAS), giving $\\angle PAB = \\angle PCD$ and $AB \\parallel CD$; in the same way $BC \\parallel DA$.",
  rhombus: "Diagonals that bisect each other at right angles make a rhombus. The four pink triangles round $P$ are right triangles with legs $PA = PC$ and $PB = PD$, so they are congruent and their hypotenuses, the four sides, are equal.",
  rectangle: "Equal diagonals that bisect each other make a rectangle. Then $PA = PB = PC = PD$, so the four blue triangles round $P$ are isosceles, and each corner is one base angle from each of two neighbouring triangles: the four corners are equal, $90^\\circ$ each.",
  square: "Equal diagonals that bisect each other at right angles make a square: the four triangles round $P$ are congruent isosceles right triangles, so the sides are equal, as in a rhombus, and the corners are right angles, as in a rectangle.",
  kite: "A diagonal that is the perpendicular bisector of the other makes a kite, but not a rhombus: the sides pair up only next to each other. The diagonals still cross at right angles, so the shaded triangles $ABC$ and $ADC$ stand on $AC$ with heights $PB$ and $PD$, and the area is $\\tfrac12 AC\\,(PB + PD) = \\tfrac12 d_1 d_2$.",
  perpendicular: "Perpendicular diagonals alone do not make a rhombus, nor even a kite, with $P$ off centre. Still, the shaded triangles $ABC$ and $ADC$ stand on $AC$ with heights $PB$ and $PD$, so the area is $\\tfrac12 AC\\,(PB + PD) = \\tfrac12 d_1 d_2$.",
  quadrilateral: "Diagonals that neither bisect each other nor cross at right angles force nothing special: any quadrilateral can have them.",
};

export default lesson((s) => {
  const bisect = s.toggle("Bisect each other");
  const perpendicular = s.toggle("Perpendicular");
  const equal = s.toggle("Equal lengths");

  // The model: diagonal k points in direction angle[k] from P, reaching
  // reach[k][0] that way (to A or B) and reach[k][1] the opposite way (to C or D).
  const angle = [toRad(8), toRad(112)];
  const reach = [
    [3.9, 2.3],
    [2.6, 3.5],
  ];
  const at = (k: number, end: number): Vec => polar(P, reach[k][end], angle[k] + end * Math.PI);
  const total = (k: number): number => reach[k][0] + reach[k][1];
  /** The turn from diagonal `from` to diagonal `to`, in [−π, π). */
  const turnBetween = (from: number, to: number): number => wrapAngle(angle[to] - angle[from] + Math.PI) - Math.PI;
  const reachable = (r: number): boolean => r >= MIN_REACH && r <= MAX_REACH;

  /** Make diagonal `1 - master` obey the switches, leaving `master` alone where it can. */
  const resolve = (master: number): void => {
    const other = 1 - master;
    const offset = turnBetween(master, other);
    const turn = perpendicular.on ? Math.PI / 2 : clamp(Math.abs(offset), MIN_GAP, Math.PI - MIN_GAP);
    angle[other] = angle[master] + (offset < 0 ? -turn : turn);

    if (bisect.on) {
      for (const r of reach) r[0] = r[1] = (r[0] + r[1]) / 2;
    }
    if (equal.on) {
      // Rescale the other diagonal to the master's length, keeping the way P
      // divides it as far as the reach limits allow.
      const length = total(master);
      const share = reach[other][0] / total(other);
      const near = clamp(share * length, Math.max(MIN_REACH, length - MAX_REACH), Math.min(MAX_REACH, length - MIN_REACH));
      reach[other] = [near, length - near];
    }
  };

  const ends: Handle[][] = [
    [s.point(0, 0, { label: "A", color: D1 }), s.point(0, 0, { label: "C", color: D1 })],
    [s.point(0, 0, { label: "B", color: D2 }), s.point(0, 0, { label: "D", color: D2 })],
  ];
  /** Put every handle where the model says, bypassing the constraints that feed it. */
  const place = (): void => {
    ends.forEach((pair, k) =>
      pair.forEach((h, end) => {
        const p = at(k, end);
        h.x = p.x;
        h.y = p.y;
      }),
    );
  };
  const settle = (): void => {
    resolve(0);
    place();
  };
  settle();

  // Dragging an end swings its whole diagonal about P and sets how far that
  // end reaches; the rest of the figure then gives way as the switches demand.
  ends.forEach((pair, k) =>
    pair.forEach((h, end) => {
      h.constrain = (p) => {
        const v = sub(p, P);
        const other = 1 - k;
        if (len(v) > 1e-9) angle[k] = angleOf(v) - end * Math.PI;
        const offset = turnBetween(other, k);
        if (Math.abs(Math.abs(offset) - Math.PI / 2) < SNAP_ANGLE) {
          angle[k] = angle[other] + Math.sign(offset) * (Math.PI / 2);
        }

        let r = clamp(len(v), MIN_REACH, MAX_REACH);
        const partner = reach[k][1 - end];
        if (bisect.on) {
          if (Math.abs(2 * r - total(other)) < SNAP_LENGTH && reachable(total(other) / 2)) r = total(other) / 2;
          reach[k][1 - end] = r;
        } else if (Math.abs(r - partner) < SNAP_LENGTH) {
          r = partner;
        } else if (Math.abs(r + partner - total(other)) < SNAP_LENGTH && reachable(total(other) - partner)) {
          r = total(other) - partner;
        }
        reach[k][end] = r;
        resolve(k);
        place();
        return at(k, end);
      };
    }),
  );

  const measure = () => {
    const [[A, Cc], [B, D]] = ends;
    const d1 = dist(A, Cc);
    const d2 = dist(B, D);
    const theta = Math.abs(turnBetween(0, 1));
    const halved = reach.map((r) => same(r[0], r[1]));
    return {
      A,
      B,
      Cc,
      D,
      d1,
      d2,
      theta,
      halved,
      bisecting: halved[0] && halved[1],
      right: same(theta, Math.PI / 2),
      equalLong: same(d1, d2),
      area: polygonArea([A, B, Cc, D]),
    };
  };

  const classify = (m: ReturnType<typeof measure>): Kind => {
    if (m.bisecting && m.right && m.equalLong) return { name: "square", color: C.gold };
    if (m.bisecting && m.right) return { name: "rhombus", color: C.pink };
    if (m.bisecting && m.equalLong) return { name: "rectangle", color: C.blue };
    if (m.bisecting) return { name: "parallelogram", color: C.green };
    // One diagonal is the perpendicular bisector of the other.
    if (m.right && (m.halved[0] || m.halved[1])) return { name: "kite", color: C.orange };
    return { name: "quadrilateral", color: C.ink };
  };

  return {
    idea: (): Idea => {
      settle();
      const m = measure();
      const kind = classify(m).name;
      const why = WHY[kind === "quadrilateral" && m.right ? "perpendicular" : kind];
      return { title: "What the diagonals force", subtitle: `Now: a ${kind}`, text: `${FORCED} ${why}` };
    },

    likes: [
      {
        title: "Tying two sticks into a kite frame",
        text: "Lash two sticks together and stretch string round their four ends. Tie each stick at its middle and the string makes a parallelogram; cross them at right angles as well and it makes a diamond; use two equal sticks tied at their middles and it makes a rectangle; do all three and it is a square. Where and how you tie the sticks decides the shape.",
      },
      {
        title: "Covering a kite",
        text: "A traditional kite has its crossbar at right angles to the spine, but not at the spine's middle. However far up the crossbar sits, the paper needed to cover it is half the rectangle the two sticks would fill, $\\tfrac12 d_1 d_2$, because the crossbar cuts the kite into two triangles standing on it.",
      },
    ],

    uses: [
      {
        title: "Marking out a rectangular bed with string",
        text: "To mark out a rectangular flower bed without a set square, take two equal lengths of string and peg them so they cross at their midpoints. The four ends are the corners of a rectangle: equal diagonals that bisect each other force all four right angles.",
        tags: ["gardening", "trade-tricks"],
        image: {
          src: stringCrossBedImage,
          caption: "Marking out a flower bed: two equal strings pegged to cross at their midpoints put the four pegs at the corners of a rectangle.",
          alt: "A soil bed seen from above with two equal strings crossing at their midpoints, pegs at the four ends, and right angles marked at the corners.",
        },
      },
      {
        title: "Cutting fabric for a kite",
        text: "A kite with a $90$ cm spine and a $60$ cm crossbar at right angles to it needs a sail of $\\tfrac12 \\cdot 90 \\cdot 60 = 2700$ square centimetres, wherever along the spine the crossbar is fixed. That tells you how much ripstop to buy before you have decided on the exact shape.",
        tags: ["fiber-arts", "sport"],
        image: {
          src: kiteSailImage,
          caption: "A kite sail: with a 90 cm spine crossed at right angles by a 60 cm bar, the sail is half the 90 by 60 rectangle around it, 2700 square centimetres.",
          alt: "A red and cream kite with crossed wooden spars and a ribbon tail, inside a dashed rectangle labelled 90 and 60.",
        },
      },
    ],

    draw(g) {
      settle();
      const m = measure();
      const { A, B, Cc, D } = m;
      const kind = classify(m);
      const quad: Vec[] = [A, B, Cc, D];

      g.polygon(quad, { fill: tint(kind.color, 0.1), stroke: null });

      // Shade the triangles that show why the diagonals force this shape.
      if (m.bisecting && m.equalLong) {
        quad.forEach((p, i) => {
          const q = quad[(i + 1) % 4];
          g.polygon([p, P, q], { fill: tint(m.right ? C.gold : C.blue, i % 2 ? 0.14 : 0.28), stroke: null });
          g.angle(P, p, q, { color: C.blue, r: 26 });
          g.angle(P, q, p, { color: C.blue, r: 26 });
        });
      } else if (m.bisecting && m.right) {
        quad.forEach((p, i) => {
          g.polygon([p, P, quad[(i + 1) % 4]], { fill: tint(C.pink, i % 2 ? 0.16 : 0.32), stroke: null });
        });
      } else if (m.bisecting) {
        g.polygon([A, P, B], { fill: tint(C.green, 0.3), stroke: null });
        g.polygon([Cc, P, D], { fill: tint(C.green, 0.3), stroke: null });
      } else if (m.right) {
        g.polygon([A, B, Cc], { fill: tint(D2, 0.28), stroke: null });
        g.polygon([A, D, Cc], { fill: tint(D2, 0.14), stroke: null });
      }

      g.polygon(quad, { color: kind.color, width: 4 });
      if (m.bisecting) {
        g.chevrons(A, B, 1, { color: kind.color });
        g.chevrons(D, Cc, 1, { color: kind.color });
        g.chevrons(B, Cc, 2, { color: kind.color });
        g.chevrons(A, D, 2, { color: kind.color });
      }
      if (m.bisecting && m.equalLong) {
        quad.forEach((p, i) => g.angle(quad[(i + 3) % 4], p, quad[(i + 1) % 4], { color: kind.color, r: 13, width: 2 }));
      }

      g.segment(A, Cc, { color: D1 });
      g.segment(B, D, { color: D2 });
      if (m.halved[0]) {
        g.ticks(A, P, 1, { color: D1 });
        g.ticks(P, Cc, 1, { color: D1 });
      }
      if (m.halved[1]) {
        g.ticks(B, P, 2, { color: D2 });
        g.ticks(P, D, 2, { color: D2 });
      }
      g.angle(A, P, B, { r: 20, width: 2, label: !m.right });
      g.point(P);
      g.label(P, "P", { dx: -13, dy: -15 });

      g.label(vec(0, 4.55), kind.name, { color: kind.color, size: 22, bold: true });
    },

    readout() {
      settle();
      const m = measure();
      const halfProduct = (m.d1 * m.d2) / 2;
      const verdict = (holds: boolean): "good" | "warn" => (holds ? "good" : "warn");
      const halves = (k: number, near: string, far: string): Readout => ({
        tex: `${near} = ${fmt(reach[k][0])} ${eq(m.halved[k])} ${far} = ${fmt(reach[k][1])}`,
        tone: verdict(m.halved[k]),
      });
      return [
        { label: "Bisect each other?", ...halves(0, "PA", "PC") },
        halves(1, "PB", "PD"),
        { label: "Perpendicular?", tex: `\\angle APB = ${fmt(toDeg(m.theta))}^\\circ`, tone: verdict(m.right) },
        {
          label: "Equal?",
          tex: `AC = ${fmt(m.d1)} ${eq(m.equalLong)} BD = ${fmt(m.d2)}`,
          tone: verdict(m.equalLong),
        },
        { label: "So it is a", tex: `\\text{${classify(m).name}}` },
        {
          label: "Area, and half the diagonals' product",
          tex: `[ABCD] = ${fmt(m.area, 2)},\\quad \\tfrac12 d_1 d_2 = ${fmt(halfProduct, 2)}`,
          tone: verdict(m.right),
        },
      ];
    },
  };
});
