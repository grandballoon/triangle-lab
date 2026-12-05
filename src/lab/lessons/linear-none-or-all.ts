// Equations whose sides have the same slope. When ax + b = ax + d, both sides
// are lines of slope a, so they are parallel: the gap between them is d − b
// at every x, drawn in gold at three places. Taking ax from both sides leaves
// b = d, which has no x in it: false, so no x works, or true, so every x does.

import { C } from "../draw.ts";
import { fmt } from "../geo.ts";
import { axes, onStage, texLinear, type Graph } from "../kit/algebra.ts";
import { lesson, term, type Readout } from "../scene.ts";
import gymPlansParallelImage from "../../images/gym-plans-parallel.svg";
import runnersHeadStartImage from "../../images/runners-head-start.svg";

const LEFT = C.cyan;
const RIGHT = C.orange;
const GAP = C.gold;
/** The sides' values climb fast, so the vertical axis is squeezed fourfold, as in Keep It Balanced. */
const GRAPH: Graph = { origin: { x: 0, y: 0 }, unit: { x: 1, y: 4 } };
/** Where the gap between the lines is drawn. */
const GAPS = [-5, 0, 5];

export default lesson((s) => {
  const a = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 2.8, min: -3, max: 3, value: 2, step: 1 });
  const b = s.slider({ label: "b =", at: { x: -2.4, y: -4.3 }, width: 2.8, min: -12, max: 12, value: -3, step: 1 });
  const d = s.slider({ label: "d =", at: { x: 2.8, y: -4.3 }, width: 2.8, min: -12, max: 12, value: 4, step: 1 });

  return {
    idea: {
      title: "Equal slopes",
      text: "When both sides of an equation have the same slope, as in $ax + b = ax + d$, their lines are parallel, and the gold gap between them is $d - b$ at every $x$. Taking $ax$ from both sides leaves $b = d$, with no $x$ left in it. If $b \\ne d$ that is false and no $x$ solves the equation; if $b = d$ the two lines are one line and every $x$ does. Two equations in $x$ and $y$ whose lines are parallel behave the same way: no common solution, or a whole line of them.",
    },

    draw(g) {
      const [A, B, D] = [a.value, b.value, d.value];
      const at = (x: number, y: number) => onStage(GRAPH, { x, y });
      const line = (q: number, color: string, width: number): void => g.line(at(0, q), at(1, A + q), { color, width });

      axes(g, GRAPH, { xName: "x" });
      line(D, RIGHT, B === D ? 6 : 3);
      line(B, LEFT, 3);
      if (B !== D) {
        GAPS.forEach((x, i) => {
          const [from, to] = [at(x, A * x + B), at(x, A * x + D)];
          g.arrow(from, to, { color: GAP, width: 2.5, term: "gap" });
          if (i === 1) g.label({ x: from.x, y: (from.y + to.y) / 2 }, `d − b = ${fmt(D - B).replace("-", "−")}`, { color: GAP, size: 14, bold: true, dx: 10, align: "left" });
        });
      } else {
        g.point(at(0, B), { color: GAP, r: 6, term: "gap" });
      }

      g.label({ x: -7.7, y: 4.5 }, `left side: ${texLinear(A, B).replace(/-/g, "−")}`, { color: LEFT, size: 17, bold: true, align: "left" });
      g.label({ x: -7.7, y: 3.9 }, `right side: ${texLinear(A, D).replace(/-/g, "−")}`, { color: RIGHT, size: 17, bold: true, align: "left" });
      g.label({ x: -7.7, y: 3.3 }, B === D ? "one line: every x works" : "parallel: no x works", { color: B === D ? GAP : C.red, size: 15, bold: true, align: "left" });
    },

    readout() {
      const [A, B, D] = [a.value, b.value, d.value];
      const rows: Readout[] = [
        { label: "The equation", tex: `${texLinear(A, B)} = ${texLinear(A, D)}` },
        B === D
          ? { label: "Take ax from both sides", tex: `${fmt(B)} = ${fmt(D)}:\\ \\text{true for every } x`, tone: "good" }
          : { label: "Take ax from both sides", tex: `${fmt(B)} = ${fmt(D)}:\\ \\text{false for every } x`, tone: "warn" },
      ];
      return rows;
    },

    key() {
      return { label: "The gap between the sides", tex: `d - b = ${term("gap", fmt(d.value - b.value))}` };
    },

    likes: [
      {
        title: "Walking at the same pace",
        text: "Two friends set off along the same path at exactly the same pace, one ten metres ahead. However long they walk, the gap stays ten metres: the one behind never draws level. Had they started side by side, they would be level at every moment instead, never apart.",
      },
      {
        title: "Two clocks set wrong",
        text: "A clock set five minutes fast ticks at the same rate as a right one, so it is five minutes ahead at every hour of the day and never shows the right time. Set it right and the two agree at every hour. Same rate means the difference never changes: always apart, or always together.",
      },
    ],

    uses: [
      {
        title: "Plans that never break even",
        text: "One gym charges a 40 joining fee and 25 a month; another charges 10 to join and also 25 a month. Setting the costs equal, $25m + 40 = 25m + 10$, leaves $40 = 10$: no number of months makes them cost the same. The second gym is 30 cheaper for as long as you stay.",
        tags: ["money"],
        image: {
          src: gymPlansParallelImage,
          caption: "Two gym plans at 25 a month start 30 apart and climb at the same slope, so their lines never meet and the gap stays 30.",
          alt: "Two parallel lines rising over the months, red above blue, with a gold band between them, gold gaps marked 30, and a dumbbell.",
        },
      },
      {
        title: "A head start that never closes",
        text: "Two runners at the same steady pace, one starting 50 m ahead, run $d = 4t + 50$ and $d = 4t$. Asking when they are level gives $50 = 0$: never. A chaser has to be faster, not just persistent, which is why a breakaway in a race is safe while the pack only matches its speed.",
        tags: ["sport"],
        image: {
          src: runnersHeadStartImage,
          caption: "Two runners at the same 4 m/s stay 50 m apart however long they run, because equal speeds never close a gap.",
          alt: "Two runners in neighbouring lanes of a red track, one 50 m ahead, with a gold bracket labelled 50 m, always and equal arrows labelled 4 m/s.",
        },
      },
    ],
  };
});
