// Linear inequalities. p < q says p lies left of q on the number line.
// Adding the same number to both sides slides both points together and keeps
// the order; multiplying by a positive number stretches the line and keeps
// it, but multiplying by a negative one reflects the line through 0 and
// turns the order round. So a linear inequality solves like an equation,
// with the sign flipped whenever both sides are multiplied or divided by a
// negative number. The finished figure carries p and q down to two more
// lines at once: shifted by c, and scaled by k.

import { C } from "../draw.ts";
import { clamp, fmt } from "../geo.ts";
import { num, numberLine, onLine, type NumberLine } from "../kit/inequalities.ts";
import { lesson, term } from "../scene.ts";
import diverAirReserveImage from "../../images/diver-air-reserve.svg";
import liftLoadLimitImage from "../../images/lift-load-limit.svg";

const P = C.cyan;
const Q = C.pink;
const GOLD = C.gold;
const UNIT = 0.48;
const TOP: NumberLine = { y: 2.9, from: -15, to: 15, unit: UNIT };
const MIDDLE: NumberLine = { y: 0.3, from: -15, to: 15, unit: UNIT };
const BOTTOM: NumberLine = { y: -2.3, from: -15, to: 15, unit: UNIT };

/** The order of two numbers as a sign. */
const rel = (a: number, b: number): string => (a < b ? "<" : a > b ? ">" : "=");

export default lesson((s) => {
  const snap = (p: { x: number }) => ({ x: clamp(Math.round(p.x / UNIT), -6, 6) * UNIT, y: TOP.y });
  const p = s.point(2 * UNIT, TOP.y, { label: "p", color: P, constrain: snap });
  const q = s.point(5 * UNIT, TOP.y, { label: "q", color: Q, constrain: snap });
  const c = s.slider({ label: "c =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: -5, max: 5, value: 3, step: 1 });
  const k = s.slider({ label: "k =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: -3, max: 3, value: -2, step: 1 });
  const pv = (): number => Math.round(p.x / UNIT);
  const qv = (): number => Math.round(q.x / UNIT);

  return {
    idea: {
      title: "What keeps an inequality, and what flips it",
      text: "$p < q$ says $p$ lies left of $q$ on the number line. Adding the same $c$ to both slides both points the same way, so the middle line keeps the order: $p + c < q + c$. Multiplying by a positive $k$ stretches the line and keeps it too, but a negative $k$ also reflects it through $0$, so on the bottom line the order turns round: $2 < 5$, yet $-2 \\cdot 2 = -4 > -10$. So a linear inequality solves like an equation, with the sign turned round whenever both sides are multiplied or divided by a negative number.",
    },

    draw(g) {
      const [a, b, C0, K] = [pv(), qv(), c.value, k.value];
      numberLine(g, TOP, { every: 5 });
      numberLine(g, MIDDLE, { every: 5 });
      numberLine(g, BOTTOM, { every: 5 });

      // Both points carried down: by + c to the middle line, by × k to the bottom.
      const carry = (line: NumberLine, map: (v: number) => number, names: (n: string) => string, term: string): void => {
        for (const [v, color, name] of [[a, P, "p"], [b, Q, "q"]] as const) {
          const from = onLine(TOP, v);
          const end = onLine(line, map(v));
          g.arrow({ x: from.x, y: from.y - 0.3 }, { x: end.x, y: end.y + 0.3 }, { color, width: 1.5, alpha: 0.5 });
          g.point(end, { color, r: 6, term });
          g.label(end, names(name), { color, size: 14, bold: true, dy: 22 });
        }
      };
      carry(MIDDLE, (v) => v + C0, (n) => `${n} + c`, "added");
      carry(BOTTOM, (v) => K * v, (n) => `k${n}`, "scaled");

      const [A, B] = [K * a, K * b];
      const kept = rel(a, b) === rel(A, B);
      g.label({ x: -7.8, y: TOP.y + 0.9 }, `${num(a)} ${rel(a, b)} ${num(b)}`, { color: C.ink, size: 18, bold: true, align: "left" });
      g.label({ x: -7.8, y: MIDDLE.y + 0.9 }, `${num(a + C0)} ${rel(a + C0, b + C0)} ${num(b + C0)}: kept`, { color: C.ink, size: 18, bold: true, align: "left" });
      g.label({ x: -7.8, y: BOTTOM.y + 0.9 }, `${num(A)} ${rel(A, B)} ${num(B)}${kept ? ": kept" : K === 0 ? ": × 0 makes them equal" : ": turned round"}`, {
        color: kept ? C.ink : GOLD,
        size: 18,
        bold: true,
        align: "left",
      });
    },

    readout() {
      const [a, b, C0, K] = [pv(), qv(), c.value, k.value];
      const kept = rel(a, b) === rel(K * a, K * b);
      return [
        { label: "Order", tex: `${fmt(a)} ${rel(a, b)} ${fmt(b)}` },
        {
          label: "Add c to both sides",
          tex: `${term("added", `${fmt(a)} + ${fmt(C0)} = ${fmt(a + C0)}`)} ${rel(a + C0, b + C0)} ${fmt(b + C0)}`.replace(/\+ -/g, "- "),
          tone: "good",
        },
        {
          label: kept ? "Multiply by k: order kept" : K === 0 ? "Multiply by 0: both sides 0" : "Multiply by k < 0: order turned round",
          tex: `${term("scaled", `${fmt(K)} \\cdot ${fmt(a)} = ${fmt(K * a)}`)} ${rel(K * a, K * b)} ${fmt(K * b)}`,
          tone: kept ? "good" : "warn",
        },
      ];
    },

    likes: [
      {
        title: "Two runners on a track",
        text: "If one runner is ahead of another and both are carried forward the same distance by a moving walkway, the leader still leads. Turn the whole race round to face the other way, though, and the runner who was ahead is now behind. Adding keeps the order; multiplying by a negative is the turn.",
      },
      {
        title: "Debts and their sizes",
        text: "Owing 10 is worse than owing 4, even though 10 is more than 4. Writing debts as negatives, $-10 < -4$: putting a minus sign on both sides of $4 < 10$ turns the comparison round.",
      },
    ],

    uses: [
      {
        title: "A diver's reserve of air",
        text: "A tank starts at 200 bar and a diver breathes 15 bar a minute, keeping at least 50 bar in reserve. So $200 - 15t \\ge 50$, which gives $-15t \\ge -150$; dividing by $-15$ turns the sign round, $t \\le 10$. The dive may last up to 10 minutes.",
        tags: ["sport", "health"],
        image: {
          src: diverAirReserveImage,
          caption: "From 200 bar at 15 bar a minute, keeping 50 bar in reserve: 200 − 15t ≥ 50 gives t ≤ 10 minutes, the sign turned round when dividing by −15.",
          alt: "A pressure gauge on a dive tank with its needle at 200 and a gold band from 50 down to 0 marked reserve, beside the lines 200 − 15t ≥ 50, −15t ≥ −150 and t ≤ 10 minutes.",
        },
      },
      {
        title: "How many fit in a lift",
        text: "A lift may carry 630 kg and already holds a 150 kg cart. Allowing 75 kg a person, $75n + 150 \\le 630$, so $75n \\le 480$ and $n \\le 6.4$. People come whole, so at most 6 may get in.",
        tags: ["building", "machines"],
        image: {
          src: liftLoadLimitImage,
          caption: "A lift rated 630 kg holding a 150 kg cart: 75n + 150 ≤ 630 gives n ≤ 6.4, so 6 people.",
          alt: "An open lift holding a cart and six people, under a sign reading 630 kg, beside a number line with a gold ray running left from a closed dot at 6.4.",
        },
      },
    ],
  };
});
