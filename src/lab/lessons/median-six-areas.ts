// The three medians of a triangle cut it into six triangles of equal area.
// The finished figure tints the six pieces with their areas and ticks the
// halves of each side: the two pieces beside a midpoint have equal bases and
// share the altitude from the centroid, so they match in pairs, and since each
// median halves the whole, the three pairs match each other too.

import { C, tint } from "../draw.ts";
import { centroid, fmt, mid, triangleArea, type Vec } from "../geo.ts";
import { agree, looseTriangle } from "../kit/areas.ts";
import { lesson, term } from "../scene.ts";
import fieldThreePlotsImage from "../../images/field-three-plots.svg";
import triangleCakeSixImage from "../../images/triangle-cake-six.svg";

const PIECES = [C.blue, C.cyan, C.violet, C.pink, C.orange, C.green];

export default lesson((s) => {
  const [A, B, P] = looseTriangle(s);

  const figure = () => {
    const D = mid(B, P);
    const E = mid(P, A);
    const F = mid(A, B);
    const G = centroid([A, B, P]);
    const six: Vec[][] = [[G, A, F], [G, F, B], [G, B, D], [G, D, P], [G, P, E], [G, E, A]];
    return { D, E, F, G, six };
  };

  return {
    idea: {
      title: "Six equal pieces",
      text: "The three medians cut triangle $ABC$ into six pieces, and however the corners move, the six areas written in them are equal, each $\\tfrac16 [ABC]$. The two pieces beside each midpoint stand on equal halves of a side, ticked alike, and share the altitude from the centroid $G$, so they match in pairs. The median $AD$ halves the whole triangle, and each half holds one piece of the pair on $BC$ and both pieces of another pair, so those two pairs match; the same holds for every median, so all six are equal.",
    },

    likes: [
      {
        title: "Cutting a sandwich from a corner",
        text: "Cut a triangular sandwich from one corner to the middle of the opposite edge. The two halves can look quite different, one long and thin, one short and wide, but they are the same size: both rise to the same corner, so they have the same height, and they stand on equal halves of the edge.",
      },
      {
        title: "Long thin slices and short wide ones",
        text: "Cut along all three medians and the six slices look unequal. But each one stands on half of an edge and reaches a third of the way up towards the opposite corner, so area $= \\tfrac12 \\cdot$ base $\\cdot$ height comes out the same: a slice on a short edge makes up for it by reaching higher.",
      },
    ],
    uses: [
      {
        title: "A triangular cake for six",
        text: "A triangular tray bake can be shared among six people without measuring anything but the edges. Find the middle of each edge, and cut from each corner to the middle of the opposite edge. The six pieces have different shapes but exactly equal amounts of cake.",
        tags: ["home"],
        image: {
          src: triangleCakeSixImage,
          caption: "A triangular tray bake cut from each corner to the middle of the opposite edge: the six pieces differ in shape but hold exactly the same amount of cake.",
          alt: "A lopsided triangular cake on a wooden board, cut along its three medians into six pieces alternately pink and cream, the cuts in dashed gold and ticks marking each edge's halves.",
        },
      },
      {
        title: "Three equal plots",
        text: "To split a triangular field among three owners, find the point $G$ where two medians cross, and run fences from $G$ to the three corners. Each plot is two of the six equal pieces, so each owner gets exactly a third, and each plot keeps a whole side of the field as its frontage.",
        tags: ["navigation"],
        image: {
          src: fieldThreePlotsImage,
          caption: "A triangular field fenced from the point where its medians cross to each corner, giving three owners exactly a third each, every plot with a whole side as frontage.",
          alt: "A triangular field split by wooden fences from a central point G to its three corners into green, tan and teal plots, with the medians crossing at G in dashed gold and ticks marking each side's halves.",
        },
      },
    ],

    draw(g) {
      const { D, E, F, G, six } = figure();

      six.forEach((piece, i) => g.polygon(piece, { fill: tint(PIECES[i], 0.3), stroke: null, term: i === 3 ? "sixth" : undefined }));

      g.polygon([A, B, P], { term: "whole" });
      g.segment(A, D, { color: g.accent, width: 2.5 });
      g.segment(B, E, { color: g.accent, width: 2.5 });
      g.segment(P, F, { color: g.accent, width: 2.5 });

      // Equal halves of each side, so the pieces on them pair up.
      g.ticks(B, D, 1, { color: C.ink });
      g.ticks(D, P, 1, { color: C.ink });
      g.ticks(P, E, 2, { color: C.ink });
      g.ticks(E, A, 2, { color: C.ink });
      g.ticks(A, F, 3, { color: C.ink });
      g.ticks(F, B, 3, { color: C.ink });

      six.forEach((piece, i) =>
        g.label(centroid(piece), fmt(triangleArea(piece[0], piece[1], piece[2]), 2), {
          color: PIECES[i],
          size: 13,
          bold: true,
        }),
      );

      g.point(D, { label: "D" });
      g.point(E, { label: "E" });
      g.point(F, { label: "F" });
      g.point(G, { label: "G", color: g.accent });
    },

    readout() {
      const { D, six } = figure();
      const whole = triangleArea(A, B, P);
      const half = triangleArea(A, P, D);
      const areas = six.map(([p, q, r]) => triangleArea(p, q, r));
      const equal = areas.every((x) => agree(x, whole / 6));
      return [
        { label: "Whole triangle", tex: `[ABC] = ${fmt(whole, 2)}` },
        {
          label: "Cut by a median",
          tex: `[ACD] = ${fmt(half, 2)},\\quad \\tfrac12 [ABC] = ${fmt(whole / 2, 2)}`,
          tone: agree(half, whole / 2) ? "good" : "warn",
        },
        {
          label: "Smallest and largest of the six",
          tex: `${fmt(Math.min(...areas), 2)} \;\\text{and}\; ${fmt(Math.max(...areas), 2)}`,
          tone: equal ? "good" : "warn",
        },
      ];
    },

    key() {
      const { D, G } = figure();
      const whole = triangleArea(A, B, P);
      const sixth = triangleArea(G, D, P);
      return {
        label: "One piece of the six",
        tex: `\\frac{[GDC]}{[ABC]} = \\frac{${term("sixth", fmt(sixth, 2))}}{${term("whole", fmt(whole, 2))}} = \\tfrac16`,
        tone: agree(sixth, whole / 6) ? "good" : "warn",
      };
    },
  };
});
