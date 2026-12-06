// Tangent circles. Two circles touch from outside when their centres are the
// sum of the radii apart, and from inside when they are the difference apart;
// in between they cross, and beyond they miss. Dashed rings about A show both
// distances at once. Three circles touching in pairs have a lesson of their
// own (three-tangent-circles).

import { C } from "../draw.ts";
import { add, angleOf, circleCircle, clamp, dist, fmt, inBox, len, perp, polar, scale, sub, vec, type Constraint, type Vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import ballBearingRingsImage from "../../images/ball-bearing-rings.svg";
import meshingGearsImage from "../../images/meshing-gears.svg";
import shrubSpacingSpreadsImage from "../../images/shrub-spacing-spreads.svg";

const R_MIN = 0.6;
const R_MAX = 2.6;
const SNAP = 0.18; // a drag this close to tangency lands on it exactly
const TOUCH = 1e-6; // rounding slack when testing for tangency
const APART = 0.5; // the centres A and B never coincide
const LOW = inBox(-5, 5, -2.2, 0.8);
const STATUS_AT = vec(0, 4.4);

const COLOR_A = C.gold;
const COLOR_B = C.blue;
const OUTSIDE = C.green;
const INSIDE = C.violet;

type Name = "a" | "b";
type State = "external" | "internal" | "apart" | "crossing" | "nested";

const STATUS: Record<State, { label: string; tex: string }> = {
  external: { label: "Externally tangent", tex: "d = r_A + r_B" },
  internal: { label: "Internally tangent", tex: "d = |r_A - r_B|" },
  apart: { label: "Apart", tex: "d > r_A + r_B" },
  crossing: { label: "Crossing at two points", tex: "|r_A - r_B| < d < r_A + r_B" },
  nested: { label: "One inside the other", tex: "d < |r_A - r_B|" },
};

/** `value`, or the nearest of `targets` if one is within the snapping distance. */
function snap(value: number, targets: number[]): number {
  let best = value;
  let bestOff = SNAP;
  for (const t of targets) {
    if (Math.abs(t - value) < bestOff) {
      best = t;
      bestOff = Math.abs(t - value);
    }
  }
  return best;
}

export default lesson((s) => {
  const radius = { a: 1.9, b: 1.3 };
  const gripAngle = { a: 2.3, b: 0.7 };

  const A = s.point(-2.6, -0.9, { label: "A", color: COLOR_A, constrain: LOW });
  const B = s.point(2.6, -0.4, { label: "B", color: COLOR_B, constrain: LOW });
  const rim = (centre: Vec, me: Name): Vec => polar(centre, radius[me], gripAngle[me]);
  const gripA = s.point(rim(A, "a").x, rim(A, "a").y, { color: COLOR_A });
  const gripB = s.point(rim(B, "b").x, rim(B, "b").y, { color: COLOR_B });

  // A centre lands on tangency when dragged near it, and keeps off the other centre.
  const centreRule =
    (other: Vec): Constraint =>
    (p) => {
      const q = LOW(p);
      const away = sub(q, other);
      const d = len(away);
      const dir = d < 1e-9 ? vec(1, 0) : scale(away, 1 / d);
      const tangent = snap(d, [radius.a + radius.b, Math.abs(radius.a - radius.b)]);
      return add(other, scale(dir, Math.max(tangent, APART)));
    };

  // A grip sets its circle's radius, again landing on tangency when close.
  const gripRule =
    (me: Name, centre: Vec, other: Vec): Constraint =>
    (p) => {
      const out = sub(p, centre);
      if (len(out) > 1e-9) gripAngle[me] = angleOf(out);
      const theirs = radius[me === "a" ? "b" : "a"];
      const d = dist(centre, other);
      const tangentRadii = [d - theirs, d + theirs, theirs - d].filter((r) => r >= R_MIN && r <= R_MAX);
      const r = clamp(len(out), R_MIN, R_MAX);
      radius[me] = snap(r, tangentRadii);
      return rim(centre, me);
    };

  A.constrain = centreRule(B);
  B.constrain = centreRule(A);
  gripA.constrain = gripRule("a", A, B);
  gripB.constrain = gripRule("b", B, A);

  /** Carry the grips along with their centres. */
  const settle = (): void => {
    for (const [grip, centre, me] of [[gripA, A, "a"], [gripB, B, "b"]] as const) {
      const at = rim(centre, me);
      grip.x = at.x;
      grip.y = at.y;
    }
  };

  const state = (): State => {
    const d = dist(A, B);
    const sum = radius.a + radius.b;
    const diff = Math.abs(radius.a - radius.b);
    if (Math.abs(d - sum) <= TOUCH) return "external";
    if (Math.abs(d - diff) <= TOUCH) return "internal";
    if (d > sum) return "apart";
    return d < diff ? "nested" : "crossing";
  };

  return {
    idea: {
      title: "Tangent circles",
      text: "Two circles touch from outside exactly when the distance $d$ between their centres is the sum of their radii, $d = r_A + r_B$: the point of contact lies on segment $AB$, one radius from each centre. They touch from inside when $d = |r_A - r_B|$, the contact point lying beyond the smaller circle's centre. The dashed green ring about $A$ is everywhere $B$ can sit for the circles to touch from outside, and the violet ring for them to touch from inside; between the rings the circles cross, and beyond them they miss.",
    },

    likes: [
      {
        title: "Two coins touching",
        text: "Slide two coins together on a table until they just touch. The touching point lies on the straight line between their centres, so the distance between the centres is one radius plus the other. Slip a small coin inside a ring until it touches the inside edge, and the distance is the difference of the radii instead.",
      },
    ],

    uses: [
      {
        title: "Meshing gears",
        text: "Two gears mesh as if two circles, their pitch circles, were touching from outside, so the axles must be the sum of the pitch radii apart: gears of radius $3$ cm and $5$ cm sit $8$ cm apart. When a small gear runs inside a ring gear, as in a planetary gearbox, the circles touch from inside and the axles are the difference apart.",
        tags: ["machines"],
        image: {
          src: meshingGearsImage,
          caption: "Meshing gears: their pitch circles touch from outside, so gears of radius 5 cm and 3 cm sit 8 cm apart.",
          alt: "A large grey gear meshing with a smaller orange one. Their pitch circles are dashed gold and touch at one point, with radii marked 5 and 3 along the line between the axles and a span marked 8 below.",
        },
      },
      {
        title: "Sizing a ball bearing",
        text: "In a ball bearing each ball touches the inner ring from outside and the outer ring from inside. With an inner ring of radius $10$ mm and balls of radius $3$ mm, the ball centres sit $10 + 3 = 13$ mm from the axle, so the outer ring must have radius $13 + 3 = 16$ mm.",
        tags: ["machines"],
        image: {
          src: ballBearingRingsImage,
          caption: "A ball bearing: each ball touches the inner ring from outside and the outer ring from inside, so with a 10 mm inner ring and 3 mm balls the outer ring has radius 16 mm.",
          alt: "Front view of a ball bearing: ten balls held between an inner and an outer steel ring. A gold dashed circle runs through the ball centres, and a gold radius is marked 10 at the inner ring and 16 at the outer ring.",
        },
      },
      {
        title: "Spacing two shrubs",
        text: "Gardeners space two plants by how far each spreads when fully grown: the centres go half of one spread plus half of the other apart, so that the grown plants just touch, like circles touching from outside. A shrub that spreads $1.2$ metres beside one that spreads $0.8$ metres goes $0.6 + 0.4 = 1$ metre away. Any closer and they crowd each other; any further and there is bare ground between them.",
        tags: ["gardening"],
        image: {
          src: shrubSpacingSpreadsImage,
          caption: "Spacing two shrubs: planting them half of one spread plus half of the other apart lets them just touch when grown, like circles touching from outside.",
          alt: "Two round shrubs seen from above on brown soil, one large and green, one smaller with pink flowers, each ringed by a dashed gold circle. A gold line joins their centres through the point where they touch, marked 0.6 and 0.4, with a span marked 1.0 below.",
        },
      },
    ],

    draw(g) {
      settle();
      const d = dist(A, B);
      const u = scale(sub(B, A), 1 / d);

      g.circle(A, radius.a, { color: COLOR_A });
      g.circle(B, radius.b, { color: COLOR_B });

      // Where B's centre must sit for the circles to touch.
      g.circle(A, radius.a + radius.b, { color: OUTSIDE, width: 2, dash: [6, 6] });
      g.circle(A, Math.abs(radius.a - radius.b), { color: INSIDE, width: 2, dash: [6, 6] });

      g.segment(A, B, { color: C.dim, width: 2, term: "d" });
      g.along(A, B, `d = ${fmt(d, 2)}`);
      g.segment(A, gripA, { color: COLOR_A, width: 2 });
      g.along(A, gripA, fmt(radius.a, 2), { color: COLOR_A });
      g.segment(B, gripB, { color: COLOR_B, width: 2 });
      g.along(B, gripB, fmt(radius.b, 2), { color: COLOR_B });

      const now = state();
      if (now === "external" || now === "internal") {
        // Internally, the contact point is on the far side of the smaller circle's centre.
        const toward = now === "external" || radius.a > radius.b ? 1 : -1;
        const contact = add(A, scale(u, toward * radius.a));
        const color = now === "external" ? OUTSIDE : INSIDE;
        g.line(contact, add(contact, perp(u)), { color, width: 2, dash: [8, 6] });
        g.point(contact, { color, r: 6 });
      } else if (now === "crossing") {
        for (const p of circleCircle(A, radius.a, B, radius.b)) g.point(p);
      }
      g.label(STATUS_AT, STATUS[now].label, {
        color: now === "external" ? OUTSIDE : now === "internal" ? INSIDE : C.ink,
        size: 18,
        bold: true,
      });
    },

    readout() {
      settle();
      const now = state();
      return [
        {
          label: "Sum of the radii",
          tex: `r_A + r_B = ${fmt(radius.a, 2)} + ${fmt(radius.b, 2)} = ${fmt(radius.a + radius.b, 2)}`,
        },
        { label: "Difference of the radii", tex: `|r_A - r_B| = ${fmt(Math.abs(radius.a - radius.b), 2)}` },
        {
          label: STATUS[now].label,
          tex: STATUS[now].tex,
          tone: now === "external" || now === "internal" ? "good" : "plain",
        },
      ];
    },

    key() {
      settle();
      return { label: "Between the centres", tex: `d = AB = ${term("d", fmt(dist(A, B), 2))}` };
    },
  };
});
