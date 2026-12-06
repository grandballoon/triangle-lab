// Slope as rise over run. Two points fix a line; walking from one to the
// other, the rise divided by the run measures its steepness, and the figure
// names its sign. A second pair of points sliding on the same line builds a
// similar triangle beside the first, showing at once that the ratio does not
// depend on which two points are used.

import { C } from "../draw.ts";
import { add, clamp, dist, dot, fmt, scale, sub, type Vec } from "../geo.ts";
import { clipLine, keepApart, lattice, num, par, plane, riseRun, texPoint } from "../kit/coordinates.ts";
import { lesson, term } from "../scene.ts";
import drainPipeFallImage from "../../images/drain-pipe-fall.svg";
import roadHill10PercentImage from "../../images/road-hill-10-percent.svg";
import wheelchairRampImage from "../../images/wheelchair-ramp.svg";

const SECOND = C.gold;
/** The sliding pair is kept at least this far apart, so it always spans a triangle. */
const GAP = 1;

function kindOf(run: number, rise: number): { name: string; color: string } {
  if (Math.abs(run) < 1e-9) return { name: "undefined", color: C.violet };
  if (Math.abs(rise) < 1e-9) return { name: "zero", color: C.gold };
  return rise / run > 0 ? { name: "positive", color: C.green } : { name: "negative", color: C.red };
}

export default lesson((s) => {
  const A = s.point(-4, -2, { label: "A" });
  const B = s.point(2, 1, { label: "B" });
  keepApart(A, B, lattice);

  const P = s.point(4, 2, { label: "P", color: SECOND });
  const Q = s.point(6, 3, { label: "Q", color: SECOND });

  /** Where along the visible line (from its first end, in units) `p` falls. */
  function along(p: Vec): { start: Vec; unit: Vec; length: number; t: number } | null {
    const ends = clipLine(A, B);
    if (!ends) return null;
    const length = dist(ends[0], ends[1]);
    const unit = scale(sub(ends[1], ends[0]), 1 / length);
    return { start: ends[0], unit, length, t: clamp(dot(sub(p, ends[0]), unit), 0, length) };
  }
  const slide =
    (other: Vec) =>
    (p: Vec): Vec => {
      const me = along(p);
      const them = along(other);
      if (!me || !them) return p;
      // Stop short of the other point rather than passing through it.
      const side = me.t >= them.t ? 1 : -1;
      let t = Math.abs(me.t - them.t) < GAP ? them.t + side * GAP : me.t;
      if (t < 0 || t > me.length) t = them.t - side * GAP;
      return add(me.start, scale(me.unit, t));
    };
  P.constrain = slide(Q);
  Q.constrain = slide(P);

  /** Put P and Q back on the line after A or B has moved it. */
  function reseat(): void {
    const p = along(P);
    const q = along(Q);
    if (!p || !q) return;
    const tq = Math.abs(q.t - p.t) >= GAP ? q.t : p.t + GAP <= p.length ? p.t + GAP : p.t - GAP;
    Object.assign(P, add(p.start, scale(p.unit, p.t)));
    Object.assign(Q, add(p.start, scale(p.unit, tq)));
  }

  return {
    idea: {
      title: "Slope is rise over run",
      text: "Going from $A$ to $B$ the line runs across by the blue run and climbs by the pink rise, and their ratio, the slope $m = \\frac{\\text{rise}}{\\text{run}}$, measures its steepness. A line that climbs to the right has positive slope, one that falls has negative slope, a flat line has slope $0$, and an upright line has no run to divide by, so its slope is undefined. The triangle on the gold points $P$ and $Q$ has its legs parallel to the first and its hypotenuse on the same line, so the two are similar and give the same ratio: any two points on a line give its slope.",
    },

    likes: [
      {
        title: "Walking up a hill",
        text: "On a straight hill, how steep it feels is how much you climb for each step forward: the rise over the run. Going downhill you climb a negative amount, on the flat you climb nothing, and a cliff face gives you nowhere to step forward at all.",
      },
      {
        title: "Climbing stairs",
        text: "Each stair has a riser (how far up) and a tread (how far across), and its slope is riser over tread. Climb three stairs at once and both the rise and the run triple, so the ratio stays the same. That is why any two points on a straight line give the same slope.",
      },
    ],
    uses: [
      {
        title: "Road gradient signs",
        text: "Road signs warning of a steep hill show its slope as a percentage. A 10% hill climbs about 10 metres for every 100 metres you travel across, a slope of $\\frac{1}{10}$. Lorry drivers and cyclists read the number to know how hard the climb or the braking will be.",
        tags: ["travel"],
        image: {
          src: roadHill10PercentImage,
          caption: "A steep hill sign: 10% means the road climbs 10 metres for every 100 metres across, a slope of one tenth.",
          alt: "A red triangular hill warning sign beside a road climbing a hill, with a dashed gold rise-and-run triangle under the slope labelled 10%.",
        },
      },
      {
        title: "Wheelchair ramps",
        text: "Building rules commonly limit a wheelchair ramp to a slope of 1 in 12: one unit of rise for every 12 of run. To climb a 30 cm step, the ramp must run at least $30 \\times 12 = 360$ cm, so a builder knows straight away it needs 3.6 metres of space.",
        tags: ["building", "health", "carpentry"],
        image: {
          src: wheelchairRampImage,
          caption: "A wheelchair ramp: a slope of 1 in 12 means every unit of rise needs 12 units of run.",
          alt: "A wooden ramp with a handrail rising to a doorway, its rise and run outlined by a dashed gold right triangle.",
        },
      },
      {
        title: "The fall of a waste pipe",
        text: "A plumber's rule of thumb is that a small waste pipe should fall a quarter of an inch for every foot it runs: a slope of $\\frac{1/4}{12} = \\frac{1}{48}$, about 2%. Too flat, and waste settles and blocks the pipe. Over a 20-foot run to the stack, the sink end must sit $20 \\times \\tfrac14 = 5$ inches higher than the end at the stack.",
        tags: ["plumbing", "trade-tricks"],
        image: {
          src: drainPipeFallImage,
          caption: "A waste pipe: a fall of a quarter of an inch for every foot is a slope of 1 in 48, about 2%.",
          alt: "A basin draining into a pipe that slopes gently down to a vertical stack, with a red spirit level on the pipe and a thin dashed gold rise-and-run triangle beneath it labelled 1 ft and ¼ in.",
        },
      },
    ],

    draw(g) {
      reseat();
      const run = B.x - A.x;
      const rise = B.y - A.y;
      const corner = { x: B.x, y: A.y };
      const slanted = Math.abs(run) > 1e-9 && Math.abs(rise) > 1e-9;

      plane(g);
      g.line(A, B, { color: g.accent });
      riseRun(g, A, B, { run: `run ${num(run)}`, rise: `rise ${num(rise)}` });

      const kind = kindOf(run, rise);
      const value = Math.abs(run) < 1e-9 ? "undefined" : `m = ${num(rise / run, 2)}, ${kind.name}`;
      g.label({ x: -7.7, y: 4.5 }, value, { color: kind.color, size: 20, bold: true, align: "left", term: "slope" });

      riseRun(g, P, Q, {
        run: `run ${num(Q.x - P.x, 2)}`,
        rise: `rise ${num(Q.y - P.y, 2)}`,
      });
      if (slanted) {
        g.angle(corner, A, B, { color: SECOND, r: 30 });
        g.angle({ x: Q.x, y: P.y }, P, Q, { color: SECOND, r: 30 });
      }
    },

    readout() {
      const run = B.x - A.x;
      const rise = B.y - A.y;
      const vertical = Math.abs(run) < 1e-9;
      const run2 = Q.x - P.x;
      const rise2 = Q.y - P.y;
      return [
        { label: "From A to B", tex: `${texPoint(A)} \\to ${texPoint(B)}` },
        { label: "Rise", tex: `y_2 - y_1 = ${fmt(B.y)} - ${par(A.y)} = ${fmt(rise)}` },
        { label: "Run", tex: `x_2 - x_1 = ${fmt(B.x)} - ${par(A.x)} = ${fmt(run)}` },
        vertical
          ? { label: "From P to Q", tex: "\\text{run} = 0\\ \\text{again}", tone: "warn" }
          : {
              label: "From P to Q",
              tex: `\\frac{${fmt(rise2, 2)}}{${fmt(run2, 2)}} = ${fmt(rise2 / run2, 2)}`,
              tone: "good",
            },
      ];
    },

    key() {
      const run = B.x - A.x;
      const rise = B.y - A.y;
      if (Math.abs(run) < 1e-9) {
        return { label: "Slope", tex: `m = \\frac{${fmt(rise)}}{0}\\ ${term("slope", "\\text{is undefined}")}`, tone: "warn" };
      }
      return {
        label: `Slope (${kindOf(run, rise).name})`,
        tex: `m = \\frac{\\text{rise}}{\\text{run}} = \\frac{${fmt(rise)}}{${fmt(run)}} = ${term("slope", fmt(rise / run, 2))}`,
      };
    },
  };
});
