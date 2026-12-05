// The Angle Bisector Theorem: the bisector from A cuts BC in the ratio of the
// sides it runs between, BX : XC = AB : AC. The finished figure shows why:
// the bisector extended to meet the line through B parallel to AC makes an
// isosceles triangle (BE = AB) and a pair of similar triangles (AXC and EXB).

import { C, tint } from "../draw.ts";
import { add, dist, fmt, lerp, lineLine, normalize, onSegment, sub, toRad, vec } from "../geo.ts";
import { inSector, labelAway, ratio } from "../kit/triangles-measure.ts";
import { lesson, term, type Readout } from "../scene.ts";
import cornerPlotImage from "../../images/corner-plot.svg";
import cornerShelfImage from "../../images/corner-shelf.svg";

const B = vec(-3.5, 0.2);

const NEAR_B = C.gold; // AB, and everything the proof shows equal or proportional to it
const NEAR_C = C.blue; // AC and the piece of BC beside it
const HALF = C.pink; // the bisector and the equal half-angles
const CROSS = C.violet; // the vertical angles at X

export default lesson((s) => {
  // A stays within reach of B, because BE = AB has to fit below the triangle.
  const A = s.point(-1.6, 3.9, { label: "A", constrain: inSector(B, 2.4, 4.3, toRad(25), toRad(135)) });
  const P = s.point(5.2, 0.2, { label: "C", constrain: onSegment(vec(1.5, 0.2), vec(7, 0.2)) });

  const figure = () => {
    const along = add(normalize(sub(B, A)), normalize(sub(P, A)));
    const X = lineLine(A, add(A, along), B, P) ?? lerp(B, P, 0.5);
    // E: where the bisector meets the parallel to AC through B.
    const E = lineLine(A, X, B, add(B, sub(P, A))) ?? X;
    return { X, E };
  };

  return {
    idea: {
      title: "The angle bisector theorem",
      text: "The bisector $AX$ of the angle at $A$ cuts the far side in the ratio of the near sides: $\\dfrac{BX}{XC} = \\dfrac{AB}{AC}$. Extended, it meets the dashed line through $B$ parallel to $AC$ at $E$. Alternate angles make $\\angle AEB$ equal to the half-angle at $A$, so triangle $ABE$ is isosceles with $BE = AB$; and the shaded triangles $AXC$ and $EXB$, with equal angles at $A$ and $E$ and vertical angles at $X$, are similar. So $\\dfrac{BX}{XC} = \\dfrac{BE}{AC} = \\dfrac{AB}{AC}$.",
    },

    likes: [
      {
        title: "Pointing halfway between two friends",
        text: "You stand at $A$, with one friend 6 metres away and another 3 metres away. Point your arm exactly halfway between them, and it aims at the spot on the line joining them that is twice as far from the farther friend as from the nearer. The longer side at $A$ always gets the longer piece next to it.",
      },
      {
        title: "Sharing winnings by stake",
        text: "Two people chip in 3 pounds and 2 pounds and win a prize, and they share it $3 : 2$. The bisector shares out the far side $BC$ in just the same way, in the ratio of the two sides at $A$. Unlike a prize, nobody chose that ratio: the equal angles force it.",
      },
    ],

    uses: [
      {
        title: "Splitting a corner plot",
        text: "A triangular garden has fences of 12 metres and 8 metres meeting at a corner. A path from that corner that splits it into two equal angles meets the far fence in the ratio $12 : 8 = 3 : 2$. The two beds share the same height from the corner, so their areas are split $3 : 2$ as well, before anyone measures them.",
        tags: ["gardening"],
        image: {
          src: cornerPlotImage,
          caption: "A triangular garden split by a path that halves the corner angle: the path meets the far fence in the ratio 12 : 8, and the two beds share their area the same way.",
          alt: "A grassy triangular plot seen from above, fenced in wood, with sides labelled 12 and 8; a cream path dashed in gold runs from the corner between them to the far fence, two equal gold angle marks at the corner, pink flowers in one bed and purple in the other.",
        },
      },
      {
        title: "Placing a bracket under a corner shelf",
        text: "A triangular shelf fits a square corner, with edges of 60 and 40 centimetres along the walls and a front edge of about 72 centimetres. A support running straight out from the corner, halfway between the walls, meets the front edge in the ratio $60 : 40$: about 43 centimetres from one end and 29 from the other. You can mark the spot before fixing anything.",
        tags: ["carpentry", "home"],
        image: {
          src: cornerShelfImage,
          caption: "A corner shelf seen from above: a bracket running straight out from the corner, halfway between the walls, meets the front edge in the ratio 60 : 40.",
          alt: "A wooden triangular shelf fitted into the corner of two cream walls, seen from above, with a steel bracket from the corner to a gold dot on the front edge; two equal gold angle marks split the corner, and the shelf is outlined in dashed gold.",
        },
      },
    ],

    draw(g) {
      const { X, E } = figure();

      g.polygon([A, X, P], { fill: tint(NEAR_C, 0.16), stroke: null });
      g.polygon([E, X, B], { fill: tint(NEAR_B, 0.16), stroke: null });
      g.line(B, E, { color: C.dim, width: 2, dash: [8, 6] });
      g.chevrons(A, P, 1, { color: C.ink });
      g.chevrons(E, B, 1, { color: C.ink });
      g.segment(X, E, { color: HALF, width: 2.5, dash: [7, 5] });
      g.segment(B, E, { color: NEAR_B, term: "be" });
      g.ticks(B, E, 1, { color: NEAR_B });
      g.ticks(A, B, 1, { color: NEAR_B });
      g.angle(A, E, B, { color: HALF, fill: true, r: 34 });
      g.angle(A, X, P, { color: CROSS, r: 18, arcs: 2, width: 2 });
      g.angle(E, X, B, { color: CROSS, r: 18, arcs: 2, width: 2 });

      g.segment(A, B, { color: NEAR_B, term: "ab" });
      g.segment(A, P, { color: NEAR_C, term: "ac" });
      g.segment(B, X, { color: NEAR_B, width: 5, term: "bx" });
      g.segment(X, P, { color: NEAR_C, width: 5, term: "xc" });
      g.segment(A, X, { color: HALF });
      g.angle(B, A, X, { color: HALF, fill: true, r: 34 });
      g.angle(X, A, P, { color: HALF, fill: true, r: 34 });

      g.point(B, { r: 4 });
      g.point(E, { color: C.ink });
      labelAway(g, E, "E", A);
      g.point(X, { color: HALF, term: "split" });
      g.label(B, "B", { dx: -16, dy: 6, bold: true });
      // Tuck X's name under the base, on the side the extended bisector leaves free.
      labelAway(g, X, "X", add(X, vec(E.x >= X.x ? 1 : -1, 1)), { color: HALF });
    },

    readout() {
      const { X, E } = figure();
      const ab = dist(A, B);
      const ac = dist(A, P);
      const bx = dist(B, X);
      const xc = dist(X, P);
      const be = dist(B, E);
      const rows: Readout[] = [
        { label: "Sides at $A$", tex: `AB = ${term("ab", fmt(ab, 2))},\\quad AC = ${term("ac", fmt(ac, 2))}` },
        { label: "Pieces of $BC$", tex: `BX = ${term("bx", fmt(bx, 2))},\\quad XC = ${term("xc", fmt(xc, 2))}` },
        { label: "Isosceles $ABE$", tex: `BE = ${term("be", fmt(be, 2))} = AB`, tone: "good" },
      ];
      return rows;
    },

    key() {
      const { X } = figure();
      const split = ratio(dist(B, X), dist(X, P));
      return {
        label: "The theorem",
        tex: `\\frac{BX}{XC} = \\frac{AB}{AC} = ${term("split", fmt(split, 2))}`,
        tone: "good",
      };
    },
  };
});
