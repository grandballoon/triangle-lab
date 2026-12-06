// One added parallel solves a ratio problem. E divides AB as 1 : m and D
// divides CB as 1 : n; the cevians AD and CE cross at F. Drawing DG parallel
// to AB makes triangle CDG a small copy of CBE, and then AEF and DGF similar
// (congruent for 1 : 3 and 1 : 2), which gives AF/FD and EF/FC whatever the
// shape of the triangle. The finished figure shows the parallel and both
// shaded pairs at once.

import { C, tint } from "../draw.ts";
import { centroid, dist, fmt, inBox, lerp, lineLine, vec } from "../geo.ts";
import { labelAway, ratio } from "../kit/triangles-measure.ts";
import { lesson, term } from "../scene.ts";
import boardStripsImage from "../../images/board-strips.svg";
import monochordRatiosImage from "../../images/monochord-ratios.svg";
import triangleSignBalanceImage from "../../images/triangle-sign-balance.svg";

const GIVEN = C.gold; // AE, and DG once it is shown to match
const COPY = C.pink; // triangle CDG, the small copy of CBE
const TWIN = C.blue; // triangle DGF, the partner of AEF
const PARALLEL = C.violet;
const EQUAL = 1e-9;

export default lesson((s) => {
  // A above, B lower left, C lower right, in boxes that cannot line up.
  const A = s.point(-0.5, 3.8, { label: "A", constrain: inBox(-5, 5, 1.4, 4.2) });
  const B = s.point(-5.5, -2.6, { label: "B", constrain: inBox(-7, -1.5, -3, -0.8) });
  const P = s.point(5.5, -2.2, { label: "C", constrain: inBox(1.5, 7, -3, -0.8) });
  const ratioSlider = (label: string, x: number, value: number) =>
    s.slider({ label, at: vec(x, -4.3), width: 3.2, min: 1, max: 5, value, step: 1 });
  const mSlider = ratioSlider("AE : EB = 1 :", -7.4, 3);
  const nSlider = ratioSlider("CD : DB = 1 :", 1.6, 2);

  const figure = () => {
    const m = mSlider.value;
    const n = nSlider.value;
    const E = lerp(A, B, 1 / (m + 1));
    const D = lerp(P, B, 1 / (n + 1));
    const F = lineLine(A, D, P, E) ?? centroid([A, B, P]);
    // DG ∥ AB cuts CE in the same ratio as D cuts CB.
    const G = lerp(P, E, 1 / (n + 1));
    return { m, n, E, D, F, G };
  };

  return {
    idea: {
      title: "The parallel line trick",
      text: "$E$ cuts $AB$ with $AE : EB = 1 : m$ and $D$ cuts $CB$ with $CD : DB = 1 : n$, and the cevians $AD$ and $CE$ cross at $F$. One added line, $DG$ parallel to $AB$, makes similar triangles where none were in sight: the pink triangle $CDG$ is a copy of $CBE$ scaled by $\\frac{1}{n+1}$, so $DG = \\frac{m}{n+1}AE$, and the parallels make the shaded triangles $AEF$ and $DGF$ similar. Reading off their sides gives $\\dfrac{AF}{FD} = \\dfrac{n+1}{m}$ and $\\dfrac{EF}{FC} = \\dfrac{n}{m+1}$, whatever the shape of the triangle; for $1 : 3$ and $1 : 2$ the pair is congruent and $EF = FG = GC$.",
    },

    likes: [
      {
        title: "Placing a stepping stone",
        text: "Some streams are too wide to cross in one leap, so you drop a stone in the middle and cross in two easy steps. The parallel $DG$ is that stone: no similar triangles are in sight, but one extra line makes a small copy and a matched pair, and each step is easy.",
      },
      {
        title: "A shadow keeps its proportions",
        text: "Mark a pole a quarter of the way up and stand it in the sun. Its shadow, however long or tilted, is also marked a quarter of the way along, because sunlight arrives in parallel rays. Dragging the corners squashes the triangle in the same way, which is why $F$ keeps cutting $AD$ and $CE$ in the same ratios.",
      },
    ],

    uses: [
      {
        title: "Splitting a board into equal strips",
        text: "To cut a board of awkward width into four equal strips, carpenters lay a ruler across it at a slant, so that 0 sits on one edge and 12 on the other. Marks at 3, 6 and 9 then divide the width exactly into quarters, because lines through them parallel to the edges cut every crossing line in the same ratio.",
        tags: ["carpentry", "trade-tricks"],
        image: {
          src: boardStripsImage,
          caption: "Marking a board into four equal strips: lay a ruler across it at a slant from 0 to 12, and lines through 3, 6 and 9 parallel to the edges split the width exactly.",
          alt: "A wooden board seen from above with a cream ruler laid across it at a slant, 0 at the top edge and 12 at the bottom; gold dots at the ruler's 3, 6 and 9 marks, with dashed gold lines through them running the length of the board.",
        },
      },
      {
        title: "Balancing a triangular sign",
        text: "A flat triangular sign balances at the point where the lines from each corner to the middle of the opposite side cross. With $D$ and $E$ at the midpoints, $m = n = 1$, and the formula gives $\\frac{AF}{FD} = 2$: the balance point lies two thirds of the way from each corner. That is where to hang it so it does not tip.",
        tags: ["home"],
        image: {
          src: triangleSignBalanceImage,
          caption: "A triangular sign balanced on one point: where its medians cross, two thirds of the way along each from its corner.",
        },
      },
      {
        title: "Marking the notes on a monochord",
        text: "A monochord is a single string stretched over a box, with a movable bridge to shorten the part that sounds. At the same tension, half the length sounds an octave higher, two thirds a fifth higher and three quarters a fourth higher. To mark those points on a string of awkward length, lay a ruler at a slant from one end of the string, join its $12$ to the other end, and draw lines parallel to that join through $6$, $8$ and $9$. They meet the string at exactly $\\tfrac12$, $\\tfrac23$ and $\\tfrac34$ of its length.",
        tags: ["music"],
        image: {
          src: monochordRatiosImage,
          caption: "Marking the notes on a monochord: lines through 6, 8 and 9 on a slanted ruler, parallel to the line from 12, cut the string at a half, two thirds and three quarters.",
          alt: "A monochord, a long box with one string and a small movable bridge, with a ruler laid at a slant from the string's left end and dashed gold parallel lines rising from its 6, 8, 9 and 12 marks to points on the string labelled 1/2, 2/3 and 3/4.",
        },
      },
    ],

    draw(g) {
      const { m, n, E, D, F, G } = figure();
      const centre = centroid([A, B, P]);
      const twins = Math.abs(dist(A, E) - dist(D, G)) < EQUAL;

      g.polygon([P, B, E], { fill: tint(COPY, 0.07), stroke: null });
      g.polygon([P, D, G], { fill: tint(COPY, 0.2), stroke: null });
      g.polygon([A, E, F], { fill: tint(GIVEN, 0.28), stroke: null });
      g.polygon([D, G, F], { fill: tint(TWIN, 0.3), stroke: null });

      g.polygon([A, B, P], { color: C.ink });
      g.segment(A, D, { color: C.dim, width: 2.5 });
      g.segment(P, E, { color: C.dim, width: 2.5 });
      g.segment(A, E, { color: GIVEN, width: 5 });
      labelAway(g, lerp(A, E, 0.5), "1", centre, { color: GIVEN, bold: false, px: 16 });
      labelAway(g, lerp(E, B, 0.5), fmt(m), centre, { bold: false, px: 16 });
      labelAway(g, lerp(P, D, 0.5), "1", centre, { bold: false, px: 16 });
      labelAway(g, lerp(D, B, 0.5), fmt(n), centre, { bold: false, px: 16 });

      g.segment(D, G, { color: twins ? GIVEN : PARALLEL, width: 4 });
      g.chevrons(D, G, 1, { color: PARALLEL });
      g.chevrons(B, E, 1, { color: PARALLEL });
      g.point(G, { color: PARALLEL });
      labelAway(g, G, "G", D, { color: PARALLEL });
      g.angle(E, A, F, { color: C.cyan, r: 26, width: 2 });
      g.angle(G, D, F, { color: C.cyan, r: 26, width: 2 });
      g.angle(A, E, F, { color: C.orange, r: 16, arcs: 2, width: 2 });
      g.angle(D, G, F, { color: C.orange, r: 16, arcs: 2, width: 2 });
      if (twins) {
        g.ticks(A, E, 1);
        g.ticks(D, G, 1);
      }
      // Equal pieces of CE share a tick count.
      const pieces = [[E, F], [F, G], [G, P]] as const;
      const lengths = pieces.map(([p, q]) => dist(p, q));
      pieces.forEach(([p, q], i) => {
        const count = lengths.findIndex((l) => Math.abs(l - lengths[i]) < EQUAL) + 2;
        g.ticks(p, q, count, { color: C.green });
      });

      g.point(E, { color: GIVEN });
      g.point(D);
      g.point(F, { color: g.accent, r: 5.5, term: "f" });
      labelAway(g, E, "E", centre, { color: GIVEN });
      labelAway(g, D, "D", centre);
      labelAway(g, F, "F", lerp(E, D, 0.5), { color: g.accent, px: 20 });
    },

    readout() {
      const { m, n, E, D, F, G } = figure();
      const ef = ratio(dist(E, F), dist(F, P));
      return [
        { label: "Given", tex: `AE : EB = 1 : ${fmt(m)},\\quad CD : DB = 1 : ${fmt(n)}` },
        {
          label: "$\\triangle CDG \\sim \\triangle CBE$",
          tex: `\\frac{DG}{EB} = ${fmt(ratio(dist(D, G), dist(E, B)), 3)},\\quad \\frac{CD}{CB} = ${fmt(ratio(dist(P, D), dist(P, B)), 3)}`,
          tone: "good",
        },
        {
          label: "$\\triangle AEF \\sim \\triangle DGF$",
          tex: `\\frac{AE}{DG} = ${fmt(ratio(dist(A, E), dist(D, G)), 3)},\\quad \\frac{EF}{FG} = ${fmt(ratio(dist(E, F), dist(F, G)), 3)}`,
          tone: "good",
        },
        {
          label: "Along $CE$",
          tex: `\\frac{EF}{FC} = \\frac{n}{m+1} = \\frac{${fmt(n)}}{${fmt(m + 1)}} = ${fmt(ef, 3)}`,
          tone: "good",
        },
      ];
    },

    key() {
      const { m, n, D, F } = figure();
      const af = ratio(dist(A, F), dist(F, D));
      return {
        label: "Along $AD$",
        tex: `\\frac{AF}{FD} = \\frac{n+1}{m} = \\frac{${fmt(n + 1)}}{${fmt(m)}} = ${term("f", fmt(af, 3))}`,
        tone: "good",
      };
    },
  };
});
