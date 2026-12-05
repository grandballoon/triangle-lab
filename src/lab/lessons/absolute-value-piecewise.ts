// Absolute value as distance. |x − c| is the distance from x to c, so it is
// never negative; written out it is x − c for x ≥ c and c − x for x < c, two
// straight pieces meeting at a corner over c. The finished figure draws the
// V in its two colours with each piece's rule beside it, and the distance
// from x to c twice: as a gold bar along the axis and as the height of the
// gold dot above x. With c = 0 the V is y = |x|.

import { C } from "../draw.ts";
import { fmt } from "../geo.ts";
import { axes } from "../kit/algebra.ts";
import { num } from "../kit/coordinates.ts";
import { at, curve, GRAPH, shown } from "../kit/functions.ts";
import { lesson, term, type Readout } from "../scene.ts";
import shaftCaliperToleranceImage from "../../images/shaft-caliper-tolerance.svg";

const GOLD = C.gold;
const LEFT = C.violet;
const RIGHT = C.cyan;

export default lesson((s) => {
  const xs = s.slider({ label: "x =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: -6, max: 6, value: -1, step: 0.5, format: (v) => num(v) });
  const cs = s.slider({ label: "c =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: -4, max: 4, value: 2, step: 0.5, format: (v) => num(v) });

  /** `x - c` for TeX, with the numbers put in. */
  const inside = (): string => {
    const [x, c] = [xs.value, cs.value];
    return c === 0 ? fmt(x) : `${fmt(x)} - ${c < 0 ? `(${fmt(c)})` : fmt(c)}`;
  };

  return {
    idea: {
      title: "Distance on the number line",
      text: "$|x - c|$ is the distance from $x$ to $c$ on the number line, so it is never negative: it is the gold bar along the axis, and the height of the gold dot above $x$. Written without the bars, $|x - c| = x - c$ when $x \\ge c$ and $c - x$ when $x < c$, so the graph is two straight pieces, a V with its corner over $c$. With $c = 0$ it is $y = |x|$, an even function, since $x$ and $-x$ are the same distance from $0$.",
    },

    draw(g) {
      axes(g, GRAPH, { xName: "x", yName: "y" });
      const [x, c] = [xs.value, cs.value];
      const abs = (t: number): number => Math.abs(t - c);
      curve(g, abs, { color: LEFT, width: 3, to: c });
      curve(g, abs, { color: RIGHT, width: 3, from: c });
      g.label(at(c - 2.6, 3.4), c === 0 ? "y = −x" : `y = ${num(c)} − x`, { color: LEFT, size: 15, bold: true });
      g.label(at(c + 2.6, 3.4), c === 0 ? "y = x" : `y = x − ${num(c)}`.replace("− −", "+ "), { color: RIGHT, size: 15, bold: true });
      g.point(at(c, 0), { color: C.ink, r: 5 });
      g.label(at(c, 0), c === 0 ? "0" : "c", { color: C.ink, size: 13, bold: true, dy: -16 });

      // The distance from x to c, along the axis and up to the graph.
      const d = abs(x);
      g.segment(at(c, 0), at(x, 0), { color: GOLD, width: 6, alpha: 0.7, term: "distance" });
      if (shown(x, d)) {
        g.segment(at(x, 0), at(x, d), { color: GOLD, width: 2, dash: [4, 4], term: "distance" });
        g.point(at(x, d), { color: GOLD, r: 7 });
        const name = c === 0 ? `|${num(x)}|` : `|${num(x)} − ${num(c)}|`.replace("− −", "+ ");
        g.label(at(x, d), `${name} = ${num(d)}`, { color: GOLD, size: 14, bold: true, dx: x >= c ? 12 : -12, dy: 14, align: x >= c ? "left" : "right" });
      }
    },

    readout() {
      const [x, c] = [xs.value, cs.value];
      const rows: Readout[] = [
        {
          label: "Which piece",
          tex: x >= c ? `x \\ge c: \\ |x - c| = x - c` : `x < c: \\ |x - c| = c - x`,
        },
      ];
      return rows;
    },

    key() {
      return { label: "Distance from x to c", tex: `|${inside()}| = ${term("distance", fmt(Math.abs(xs.value - cs.value)))}` };
    },

    likes: [
      {
        title: "Kilometres to the next town",
        text: "A road sign gives the distance to the next town, never a negative one, whether the town lies ahead or behind. Distance forgets direction, and $|x - c|$ is the distance between $x$ and $c$ whichever is larger.",
      },
    ],

    uses: [
      {
        title: "Tolerance on a machined part",
        text: "A drawing that asks for a shaft 25 mm across, give or take 0.1 mm, judges each shaft by its error $|d - 25|$, which is $25 - d$ below 25 mm and $d - 25$ above: a V with its point at 25. The shaft passes where the V is on or under the line at height 0.1, from 24.9 to 25.1 mm. A shaft of 25.06 mm has error 0.06 and passes; one of 24.85 mm has error 0.15 and is rejected.",
        tags: ["machines", "trade-tricks"],
        image: {
          src: shaftCaliperToleranceImage,
          caption: "The error |d − 25| is a V with its point at 25; it stays under the tolerance line at 0.1 from 24.9 to 25.1 mm, so 25.06 passes and 24.85 is rejected.",
          alt: "A graph of error = |d − 25| against d from 24.8 to 25.2, a V with its point at 25 cut by a dashed gold tolerance line at 0.1. The part of the V under the line, from 24.9 to 25.1, is gold, with a green pass point at 25.06, error 0.06, and a red reject point at 24.85, error 0.15.",
        },
      },
    ],
  };
});
