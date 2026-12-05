// The area of a parallelogram is base × height. Sliding the top side along
// its own line changes the slant but not the area. The finished figure cuts
// the overhanging triangle off one end and shows it moved to the other, which
// makes a rectangle with the same base and height.

import { C, tint } from "../draw.ts";
import { add, clamp, fmt, vec, type Vec } from "../geo.ts";
import { GLASS } from "../kit/quadrilaterals.ts";
import { lesson, term } from "../scene.ts";
import slantedPlotRoadsImage from "../../images/slanted-plot-roads.svg";

const A = vec(-2.5, -3.2);
const MIN_BASE = 2.5;
const MAX_BASE = 4.8;
const TOP_MIN = -0.8;
const TOP_MAX = 3.6;

const BASE = C.blue;
const HEIGHT = C.green;
const CUT = C.pink;

export default lesson((s) => {
  const B = s.point(1.7, A.y, { label: "B" });
  const D = s.point(-0.4, 2.2, { label: "D" });
  // The top side may overhang the base by at most the base's own length, so a
  // single cut is always enough to square the parallelogram up.
  B.constrain = (p) => vec(clamp(p.x, A.x + Math.max(MIN_BASE, Math.abs(D.x - A.x)), A.x + MAX_BASE), A.y);
  D.constrain = (p) => {
    const b = B.x - A.x;
    return vec(clamp(p.x, A.x - b, A.x + b), clamp(p.y, TOP_MIN, TOP_MAX));
  };

  const measure = () => {
    const b = B.x - A.x;
    return { b, Cc: vec(D.x + b, D.y), h: D.y - A.y };
  };

  return {
    idea: {
      title: "Base times height",
      text: "A parallelogram has the area of a rectangle with the same base $b$ and height $h$: area $= bh$. The green height drops straight from a top corner to the base and cuts a right triangle off one end. Moved along by exactly $b$, the pink triangle fits the other end, since opposite sides are equal and parallel, and the parallelogram becomes the outlined $b \\times h$ rectangle. Sliding the top side along its dashed line changes the slant but neither $b$ nor $h$, so the area stays the same.",
    },

    likes: [
      {
        title: "Pushing a ream of paper over",
        text: "Push a ream of paper so it leans over and its side becomes a parallelogram. Every sheet is the same size as before and there are just as many of them, so the side's area cannot have changed: only the height of the stack and the length of a sheet matter, not how far it leans. That is why the area is $bh$.",
      },
    ],

    uses: [
      {
        title: "Valuing a slanted plot",
        text: "A plot of land between two parallel roads, $30$ m apart, with $20$ m of frontage on one of them has an area of $20 \\cdot 30 = 600$ square metres, however much its side boundaries slant. A surveyor needs the frontage and the distance straight across between the roads, not the length of the slanting sides.",
        tags: ["navigation", "money"],
        image: {
          src: slantedPlotRoadsImage,
          caption: "A slanted plot between two parallel roads: its area is the frontage times the distance straight across between the roads, however much its sides slant.",
          alt: "A slanted green plot with a small house on it between two parallel roads, its frontage marked 20 and the perpendicular distance between the roads marked 30.",
        },
      },
    ],

    draw(g) {
      const { b, Cc, h } = measure();
      const leansRight = D.x >= A.x;
      const shift = (p: Vec, by: number): Vec => add(p, vec(by, 0));

      // The line the top side slides along.
      g.line(D, Cc, { color: C.faint, width: 2, dash: [8, 6] });

      g.polygon([A, B, Cc, D], { fill: tint(g.accent, 0.1), color: g.accent });
      g.segment(A, B, { color: BASE, width: 4 });
      g.along(A, B, `b = ${fmt(b)}`, { color: BASE, offset: -16 });

      // The triangle under the overhanging side, and where it lands at the other end.
      const corner = leansRight ? A : B;
      const top = leansRight ? D : Cc;
      const foot = vec(top.x, A.y);
      const triangle = [corner, foot, top];
      g.segment(top, foot, { color: HEIGHT, width: 2.5, dash: [6, 5] });
      g.angle(top, foot, leansRight ? B : A, { color: HEIGHT, r: 14, width: 2 });
      g.along(foot, top, `h = ${fmt(h)}`, { color: HEIGHT, offset: leansRight ? -14 : 14 });
      g.polygon(triangle, { stroke: C.dim, width: 1.5, dash: [4, 4] });
      g.polygon([vec(D.x, A.y), vec(Cc.x, A.y), Cc, D], { fill: GLASS, stroke: C.ink, width: 2.5, term: "area" });
      g.polygon(
        triangle.map((p) => shift(p, leansRight ? b : -b)),
        { fill: tint(CUT, 0.3), stroke: CUT, width: 2 },
      );

      g.point(A, { color: g.accent });
      g.label(A, "A", { color: g.accent, dx: -14, dy: -14, bold: true });
      g.point(Cc, { color: g.accent });
      g.label(Cc, "C", { color: g.accent, dx: 14, dy: 14, bold: true });
    },

    readout() {
      const m = measure();
      return [{ label: "Base and height", tex: `b = ${fmt(m.b)},\\quad h = ${fmt(m.h)}` }];
    },

    key() {
      const m = measure();
      return { label: "Area", tex: `bh = ${fmt(m.b)} \\cdot ${fmt(m.h)} = ${term("area", fmt(m.b * m.h))}`, tone: "good" };
    },
  };
});
