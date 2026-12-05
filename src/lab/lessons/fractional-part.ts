// The fractional part. {x} = x − ⌊x⌋ is what rounding down throws away, so
// x = ⌊x⌋ + {x} with 0 ≤ {x} < 1. Its graph is a sawtooth, climbing from 0
// towards 1 and dropping back at each integer, drawn over the faint
// staircase of ⌊x⌋; the gold dot is {x} at the chosen x.

import { C } from "../draw.ts";
import { fmt } from "../geo.ts";
import { axes } from "../kit/algebra.ts";
import { num } from "../kit/coordinates.ts";
import { at, curve, endDot, GRAPH, shown, WINDOW } from "../kit/functions.ts";
import { lesson, term, type Readout } from "../scene.ts";
import bikeValveTurnsImage from "../../images/bike-valve-turns.svg";

const FRAC = C.cyan;
const GOLD = C.gold;

/** Round to a tenth, so the slider's decimals sit exactly on whole numbers. */
const tidy = (x: number): number => Math.round(x * 10) / 10;

export default lesson((s) => {
  const xs = s.slider({ label: "x =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: -3, max: 3.5, value: -2.7, step: 0.1, format: (v) => num(v) });

  return {
    idea: {
      title: "What rounding down leaves",
      text: "The fractional part $\\{x\\} = x - \\lfloor x \\rfloor$ is what rounding down throws away, so $x = \\lfloor x \\rfloor + \\{x\\}$ with $0 \\le \\{x\\} < 1$. It climbs from $0$ towards $1$ and drops back at each integer, a sawtooth over the faint staircase of $\\lfloor x \\rfloor$. For a negative number it is the distance up from the floor, not the decimals: $\\{2.7\\} = 0.7$ but $\\{-2.7\\} = -2.7 - (-3) = 0.3$. Adding an integer leaves it alone, so $\\lfloor x + n \\rfloor = \\lfloor x \\rfloor + n$.",
    },

    draw(g) {
      axes(g, GRAPH, { xName: "x", yName: "y" });
      const x = tidy(xs.value);
      const n = Math.floor(x);

      for (let k = Math.floor(WINDOW.xmin); k <= Math.ceil(WINDOW.xmax); k++) {
        const [x0, x1] = [Math.max(k, WINDOW.xmin), Math.min(k + 1, WINDOW.xmax)];
        if (x1 <= x0) continue;
        if (shown(0, k)) g.segment(at(x0, k), at(x1, k), { color: g.accent, width: 2.5, alpha: 0.35 });
        endDot(g, k, 0, true, FRAC);
        endDot(g, k + 1, 1, false, FRAC);
      }
      curve(g, (t) => t - Math.floor(t), { color: FRAC, width: 3, jump: 0.5 });

      const fr = tidy(x - n);
      g.point(at(x, 0), { color: GOLD, r: 6 });
      g.label(at(x, 0), num(x), { color: GOLD, size: 14, bold: true, dy: -18 });
      g.segment(at(x, 0), at(x, fr), { color: GOLD, width: 2, dash: [4, 4] });
      g.point(at(x, fr), { color: GOLD, r: 7, term: "fraction" });
      g.label(at(x, fr), `{${num(x)}} = ${num(fr)}`, { color: GOLD, size: 14, bold: true, dx: 12, dy: 16, align: "left" });
    },

    readout() {
      const x = tidy(xs.value);
      const n = Math.floor(x);
      const rows: Readout[] = [
        { label: "Floor", tex: `\\lfloor ${fmt(x)} \\rfloor = ${n}` },
        { label: "Whole and fraction", tex: `${fmt(x)} = ${n} + ${fmt(tidy(x - n))}`, tone: "good" },
      ];
      return rows;
    },

    key() {
      const x = tidy(xs.value);
      const n = Math.floor(x);
      return { label: "Fractional part", tex: `\\{${fmt(x)}\\} = ${fmt(x)} - ${n < 0 ? `(${n})` : n} = ${term("fraction", fmt(tidy(x - n)))}` };
    },

    likes: [
      {
        title: "Minutes past the hour",
        text: "At 3.25 hours after noon a clock shows quarter past three: the hour hand has done 3 whole hours, the floor, and the minute hand shows the quarter left over, the fractional part. Every hour the minute hand sweeps up to the top and starts again, the sawtooth of $\\{x\\}$.",
      },
    ],

    uses: [
      {
        title: "Where a wheel has got to",
        text: "A bicycle wheel that has turned 17.3 times since the valve was at the bottom has its valve 0.3 of a turn round: the whole turns change nothing about where it sits. Machines that repeat, from gears to the hands of a watch, are read by the fractional part of the number of turns.",
        tags: ["machines", "sport"],
        image: {
          src: bikeValveTurnsImage,
          caption: "After 17.3 turns the valve sits 0.3 of a turn round from the bottom; the whole turns do not change where it is.",
          alt: "A bicycle wheel with a red valve on its rim; a gold-shaded sector with dashed edges, labelled 0.3, sweeps from the bottom of the wheel round to the valve.",
        },
      },
    ],
  };
});
