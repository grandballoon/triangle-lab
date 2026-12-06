// The volume of a regular tetrahedron of edge s. The finished figure shows the
// base, where the altitude lands (the centroid G, two thirds along the median
// AM), and the right triangle DGA that gives the height; a third of base times
// height is the volume.

import { C, tint } from "../draw.ts";
import { fmt } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import { dist3, faces, label3, lerp3, Orbit, p3, point3, polygon3, segment3 } from "../solid.ts";
import { centroid3, glass, mid3, pyramidSides, rightAngle3, tetraVolume, triangleArea3 } from "../kit/solids.ts";
import orangeStackPyramidImage from "../../images/orange-stack-pyramid.svg";
import tetraMilkCartonImage from "../../images/tetra-milk-carton.svg";

const BASE = C.gold;
const ALTITUDE = C.blue;
const MEDIAN = C.green;
const EDGE = C.pink;

export default lesson((s) => {
  const cam = s.orbit(new Orbit(0.35, 0.4, { x: 0, y: 0.4 }));
  const edge = s.slider({ label: "s =", at: { x: -7.6, y: -4.3 }, width: 3.4, min: 3, max: 5, value: 4.4, step: 0.2 });

  // Base ABC flat on the floor, D above its centre G.
  const model = () => {
    const e = edge.value;
    const reach = e / Math.sqrt(3); // from the base's centre to a corner
    const h = e * Math.sqrt(2 / 3);
    const y = -h / 2;
    const A = p3(-reach * Math.cos(Math.PI / 6), y, reach * Math.sin(Math.PI / 6));
    const B = p3(reach * Math.cos(Math.PI / 6), y, reach * Math.sin(Math.PI / 6));
    const Cc = p3(0, y, -reach);
    const D = p3(0, h / 2, 0);
    return { e, A, B, Cc, D, G: centroid3([A, B, Cc]), M: mid3(B, Cc) };
  };

  return {
    idea: {
      title: "Volume of a regular tetrahedron",
      text: "A regular tetrahedron of edge $s$ is a pyramid on the equilateral base $ABC$, of area $\\tfrac{\\sqrt3}{4}s^2$. Its altitude $DG$ lands on the centre $G$ of the base, two thirds of the way along the median $AM$, so $AG = \\tfrac{\\sqrt3}{3}s$. In the shaded right triangle $DGA$ the edge $DA = s$ is the hypotenuse, so the height is $DG = \\tfrac{\\sqrt6}{3}s$, and a third of base times height gives $V = \\tfrac{\\sqrt2}{12}s^3$.",
    },
    likes: [
      {
        title: "Stacking four oranges",
        text: "Set three oranges in a triangle and rest a fourth on top. Their centres make a regular tetrahedron. The top orange leans equally on all three, so it settles right above the middle of the triangle, the point $G$, not above any one orange.",
      },
      {
        title: "Setting up a tripod with equal legs",
        text: "Spread a tripod's three equal legs evenly and its head sits straight above the centre of the triangle its feet make. The lesson's reasoning is the same: equal legs give equal distances from the centre, $GA = GB = GC$. In a regular tetrahedron the legs are as long as the gaps between the feet, which a real tripod need not be.",
      },
    ],
    uses: [
      {
        title: "A one-litre tetrahedral carton",
        text: "Some of the earliest Tetra Pak milk cartons were tetrahedra. A regular tetrahedron that holds one litre, $1000$ cubic centimetres, needs $\\tfrac{\\sqrt2}{12}s^3 = 1000$, so an edge of about $20.4$ cm. Doubling the edge would hold eight litres.",
        tags: ["home"],
        image: {
          src: tetraMilkCartonImage,
          caption: "A tetrahedral milk carton: a regular tetrahedron with edges of about 20.4 cm holds one litre.",
          alt: "A cream and blue tetrahedral milk carton on a table, its edges traced in gold dashes, the bottom edge marked 20.4.",
        },
      },
      {
        title: "How tall is a stack of oranges?",
        text: "Greengrocers stack oranges in triangular layers, each one resting in the dip between three below. Every new layer raises the stack by the height of a regular tetrahedron whose edge is one orange's width. For oranges $8$ cm across that is $\\tfrac{\\sqrt6}{3} \\cdot 8 \\approx 6.5$ cm per layer, a little less than the oranges' width.",
        tags: ["home"],
        image: {
          src: orangeStackPyramidImage,
          caption: "A greengrocer's stack of oranges: each layer rests in the dips below and adds the height of a regular tetrahedron of orange centres.",
          alt: "A pyramid of oranges on a crate; gold dashes join the centre of the top orange to two below, with its height marked 6.5.",
        },
      },
    ],

    draw(g) {
      const { A, B, Cc, D, G, M } = model();
      const base = [A, B, Cc];
      faces(g, cam, [base, ...pyramidSides(base, D)].map((pts) => ({ pts, ...glass(g.accent), term: "solid", feature: "area" as const })));

      polygon3(g, cam, base, { fill: tint(BASE, 0.2), stroke: BASE, term: "base", feature: "area" });
      segment3(g, cam, G, B, { color: MEDIAN, width: 2, alpha: 0.5 });
      segment3(g, cam, G, Cc, { color: MEDIAN, width: 2, alpha: 0.5 });
      segment3(g, cam, A, M, { color: MEDIAN, width: 2, dash: [6, 5] });
      rightAngle3(g, cam, M, A, B, { color: MEDIAN }, 0.24);
      g.ticks(cam.project(B), cam.project(M), 1, { color: MEDIAN });
      g.ticks(cam.project(M), cam.project(Cc), 1, { color: MEDIAN });
      point3(g, cam, M, { color: MEDIAN, label: "M" });

      polygon3(g, cam, [D, G, A], { fill: tint(ALTITUDE, 0.22), stroke: null });
      segment3(g, cam, A, G, { color: MEDIAN, width: 4, term: "foot" });
      segment3(g, cam, D, G, { color: ALTITUDE, width: 4, term: "height" });
      rightAngle3(g, cam, G, D, A, { color: ALTITUDE }, 0.24);
      segment3(g, cam, D, A, { color: EDGE, width: 4 });
      label3(g, cam, lerp3(D, A, 0.5), "s", { color: EDGE, dx: -13, dy: 6 });
      point3(g, cam, G, { color: ALTITUDE });
      label3(g, cam, G, "G", { color: ALTITUDE, dx: 13, dy: -12 });

      label3(g, cam, A, "A", { dx: -14, dy: -10 });
      label3(g, cam, B, "B", { dx: 14, dy: -10 });
      label3(g, cam, Cc, "C", { dx: 12, dy: 12 });
      label3(g, cam, D, "D", { dy: 15 });
    },

    readout() {
      const { A, B, Cc, D, G } = model();
      return [
        { label: "Base area", tex: `\\tfrac{\\sqrt3}{4}s^2 = ${term("base", fmt(triangleArea3(A, B, Cc), 2))}` },
        { label: "Centre to corner", tex: `AG = \\tfrac23 AM = \\tfrac{\\sqrt3}{3}s = ${term("foot", fmt(dist3(A, G), 2))}` },
        { label: "Height", tex: `DG = \\tfrac{\\sqrt6}{3}s = ${term("height", fmt(dist3(D, G), 2))}` },
      ];
    },

    key() {
      const { A, B, Cc, D } = model();
      return { label: "Volume", tex: `V = \\tfrac{\\sqrt2}{12}s^3 = ${term("solid", fmt(tetraVolume(A, B, Cc, D), 2))}` };
    },
  };
});
