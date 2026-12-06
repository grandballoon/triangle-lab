// Where a line meets a circle. A common point satisfies both equations, so
// substituting the line into the circle leaves a quadratic in one variable.
// Its discriminant counts the meeting points — two, one (a tangent) or none —
// and its roots are their coordinates. The finished figure marks each
// meeting point and its root on the axis, and the key number is the
// discriminant.

import { C, tint } from "../draw.ts";
import { both, fmt, inBox, snapToGrid, type Vec } from "../geo.ts";
import { keepApart, lattice, num, pair, plane, texPoint, texShiftSquared, texSum } from "../kit/coordinates.ts";
import { lesson, term, type Readout } from "../scene.ts";
import droneNoFlyZoneImage from "../../images/drone-no-fly-zone.svg";
import moonOccultationImage from "../../images/moon-occultation.svg";
import rayTraceBallImage from "../../images/ray-trace-ball.svg";

const R = 3;
const MEET = C.gold;
const CENTRE_BOX = both(snapToGrid(1), inBox(-4, 4, -1, 1));

interface Meeting {
  /** The variable left after substituting: y only when the line is vertical. */
  unknown: "x" | "y";
  /** The line as LaTeX, and the expression it puts in place of the other variable. */
  lineTex: string;
  substitutedTex: string;
  /** Coefficients of the quadratic a·u² + b·u + c = 0 in the unknown u. */
  a: number;
  b: number;
  c: number;
  discriminant: number;
  points: Vec[];
}

/** Substitute the line through `p1` and `p2` into the circle about `o`. */
function meet(p1: Vec, p2: Vec, o: Vec): Meeting {
  const run = p2.x - p1.x;
  const vertical = Math.abs(run) < 1e-9;
  // Non-vertical: y = mx + n, leaving a quadratic in x. Vertical: x = k,
  // leaving one in y.
  const m = vertical ? 0 : (p2.y - p1.y) / run;
  const n = p1.y - m * p1.x;
  const k = p1.x;
  const a = vertical ? 1 : 1 + m * m;
  const b = vertical ? -2 * o.y : 2 * (m * (n - o.y) - o.x);
  const c = vertical ? o.y ** 2 + (k - o.x) ** 2 - R * R : o.x ** 2 + (n - o.y) ** 2 - R * R;
  const raw = b * b - 4 * a * c;
  const discriminant = Math.abs(raw) < 1e-9 ? 0 : raw;
  const roots =
    discriminant < 0
      ? []
      : discriminant === 0
        ? [-b / (2 * a)]
        : [(-b - Math.sqrt(discriminant)) / (2 * a), (-b + Math.sqrt(discriminant)) / (2 * a)];
  return {
    unknown: vertical ? "y" : "x",
    lineTex: vertical ? `x = ${fmt(k)}` : `y = ${texSum([[m, "x"], [n, ""]])}`,
    substitutedTex: vertical
      ? `(${fmt(k - o.x)})^2 + ${texShiftSquared("y", o.y)} = ${R * R}`
      : `${texShiftSquared("x", o.x)} + (${texSum([[m, "x"], [n - o.y, ""]])})^2 = ${R * R}`,
    a,
    b,
    c,
    discriminant,
    points: roots.map((u) => (vertical ? { x: k, y: u } : { x: u, y: m * u + n })),
  };
}

const COUNT = ["no common point", "one common point: a tangent", "two common points"];

export default lesson((s) => {
  const O = s.point(1, 0, { label: "O", constrain: CENTRE_BOX });
  const A = s.point(-5, -1, { label: "A", color: C.cyan });
  const B = s.point(3, 3, { label: "B", color: C.cyan });
  keepApart(A, B, lattice);

  return {
    idea: {
      title: "A line meets a circle",
      text: "A point the line and the circle share satisfies both equations, so putting the line's $y = mx + n$ into the circle's equation leaves a quadratic in $x$ alone (in $y$ for an upright line). Its discriminant $D = b^2 - 4ac$ counts the gold meeting points: two when $D > 0$, one when $D = 0$ and the line is tangent, none when $D < 0$. The roots are the coordinates marked on the axis in line with each meeting point, and the line's equation gives the other coordinate.",
    },

    likes: [
      {
        title: "Walking past a round pond",
        text: "Walk a straight path near a round pond. Either your path crosses it, going in at one point and out at another; or it just brushes the edge at one point; or it misses. The discriminant tells you which, before you take a step.",
      },
      {
        title: "A treasure hunt with two clues",
        text: "The treasure is on the path, and it is 10 paces from the old oak. The first clue lets you describe any spot by one number, how far along the path it is; putting that into the second clue leaves one thing to solve for. You may find two spots, one where the path only just reaches 10 paces from the oak, or none at all.",
      },
    ],
    uses: [
      {
        title: "Drawing pictures with rays",
        text: "Ray tracing, used for film effects and realistic games, follows a straight ray of light from the camera through each pixel. To see whether the ray hits a ball, the program puts the ray's equation into the ball's and gets a quadratic. A negative discriminant means a miss, so that pixel shows whatever is behind; otherwise the smaller solution is where the ray first meets the ball.",
        tags: ["game-design", "light"],
        image: {
          src: rayTraceBallImage,
          caption: "Ray tracing: a ray from the camera through one pixel is tested against the ball, and the first place it meets it colours that pixel.",
          alt: "A camera, a grid of pixels with one cell lit, and a dashed gold ray running through it to touch a red ball on a stand.",
        },
      },
      {
        title: "Steering clear of a no-fly zone",
        text: "Suppose a no-fly zone is the circle $x^2 + y^2 = 4$ around a point, in km, and a drone's planned route is $y = x + 3$. Substituting gives $2x^2 + 6x + 5 = 0$, with $D = 36 - 40 = -4 < 0$. No solutions: the route never enters the zone.",
        tags: ["navigation"],
        image: {
          src: droneNoFlyZoneImage,
          caption: "A drone's straight route that never meets the circle of a no-fly zone, so the substitution has no solutions.",
          alt: "A drone on a dashed gold straight route that passes just outside a red no-fly circle outlined in dashed gold.",
        },
      },
      {
        title: "A star passing behind the Moon",
        text: "As the Moon moves across the sky it hides the stars in its path. Take the Moon's radius as 1, so its edge is $x^2 + y^2 = 1$, and a star's path past it as the line $y = 0.6$. Substituting gives $x^2 = 0.64$, so the star vanishes at $x = -0.8$ and returns at $x = 0.8$; the Moon moves about its own width in an hour, so the star is hidden for about 48 minutes. Where the line just touches the circle the quadratic has one root, and observers along that grazing line can watch the star flicker between lunar mountains.",
        tags: ["astronomy"],
        image: {
          src: moonOccultationImage,
          caption: "A star hidden by the Moon: where its straight path meets the Moon's circle gives the moments it disappears and reappears.",
          alt: "The cratered Moon against a starry sky, crossed by two dashed gold lines from stars on the left, one cutting through the disc with a 0.6, 0.8, 1 right triangle inside, one just touching its top edge.",
        },
      },
    ],

    draw(g) {
      const found = meet(A, B, O);
      const [first, second] = found.points;

      plane(g);
      g.circle(O, R, { color: g.accent, fill: tint(g.accent, 0.08) });
      g.line(A, B, { color: C.cyan });
      if (second) g.segment(first, second, { color: MEET, width: 5 });

      // Each root is the shadow of a meeting point on the unknown's axis.
      for (const p of found.points) {
        const shadow = found.unknown === "x" ? { x: p.x, y: 0 } : { x: 0, y: p.y };
        g.segment(p, shadow, { color: MEET, width: 2, dash: [5, 5] });
        g.point(shadow, { color: MEET, r: 5 });
      }
      found.points.forEach((p, i) => {
        g.point(p, { color: MEET, r: 7 });
        // The two captions sit on opposite sides so they do not collide.
        const right = i === 1;
        g.label(p, pair(p, 2), { color: MEET, size: 13, dx: right ? 14 : -14, dy: 18, align: right ? "left" : "right" });
      });

      const D = found.discriminant;
      g.label({ x: -7.7, y: 4.5 }, `D ${D > 0 ? ">" : D < 0 ? "<" : "="} 0: ${COUNT[found.points.length]}`, {
        color: found.points.length ? MEET : C.dim,
        size: 18,
        bold: true,
        align: "left",
        term: "D",
      });
      g.label(O, `R = ${num(R)}`, { color: g.accent, dx: -18, dy: -18, align: "right", size: 13 });
    },

    readout() {
      const found = meet(A, B, O);
      const u = found.unknown;
      const roots = found.points.map((p) => fmt(u === "x" ? p.x : p.y, 2));
      const rows: Readout[] = [
        { label: "Line", tex: found.lineTex },
        { label: "Circle", tex: `${texShiftSquared("x", O.x)} + ${texShiftSquared("y", O.y)} = ${R * R}` },
        { label: `Substituted: only ${u} is left`, tex: found.substitutedTex },
        { label: `Quadratic in ${u}`, tex: `${texSum([[found.a, `${u}^2`], [found.b, u], [found.c, ""]])} = 0` },
        found.points.length
          ? { label: "Quadratic formula", tex: `${u} = \\frac{-b \\pm \\sqrt{D}}{2a} = ${roots.join(",\\ ")}` }
          : { label: "Quadratic formula", tex: "\\sqrt{D}\\ \\text{is not real: no solution}", tone: "warn" },
        {
          label: "Meeting points",
          tex: found.points.length ? found.points.map((p) => texPoint(p, 2)).join(",\\ ") : "\\text{none}",
          tone: found.points.length ? "good" : "dim",
        },
      ];
      return rows;
    },

    key() {
      const found = meet(A, B, O);
      const D = found.discriminant;
      return {
        label: `Discriminant: ${COUNT[found.points.length]}`,
        tex: `D = (${fmt(found.b, 2)})^2 - 4(${fmt(found.a, 2)})(${fmt(found.c, 2)}) = ${term("D", fmt(D, 2))}`,
        tone: D === 0 ? "good" : D < 0 ? "warn" : "plain",
      };
    },
  };
});
