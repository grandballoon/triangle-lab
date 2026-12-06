// The semiperimeter of a triangle: half the distance round its edge. The
// edge from A to the gold mark halfway round is lit, the rest of the way
// back to A is the other, equal half, and the key number is s = p / 2.

import { C as COLOR } from "../draw.ts";
import { fmt } from "../geo.ts";
import { edgeAt, perimeterOf, walkedPath } from "../kit/triangle-parts.ts";
import { CAPTION_AT, labelSides, stageTriangle } from "../kit/triangle-stage.ts";
import { lesson, term } from "../scene.ts";
import heronPlotImage from "../../images/heron-plot.svg";

export default lesson((s) => {
  const t = stageTriangle(s);

  return {
    idea: {
      title: "The semiperimeter",
      text: "The semiperimeter $s$ is half of the perimeter, $s = \\frac{a + b + c}{2}$. The lit edge runs from $A$ halfway round the triangle, to the gold mark; the dim edge from there back to $A$ is the other half, just as long. However the corners move, the mark stays halfway round.",
    },

    likes: [
      {
        title: "Meeting a friend halfway round",
        text: "You and a friend start at the same corner of a triangular block and walk round it in opposite directions at the same pace. You meet exactly halfway round, so each of you has walked the semiperimeter $s$, and together you have covered the whole perimeter $p = 2s$.",
      },
    ],

    uses: [
      {
        title: "Area from three sides",
        text: "Heron's formula finds a triangle's area from its sides alone, using the semiperimeter: $\\text{Area} = \\sqrt{s(s - a)(s - b)(s - c)}$. For a plot with sides $9$, $12$ and $15$ metres, $s = 18$ and the area is $\\sqrt{18 \\cdot 9 \\cdot 6 \\cdot 3} = 54$ square metres. Surveyors can use this to find the area of a plot from three tape measurements, with no angles needed.",
        tags: ["navigation"],
        image: {
          src: heronPlotImage,
          caption: "Surveying a plot: three tape measurements of 9, 12 and 15 metres are enough for Heron's formula to give its area of 54 square metres.",
          alt: "A triangular green plot with pegs at its corners and sides labelled 9, 12 and 15, shaded in dashed gold with 54 written inside, beside a surveyor holding a clipboard.",
        },
      },
    ],

    draw(g) {
      const corners = t.corners();
      const p = perimeterOf(corners);
      g.polygon(corners, { color: COLOR.dim, width: 2.5, fill: "rgba(255, 255, 255, 0.04)" });
      g.path(walkedPath(corners, p / 2), { color: g.accent, width: 5, term: "semi" });
      labelSides(g, corners, (name, length) => `${name} = ${fmt(length, 2)}`);
      g.point(edgeAt(corners, p / 2), { color: COLOR.gold, r: 8, label: "halfway" });
      g.label(CAPTION_AT, "Semiperimeter: half the distance round, s = (a + b + c) / 2.", { size: 16 });
    },

    readout() {
      return [{ label: "Perimeter", tex: `p = a + b + c = ${fmt(perimeterOf(t.corners()), 2)}` }];
    },

    key() {
      const p = perimeterOf(t.corners());
      return { label: "Semiperimeter", tex: `s = \\frac{p}{2} = ${term("semi", fmt(p / 2, 2))}` };
    },
  };
});
