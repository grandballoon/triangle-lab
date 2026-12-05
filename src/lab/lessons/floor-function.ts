// The floor function. ⌊x⌋ is the greatest integer not more than x: round
// down, which for negative numbers means away from zero. Its graph is a
// staircase whose every step is closed at its left end and open at its
// right, since ⌊x⌋ = n exactly when n ≤ x < n + 1. The ceiling ⌈x⌉, picked
// instead, rounds up: its steps are open on the left and closed on the right.
// (What rounding down throws away is The Fractional Part.)

import { C } from "../draw.ts";
import { fmt } from "../geo.ts";
import { axes } from "../kit/algebra.ts";
import { num } from "../kit/coordinates.ts";
import { at, curve, endDot, GRAPH, shown, WINDOW } from "../kit/functions.ts";
import { lesson, term, type Readout } from "../scene.ts";
import parkingStartedHourImage from "../../images/parking-started-hour.svg";
import leapYearFloorCountImage from "../../images/leap-year-floor-count.svg";

const GOLD = C.gold;
const CEIL = C.violet;

const ROUNDS = ["down: floor", "up: ceiling"] as const;

/** Round to a tenth, so the slider's decimals sit exactly on whole numbers. */
const tidy = (x: number): number => Math.round(x * 10) / 10;

export default lesson((s) => {
  const round = s.choice("Round", ROUNDS, "down: floor");
  const xs = s.slider({ label: "x =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: -3, max: 3.5, value: 2.7, step: 0.1, format: (v) => num(v) });
  const down = (): boolean => round.value === "down: floor";
  /** The rounded value of x. */
  const rounded = (): number => {
    const x = tidy(xs.value);
    return (down() ? Math.floor(x) : Math.ceil(x)) + 0;
  };

  return {
    idea: () =>
      down()
        ? {
            title: "Round down",
            text: "The floor $\\lfloor x \\rfloor$ is the greatest integer that is not more than $x$. For a positive number it drops the decimals, $\\lfloor 2.7 \\rfloor = 2$, but for a negative one it still rounds down the number line, away from zero: $\\lfloor -2.7 \\rfloor = -3$. Since $\\lfloor x \\rfloor = n$ exactly when $n \\le x < n + 1$, the graph is a staircase, each stair closed at its left end (filled dot) and open at its right (open dot), never above the dashed line $y = x$.",
          }
        : {
            title: "Round up",
            text: "The ceiling $\\lceil x \\rceil$ is the least integer that is not less than $x$: round up, so $\\lceil 2.2 \\rceil = 3$ and $\\lceil -2.7 \\rceil = -2$. Its staircase never dips below the dashed line $y = x$, and each stair is open on the left and closed on the right. Rounding $-x$ down and changing the sign rounds $x$ up: $\\lceil x \\rceil = -\\lfloor -x \\rfloor$.",
          },

    draw(g) {
      axes(g, GRAPH, { xName: "x", yName: "y" });
      const x = tidy(xs.value);
      const n = rounded();
      const color = down() ? g.accent : CEIL;

      // Faint guide y = x, which the floor never rises above and the ceiling never falls below.
      curve(g, (t) => t, { color: C.dim, width: 1.5, dash: [6, 6] });

      for (let k = Math.floor(WINDOW.xmin); k <= Math.ceil(WINDOW.xmax); k++) {
        // The step over k < x < k + 1 is at height k (floor) or k + 1 (ceiling).
        const h = down() ? k : k + 1;
        if (!shown(0, h)) continue;
        const [x0, x1] = [Math.max(k, WINDOW.xmin), Math.min(k + 1, WINDOW.xmax)];
        if (x1 <= x0) continue;
        g.segment(at(x0, h), at(x1, h), { color, width: 3.5 });
        endDot(g, k, h, down(), color);
        endDot(g, k + 1, h, !down(), color);
      }

      // The probe: x on the axis, and what rounding makes of it.
      g.point(at(x, 0), { color: GOLD, r: 6 });
      g.label(at(x, 0), num(x), { color: GOLD, size: 14, bold: true, dy: 18 });
      if (shown(x, n)) {
        g.segment(at(x, 0), at(x, n), { color: GOLD, width: 2, dash: [4, 4] });
        g.point(at(x, n), { color: GOLD, r: 7, term: "rounded" });
        const name = down() ? `⌊${num(x)}⌋` : `⌈${num(x)}⌉`;
        g.label(at(x, n), `${name} = ${num(n)}`, { color: GOLD, size: 14, bold: true, dx: 12, dy: n >= 0 ? 16 : -16, align: "left" });
      }
    },

    readout() {
      const x = tidy(xs.value);
      const n = rounded();
      const rows: Readout[] = down()
        ? [{ label: "Its step", tex: `${n} \\le x < ${n + 1}` }]
        : [
            { label: "Its step", tex: `${n - 1} < x \\le ${n}` },
            { label: "From the floor", tex: `-\\lfloor ${fmt(-x)} \\rfloor = -(${Math.floor(-x)}) = ${-Math.floor(-x) + 0}` },
          ];
      return rows;
    },

    key() {
      const x = fmt(tidy(xs.value));
      const value = term("rounded", String(rounded()));
      return down()
        ? { label: "Rounded down", tex: `\\lfloor ${x} \\rfloor = ${value}` }
        : { label: "Rounded up", tex: `\\lceil ${x} \\rceil = ${value}` };
    },

    likes: [
      {
        title: "Your age in years",
        text: "Someone who has lived 9.8 years says they are 9, not 10: age is counted in completed years, the floor of the time since birth. They stay 9 right up to the moment of their tenth birthday, and then jump to 10, just as a step of the staircase ends with an open dot.",
      },
      {
        title: "Floors of a building",
        text: "Standing at a height of 7.4 m in a building with 3 m storeys, you are on floor $\\lfloor 7.4 \\div 3 \\rfloor = 2$ counting the ground floor as 0. Every height on a storey gives the same floor number, which is why the graph is flat along each step.",
      },
    ],

    uses: [
      {
        title: "Paying for every started hour",
        text: "A car park that charges 3 dollars for each hour or part of an hour charges $3\\lceil t \\rceil$ dollars for $t$ hours. Two hours and ten minutes is $t \\approx 2.17$, and $\\lceil 2.17 \\rceil = 3$, so it costs 9 dollars, as much as a full three hours.",
        tags: ["travel", "money"],
        image: {
          src: parkingStartedHourImage,
          caption: "Charging 3 dollars for every started hour is 3⌈t⌉: a stay of 2 h 10 min costs as much as 3 hours, 9 dollars.",
          alt: "A parking ticket reading 2 h 10 min and 9 dollars beside a staircase graph of cost against hours, with steps at 3, 6, 9 and 12 dollars and a gold point on the third step.",
        },
      },
      {
        title: "Counting leap years",
        text: "In the Gregorian calendar a year is a leap year if 4 divides it, except century years, unless 400 divides them. So the leap years from 1 to $y$ number $\\lfloor y/4 \\rfloor - \\lfloor y/100 \\rfloor + \\lfloor y/400 \\rfloor$. Calendar software uses this to count days between dates: up to 2024 it gives $506 - 20 + 5 = 491$.",
        tags: ["computing", "astronomy"],
        image: {
          src: leapYearFloorCountImage,
          caption: "The leap years from 1 to 2024 number ⌊2024/4⌋ − ⌊2024/100⌋ + ⌊2024/400⌋ = 506 − 20 + 5 = 491.",
          alt: "A calendar page for 29 February beside the sum ⌊2024/4⌋ − ⌊2024/100⌋ + ⌊2024/400⌋ worked out as 506 − 20 + 5 = 491.",
        },
      },
    ],
  };
});
