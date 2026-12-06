// The interior angles of an n-gon sum to 180°(n − 2). The diagonals from one
// vertex cut the polygon into n − 2 triangles, and the triangles' angles are
// exactly the polygon's angles, cut into pieces: the finished figure draws the
// fan and colours each triangle's three angles alike.

import { C, tint } from "../draw.ts";
import { fmt, toDeg, vec } from "../geo.ts";
import { convexPolygon, interiorAngles, pieceColor } from "../kit/polygons.ts";
import { lesson, term } from "../scene.ts";
import footballPanelsImage from "../../images/football-panels.svg";
import hexagonQuiltRosetteImage from "../../images/hexagon-quilt-rosette.svg";
import pentagonPlotSurveyImage from "../../images/pentagon-plot-survey.svg";

const MAX_SIDES = 12;

export default lesson((s) => {
  const sides = s.slider({ label: "n =", at: vec(-7.4, -4.3), width: 4.5, min: 3, max: MAX_SIDES, value: 6, step: 1 });
  const polygon = convexPolygon(s, {
    max: MAX_SIDES,
    sides: () => sides.value,
    center: vec(0, 0.6),
    radius: 3.6,
    box: [-7.5, 7.5, -3.4, 4.5],
    first: { label: "A", color: C.gold },
  });

  return {
    idea: {
      title: "The interior angle sum",
      text: "The interior angles of any convex polygon with $n$ sides add up to $180^\\circ(n - 2)$. The $n - 3$ diagonals from $A$ fan the polygon into $n - 2$ triangles, each with angles summing to $180^\\circ$. Every angle of every triangle, coloured with its triangle, is a piece of one of the polygon's angles, and together the pieces use each polygon angle up exactly.",
    },

    likes: [
      {
        title: "Cutting a flatbread from one corner",
        text: "Cut a many-sided flatbread into wedges by slicing from one corner to every corner that is not next to it. With $n$ corners you make $n - 3$ cuts and get $n - 2$ triangular pieces. Every corner of every piece is part of a corner of the flatbread, and together they make up all of them, so the flatbread's corners total $n - 2$ lots of $180^\\circ$.",
      },
      {
        title: "Pegging out one more corner of a groundsheet",
        text: "Pull out the middle of one edge of a pegged groundsheet and peg it down as a new corner. The sheet gains one triangle, and its three angles all go to corners: one is the new corner and the other two widen the corners on either side. So each corner you add adds $180^\\circ$ to the total.",
      },
    ],

    uses: [
      {
        title: "Why a football is round",
        text: "A classic football is sewn from pentagons and hexagons. A regular pentagon's angles are $\\tfrac{540^\\circ}{5} = 108^\\circ$ and a regular hexagon's are $\\tfrac{720^\\circ}{6} = 120^\\circ$, so where one pentagon and two hexagons meet the angles total $348^\\circ$, short of a flat $360^\\circ$. That missing $12^\\circ$ at every corner is what curves the panels into a ball.",
        tags: ["sport"],
        image: {
          src: footballPanelsImage,
          caption: "A classic football: one pentagon and two hexagons meet at each corner, their angles totalling 348°, and the missing 12° curves the panels into a ball.",
          alt: "A black and white football with one dark pentagon and the two hexagons meeting it at one marked corner outlined.",
        },
      },
      {
        title: "Checking a survey of a plot",
        text: "A surveyor who measures every corner of a five-sided plot expects the angles to total $180^\\circ \\cdot 3 = 540^\\circ$. If they add to $540^\\circ\\,5'$, the extra five minutes of angle are measurement error, and the correction is shared out among the corners before the plan is drawn.",
        tags: ["navigation", "trade-tricks"],
        image: {
          src: pentagonPlotSurveyImage,
          caption: "Surveying a five-sided plot: the five corner angles should total 540°, so any excess is measurement error to share out among them.",
          alt: "A five-sided green plot seen from above with pegs and an angle arc at each corner, labelled 540°, and a surveyor's instrument on a tripod at one corner.",
        },
      },
      {
        title: "Piecing a hexagon quilt",
        text: "In English paper piecing, quilters tack fabric over paper hexagons and whip-stitch them edge to edge, as in the Grandmother's Flower Garden pattern. A hexagon's angles total $180^\\circ \\cdot 4 = 720^\\circ$, so each is $120^\\circ$ and exactly three meet at every corner with nothing left over. Regular octagons, at $\\tfrac{180^\\circ \\cdot 6}{8} = 135^\\circ$, leave $360^\\circ - 270^\\circ = 90^\\circ$ where two meet, which is why octagon quilts are pieced with small squares in the gaps.",
        tags: ["fiber-arts"],
        image: {
          src: hexagonQuiltRosetteImage,
          caption: "A hexagon rosette in a patchwork quilt: each hexagon's corners are 120°, so three fit exactly round every point.",
          alt: "A Grandmother's Flower Garden rosette of hexagonal patches on cream cloth: a tan centre, a ring of pink and a ring of green. Three patches meeting at one point are outlined in dashed gold, with three small gold arcs round the shared corner and the label 120°.",
        },
      },
    ],

    draw(g) {
      const pts = polygon.corners();
      const n = pts.length;
      const A = pts[0];

      g.polygon(pts, { fill: "rgba(255, 255, 255, 0.05)" });
      for (let k = 1; k < n - 1; k++) {
        g.polygon([A, pts[k], pts[k + 1]], { fill: tint(pieceColor(k - 1), 0.2), stroke: null });
      }
      for (let k = 2; k < n - 1; k++) g.segment(A, pts[k], { color: C.gold, width: 2.5 });
      for (let k = 1; k < n - 1; k++) {
        const mark = { color: pieceColor(k - 1), r: 24, width: 2, fill: true, square: false, term: "angles" };
        g.angle(pts[k], A, pts[k + 1], { ...mark, r: 38 });
        g.angle(A, pts[k], pts[k + 1], mark);
        g.angle(A, pts[k + 1], pts[k], mark);
      }
    },

    readout() {
      const n = polygon.corners().length;
      return [
        { label: "Sides", tex: `n = ${n}` },
        { label: "Diagonals from A", tex: `n - 3 = ${n - 3}` },
        { label: "Triangles", tex: `n - 2 = ${n - 2}` },
      ];
    },

    key() {
      const pts = polygon.corners();
      const n = pts.length;
      const sum = interiorAngles(pts).reduce((a, b) => a + toDeg(b), 0);
      return { label: "Angle sum", tex: `180^\\circ(n - 2) = 180^\\circ \\cdot ${n - 2} = ${term("angles", `${fmt(sum)}^\\circ`)}`, tone: "good" };
    },
  };
});
