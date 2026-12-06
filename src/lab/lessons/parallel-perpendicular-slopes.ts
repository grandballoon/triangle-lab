// Slopes of parallel and perpendicular lines. Line 1's rise/run triangle is
// copied to a point C on line 2, and the choice picks which finished picture
// shows. Slid there unchanged it shows a parallel line has the same slope;
// turned a quarter turn (its first place and the arc its tip swept drawn
// dashed), "over b, up a" becomes "over −a, up b", so the slopes of
// perpendicular lines multiply to −1.

import { C } from "../draw.ts";
import { add, angleOf, both, clamp, dist, fmt, inBox, len, lineLine, perp, snapToGrid, type Vec } from "../geo.ts";
import { guard, num, plane, riseRun, settle, X_COLOR, Y_COLOR } from "../kit/coordinates.ts";
import { lesson, term, type Idea, type Readout } from "../scene.ts";
import gameWallBounceImage from "../../images/game-wall-bounce.svg";
import housePathToRoadImage from "../../images/house-path-to-road.svg";

const SECOND = C.gold;
// A and C stay near the middle and B within REACH of A, so both triangles —
// each at most REACH across — fit on the stage.
const REACH = 3;
const NEAR = both(snapToGrid(1), inBox(-4, 4, -1, 1));

/** `m_1 = \frac{2}{3} = 0.67`, or a note that a vertical line has no slope; the value is the term `id`. */
function slopeTex(name: string, id: string, over: number, up: number): string {
  if (over === 0) return `${name}\\ \\text{is undefined (vertical)}`;
  return `${name} = \\frac{${fmt(up)}}{${fmt(over)}} = ${term(id, fmt(up / over, 2))}`;
}

/** A line's slope for the canvas: "m₁ = 0.67", or "m₁ undefined". */
const slopeText = (name: string, d: Vec): string => (d.x === 0 ? `${name} undefined` : `${name} = ${num(d.y / d.x, 2)}`);

const PARALLEL: Idea = {
  title: "Parallel lines share a slope",
  text: "Line 1 through $A$ and $B$ goes over $b$ and up $a$, so its slope is $m_1 = \\frac{a}{b}$. The gold line through $C$ is parallel to it, and the same triangle, slid to $C$ unchanged, fits it exactly. Parallel lines climb at the same rate: $m_2 = m_1$.",
};

const PERPENDICULAR: Idea = {
  title: "Perpendicular slopes multiply to −1",
  text: "Line 1 through $A$ and $B$ goes over $b$ and up $a$, so $m_1 = \\frac{a}{b}$. The gold line through $C$ is perpendicular to it, and its triangle is the same one turned a quarter turn, as the dashed outline and arc show: the turned line goes over $-a$ and up $b$. So $m_2 = \\frac{b}{-a}$ and $m_1 m_2 = -1$ whenever both slopes exist; a horizontal and a vertical line are perpendicular with nothing to multiply.",
};

export default lesson((s) => {
  const relation = s.choice("Second line", ["Parallel", "Perpendicular"]);
  const A = s.point(-4, -1, { label: "A", constrain: NEAR });
  const B = s.point(-1, 1, { label: "B" });
  guard(
    B,
    (p) => ({
      x: clamp(Math.round(p.x), A.x - REACH, A.x + REACH),
      y: clamp(Math.round(p.y), A.y - REACH, A.y + REACH),
    }),
    (q) => dist(q, A) >= 1,
  );
  const P = s.point(3, 0, { label: "C", color: SECOND, constrain: NEAR });

  const turned = (): boolean => relation.value === "Perpendicular";
  /** Line 1's "over, up" and, after the slide or quarter turn, line 2's. */
  const steps1 = (): Vec => ({ x: B.x - A.x, y: B.y - A.y });
  const steps2 = (): Vec => (turned() ? perp(steps1()) : steps1());

  let lastA = { x: A.x, y: A.y };

  return {
    idea: () => (turned() ? PERPENDICULAR : PARALLEL),

    likes: [
      {
        title: "Lanes on a hill",
        text: "The lanes of a straight road climbing a hill are parallel, and each one rises by the same amount for every metre you drive forward: equal slopes. Lanes with different slopes would drift into each other.",
      },
      {
        title: "Turning a phone on its side",
        text: "Lay a phone on a table with its long side running 2 across and 1 up. Turn it a quarter turn anticlockwise and that side now runs 1 back and 2 up: the two numbers swap places and one becomes negative. Slope $\\frac12$ becomes $\\frac{2}{-1} = -2$, and $\\frac12 \\cdot (-2) = -1$.",
      },
    ],
    uses: [
      {
        title: "Bouncing off a wall in a game",
        text: "Game engines often need the direction straight out from a wall, to bounce a ball or slide a character along it. They get it with this lesson's quarter turn: swap the wall's “across” and “up” and negate one. A wall running 3 across and 1 up has slope $\\frac13$, and straight out from it runs $-1$ across and 3 up, slope $-3$.",
        tags: ["game-design"],
        image: {
          src: gameWallBounceImage,
          caption: "A game ball meeting a sloping wall: the direction straight out from the wall is its quarter turn, at right angles to it.",
          alt: "A ball on a game screen against a slanted red wall, with a dashed gold line running out from the wall at a right angle.",
        },
      },
      {
        title: "The shortest way to a road",
        text: "The shortest path from a house to a straight road meets the road at a right angle. If the road has slope $\\frac12$ on a map's grid, the path to build has slope $-2$, which lets a planner find where it joins the road.",
        tags: ["navigation", "building"],
        image: {
          src: housePathToRoadImage,
          caption: "The shortest path from a house to a straight road meets it at a right angle, so its slope is the negative reciprocal of the road's.",
          alt: "A house on grass with a dashed gold path running down to a diagonal road, meeting it with a right-angle mark.",
        },
      },
    ],

    draw(g) {
      // B rides along when A is dragged, keeping line 1's direction.
      B.x += A.x - lastA.x;
      B.y += A.y - lastA.y;
      lastA = { x: A.x, y: A.y };
      settle(B);

      const d1 = steps1();
      const d2 = steps2();
      const tip = add(P, d2);
      const quarter = turned();

      plane(g);
      g.line(A, B, { color: g.accent });
      g.line(P, tip, { color: SECOND });
      if (quarter) {
        const meet = lineLine(A, B, P, tip);
        if (meet && Math.abs(meet.x) < 7.5 && Math.abs(meet.y) < 4.5) {
          g.angle(add(meet, d1), meet, add(meet, d2), { color: C.ink, r: 16, width: 2 });
        }
      } else {
        g.chevrons(A, B, 1, { color: g.accent });
        g.chevrons(P, tip, 1, { color: SECOND });
      }

      g.label({ x: -7.7, y: 4.5 }, slopeText("m₁", d1), { color: g.accent, size: 18, bold: true, align: "left", term: "m1" });
      g.label({ x: -7.7, y: 3.8 }, slopeText("m₂", d2), { color: SECOND, size: 18, bold: true, align: "left", term: "m2" });

      riseRun(g, A, B, { run: `over ${num(d1.x)}`, rise: `up ${num(d1.y)}` });
      if (!quarter) {
        riseRun(g, P, tip, { run: `over ${num(d1.x)}`, rise: `up ${num(d1.y)}` });
        return;
      }
      // The same two legs, each turned a quarter turn: blue now runs
      // vertically and pink horizontally.
      const corner = add(P, perp({ x: d1.x, y: 0 }));
      g.polygon([P, corner, tip], { fill: "rgba(255, 255, 255, 0.06)", stroke: null });
      g.segment(P, corner, { color: X_COLOR });
      g.segment(corner, tip, { color: Y_COLOR });
      // Captions go outside the triangle, which lies to the left of the
      // walk C → corner → tip exactly when a and b have the same sign.
      const out = d1.x * d1.y > 0 ? -1 : 1;
      if (d1.x !== 0) g.along(P, corner, `up ${num(d1.x)}`, { color: X_COLOR, offset: 24 * out });
      if (d1.y !== 0) g.along(corner, tip, `over ${num(-d1.y)}`, { color: Y_COLOR, offset: 16 * out });
      // Where the copy sat before it was turned, and the arc its tip swept.
      const before = add(P, d1);
      const from = angleOf(d1);
      g.path([P, { x: before.x, y: P.y }, before, P], { color: C.dim, width: 2, dash: [5, 5] });
      g.arc(P, len(d1), from, from + Math.PI / 2, { color: C.dim, width: 2, dash: [5, 5] });
      g.angle(before, P, tip, { color: C.ink, r: 16, width: 2 });
    },

    readout() {
      const d1 = steps1();
      const d2 = steps2();
      return [
        {
          label: "Over, up",
          tex: turned()
            ? `(b,\\,a) = (${fmt(d1.x)},\\,${fmt(d1.y)}) \\to (-a,\\,b) = (${fmt(d2.x)},\\,${fmt(d2.y)})`
            : `(b,\\,a) = (${fmt(d1.x)},\\,${fmt(d1.y)})\\ \\text{for both}`,
        },
        { label: "Line 1 (through A and B)", tex: slopeTex("m_1", "m1", d1.x, d1.y) },
        { label: "Line 2 (through C)", tex: slopeTex("m_2", "m2", d2.x, d2.y) },
      ];
    },

    key(): Readout {
      const d1 = steps1();
      const d2 = steps2();
      if (!turned()) {
        return d1.x === 0
          ? { label: "Parallel", tex: "\\text{both vertical}", tone: "good" }
          : { label: "Parallel", tex: `m_2 = m_1 = ${term("m1", fmt(d1.y / d1.x, 2))}`, tone: "good" };
      }
      if (d1.x === 0 || d1.y === 0) {
        return { label: "Perpendicular", tex: "\\text{horizontal} \\perp \\text{vertical: no product}", tone: "dim" };
      }
      const product = (d1.y / d1.x) * (d2.y / d2.x);
      return {
        label: "Perpendicular",
        tex: `m_1 m_2 = ${term("m1", fmt(d1.y / d1.x, 2))} \\cdot ${term("m2", fmt(d2.y / d2.x, 2))} = ${fmt(product, 2)}`,
        tone: "good",
      };
    },
  };
});
