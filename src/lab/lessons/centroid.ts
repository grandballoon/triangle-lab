// The centroid: the three medians of a triangle, drawn whole, meet at one
// point, G, which lies two thirds of the way down each median from its
// corner; the key number is that 2 : 1 split.

import { C as COLOR } from "../draw.ts";
import { centroid, dist, fmt, mid, type Vec } from "../geo.ts";
import { CAPTION_AT, stageTriangle } from "../kit/triangle-stage.ts";
import { lesson, term, type Readout } from "../scene.ts";
import threePhaseCentroidImage from "../../images/three-phase-centroid.svg";
import triangleGameCentreImage from "../../images/triangle-game-centre.svg";
import triangleSignBalanceImage from "../../images/triangle-sign-balance.svg";

export default lesson((s) => {
  const t = stageTriangle(s);

  /** Each corner with the midpoint of the side opposite it. */
  const medians = (): [name: string, corner: Vec, foot: Vec][] => {
    const { A, B, C } = t;
    return [
      ["A", A, mid(B, C)],
      ["B", B, mid(C, A)],
      ["C", C, mid(A, B)],
    ];
  };

  return {
    idea: {
      title: "The centroid",
      text: "The three medians, each from a corner to the midpoint of the opposite side, cross at a single point, the centroid $G$. It sits two thirds of the way down each median from its corner: the bright part from the corner to $G$ is twice the faint part from $G$ to the midpoint, as $CG$ is twice $GM$, so each median is cut in the ratio $2 : 1$. $G$ is also the triangle's balance point.",
    },

    likes: [
      {
        title: "Balancing a tray on one finger",
        text: "A flat cardboard triangle balances on the edge of a ruler laid along any median, because the two sides of that line hold equal area. The three balance lines cross at one point, the centroid $G$, and the triangle balances flat on a fingertip placed there. This only works while the card is the same thickness all over; a lopsided weight moves the balance point.",
      },
    ],

    uses: [
      {
        title: "Finding a triangle's centre in a game",
        text: "Game engines and graphics programs often need a single point to stand for a triangle, for example to place a label or to sort triangles by distance. They use the centroid, which is simply the average of the three corners. For corners $(0, 0)$, $(6, 0)$ and $(0, 9)$, the centroid is $\\left(\\frac{0 + 6 + 0}{3}, \\frac{0 + 0 + 9}{3}\\right) = (2, 3)$.",
        tags: ["game-design"],
        image: {
          src: triangleGameCentreImage,
          caption: "A game's triangle mesh: the engine stands each triangle for one point, its centroid, the average of the three corners.",
          alt: "A computer monitor showing three coloured triangles; on the green one, dashed medians from each corner meet at a gold dot.",
        },
      },
      {
        title: "Hanging a triangular sign level",
        text: "A flat triangular sign or a piece of a hanging mobile, made of one even material, has its centre of mass at the centroid. Hang it from a pivot at that point and it stays balanced whichever way it is turned, with no corner dipping down. To find that point on a cut-out, you only need to draw two medians and mark where they cross.",
        tags: ["home"],
        image: {
          src: triangleSignBalanceImage,
          caption: "A flat triangular sign hung from a pivot at its centroid stays balanced however it is turned.",
          alt: "A wooden triangle hanging on a cord from a beam, pinned where its three dashed medians cross.",
        },
      },
      {
        title: "Three-phase mains",
        text: "In a balanced three-phase supply, the voltages between the three lines can be drawn as the sides of an equilateral triangle, with the neutral at its centroid. In Britain each side is $400$ volts, so each median is $400 \\cdot \\tfrac{\\sqrt3}{2} \\approx 346$ volts, and the centroid is two thirds of the way down it: $\\tfrac23 \\cdot 346 \\approx 231$ volts from each corner. That is the $230$ volts between a line and the neutral, the supply at an ordinary socket.",
        tags: ["electrical"],
        image: {
          src: threePhaseCentroidImage,
          caption: "Three-phase mains: the neutral sits at the centroid of the triangle of line voltages, two thirds down each median, so 400 volts between lines gives 230 to neutral.",
          alt: "Three cable terminals coloured brown, black and grey at the corners of an equilateral triangle on a panel, with a blue neutral terminal at its centre, joined by dashed gold lines and labelled 400 V and 230 V.",
        },
      },
    ],

    draw(g) {
      const { A, B, C } = t;
      const G = centroid([A, B, C]);
      const hot = g.accent;
      g.polygon([A, B, C], { color: COLOR.dim, width: 2.5, fill: "rgba(255, 255, 255, 0.04)" });
      medians().forEach(([, corner, foot], i) => {
        const count = (i + 1) as 1 | 2 | 3;
        const [p, q] = i === 0 ? [B, C] : i === 1 ? [C, A] : [A, B];
        g.ticks(p, foot, count, { color: COLOR.dim });
        g.ticks(foot, q, count, { color: COLOR.dim });
        const fromC = i === 2;
        g.segment(corner, G, { color: hot, width: 3.5, term: fromC ? "cg" : undefined });
        g.segment(G, foot, { color: hot, width: 3.5, alpha: 0.45, term: fromC ? "gm" : undefined });
        g.point(foot, { color: COLOR.dim, r: 3.5 });
      });
      g.label(mid(A, B), "M", { color: COLOR.dim, dy: -18 });
      g.point(G, { color: COLOR.gold, r: 7, label: "G" });
      g.label(CAPTION_AT, "Centroid: where the three medians meet, two thirds of the way down each.", { size: 16 });
    },

    readout() {
      const G = centroid([t.A, t.B, t.C]);
      // The median from C is the key number.
      return medians().slice(0, 2).map(([name, corner, foot]): Readout => ({
        label: `Median from ${name}`,
        tex: `${name}G = ${fmt(dist(corner, G), 2)} = 2 \\times ${fmt(dist(G, foot), 2)}`,
        tone: "good",
      }));
    },

    key() {
      const G = centroid([t.A, t.B, t.C]);
      const foot = mid(t.A, t.B);
      return {
        label: "Each median is cut 2 : 1",
        tex: `CG = ${term("cg", fmt(dist(t.C, G), 2))} = 2 \\times ${term("gm", fmt(dist(G, foot), 2))} = 2 \\times GM`,
        tone: "good",
      };
    },
  };
});
