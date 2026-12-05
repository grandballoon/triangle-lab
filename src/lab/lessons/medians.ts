// The median of a triangle: the segment CM from a corner to the midpoint M
// of the opposite side, which cuts the triangle into two pieces of equal
// area, shaded. A second case holds C over the middle of AB: in an
// isosceles triangle the median from the apex meets the base square on.

import { C as COLOR } from "../draw.ts";
import { angleAt, dist, fmt, mid, triangleArea } from "../geo.ts";
import { degTex } from "../kit/circle-angles.ts";
import { CAPTION_AT, overMidpoint, stageTriangle } from "../kit/triangle-stage.ts";
import { lesson, term, type Idea, type Readout } from "../scene.ts";
import medianFieldImage from "../../images/median-field.svg";

const TERMS = ["median", "isosceles apex"] as const;

const CAPTION: Record<(typeof TERMS)[number], string> = {
  median: "Median: a segment from a corner to the midpoint of the opposite side.",
  "isosceles apex": "Isosceles: the median from the apex meets the base at right angles.",
};

const IDEA: Record<(typeof TERMS)[number], Idea> = {
  median: {
    title: "The median",
    text: "A median joins a corner to the midpoint of the opposite side: here $CM$, with $M$ halfway along $AB$, as the ticks show. It cuts the triangle into two pieces of equal area, $ACM$ and $MBC$, since both have half of $AB$ as a base and the same height up to $C$. However the corners move, the median stays on the midpoint.",
  },
  "isosceles apex": {
    title: "The median from an isosceles apex",
    subtitle: "When CA = CB",
    text: "Here $C$ is held over the middle of $AB$, so $CA = CB$ and the triangle is isosceles. The median $CM$ from the apex then meets the base at a right angle, and splits the triangle into two mirror-image halves.",
  },
};

export default lesson((s) => {
  const pick = s.choice("Term", TERMS);
  const isosceles = (): boolean => pick.value === "isosceles apex";
  const t = stageTriangle(s, (p, base) => (isosceles() ? overMidpoint(p, base) : p));
  const M = () => mid(t.A, t.B);

  return {
    idea: () => IDEA[pick.value],

    likes: [
      {
        title: "Cutting a sandwich fairly",
        text: "Cut a triangular sandwich from one corner to the middle of the opposite crust and the two pieces hold the same amount of sandwich. Each piece has half the crust as its base and the same height up to the corner, so their areas match even though their shapes do not. That cut is a median.",
      },
    ],

    uses: [
      {
        title: "Sharing a triangular field",
        text: "Two farmers share a triangular field equally. A fence from one corner to the midpoint of the far side, a median, splits it into two pieces of equal area, because both pieces have half that side as a base and the same height up to the corner. Laying it out takes only a tape measure, to find the midpoint, and no angles at all.",
        tags: ["navigation"],
        image: {
          src: medianFieldImage,
          caption: "Sharing a field: a fence from one corner to the midpoint of the far side, a median, splits a triangular field into two pieces of equal area.",
          alt: "A triangular field split by a wooden fence from its top corner to the middle of its base, one side green and the other wheat-coloured, with the triangle and fence in dashed gold and ticks on the two equal halves of the base.",
        },
      },
    ],

    draw(g) {
      t.C.set(t.C);
      const { A, B, C } = t;
      const m = M();
      const hot = g.accent;
      g.polygon([A, m, C], { fill: "rgba(255, 255, 255, 0.08)", stroke: null, term: "left-half", feature: "area" });
      g.polygon([m, B, C], { fill: "rgba(255, 255, 255, 0.03)", stroke: null, term: "right-half", feature: "area" });
      g.polygon([A, B, C], { color: COLOR.dim, width: 2.5 });
      g.segment(C, m, { color: hot, width: 4 });
      g.ticks(A, m, 1, { color: hot });
      g.ticks(m, B, 1, { color: hot });
      g.point(m, { color: hot, r: 4 });
      g.label(m, "M", { color: hot, dy: -20 });
      if (isosceles()) {
        g.ticks(C, A, 2, { color: COLOR.dim });
        g.ticks(C, B, 2, { color: COLOR.dim });
        g.angle(C, m, B, { color: hot, r: 18 });
      }
      g.label(CAPTION_AT, CAPTION[pick.value], { size: 16 });
    },

    readout() {
      t.C.set(t.C);
      const { A, B, C } = t;
      const m = M();
      const rows: Readout[] = [
        { label: "Halves of the base", tex: `AM = ${fmt(dist(A, m), 2)},\\ MB = ${fmt(dist(m, B), 2)}` },
        {
          label: "Areas either side",
          tex: `${term("left-half", fmt(triangleArea(A, m, C), 2))} \\text{ and } ${term("right-half", fmt(triangleArea(m, B, C), 2))}`,
          tone: "good",
        },
      ];
      if (isosceles()) rows.push({ label: "Where the median meets the base", tex: `\\angle CMB = ${degTex(angleAt(C, m, B))}`, tone: "good" });
      return rows;
    },
  };
});
