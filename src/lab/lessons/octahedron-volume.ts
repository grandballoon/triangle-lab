// The volume of a regular octahedron of edge s. The finished figure splits it
// along its middle square into two square pyramids and shows the right
// triangle POA, where half the square's diagonal and an edge give the
// pyramid's height by Pythagoras; two pyramids give the volume.

import { C, tint } from "../draw.ts";
import { fmt } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import { dist3, faces, label3, lerp3, Orbit, p3, point3, polygon3, segment3 } from "../solid.ts";
import { glass, pyramidSides, rightAngle3, tetraVolume } from "../kit/solids.ts";
import octahedronD8DieImage from "../../images/octahedron-d8-die.svg";
import roughDiamondOctahedronImage from "../../images/rough-diamond-octahedron.svg";

const SQUARE = C.gold;
const HALF_DIAGONAL = C.green;
const ALTITUDE = C.blue;
const EDGE = C.pink;

export default lesson((s) => {
  const cam = s.orbit(new Orbit(0.3, 0.32, { x: 0, y: 0.5 }));
  const edge = s.slider({ label: "s =", at: { x: -7.6, y: -4.3 }, width: 3.4, min: 2.6, max: 4.4, value: 3.8, step: 0.2 });

  // The middle square ABCD lies flat, with P above and Q below its centre O.
  const model = () => {
    const e = edge.value;
    const k = e / Math.SQRT2;
    return {
      e,
      A: p3(-k, 0, 0),
      B: p3(0, 0, k),
      Cc: p3(k, 0, 0),
      D: p3(0, 0, -k),
      P: p3(0, k, 0),
      Q: p3(0, -k, 0),
      O: p3(0, 0, 0),
    };
  };

  return {
    idea: {
      title: "Volume of a regular octahedron",
      text: "A regular octahedron of edge $s$ is two square pyramids glued along the middle square $ABCD$ of side $s$. The centre $O$ is the midpoint of the diagonal $AC = s\\sqrt2$, so $OA = \\tfrac{\\sqrt2}{2}s$, and in the shaded right triangle $POA$ with hypotenuse $PA = s$ the height comes out the same: $PO = \\tfrac{\\sqrt2}{2}s$. Each pyramid is $\\tfrac13 \\cdot s^2 \\cdot \\tfrac{\\sqrt2}{2}s = \\tfrac{\\sqrt2}{6}s^3$, so the octahedron holds $V = \\tfrac{\\sqrt2}{3}s^3$.",
    },
    likes: [
      {
        title: "Two pyramid tents, floor to floor",
        text: "Picture two identical pyramid tents, one turned upside down under the other, with their square floors pressed together. That is the octahedron: the shared floor is the square $ABCD$ and each tent pole is a height $PO$. So the space inside is just twice one tent.",
      },
      {
        title: "Rolling an eight-sided die",
        text: "An eight-sided die looks the same whichever corner points up. So the distance from the centre to the top corner, $PO$, has to match the distance from the centre to a corner round the middle, $OA$. That is why the upright slice $APCQ$ turns out to be a square, just like $ABCD$.",
      },
    ],
    uses: [
      {
        title: "Eight-sided dice",
        text: "The eight-sided die in tabletop games is a regular octahedron. One with $2$ cm edges takes up $\\tfrac{\\sqrt2}{3} \\cdot 2^3 \\approx 3.8$ cubic centimetres, which is how much plastic or resin it needs if it is solid.",
        tags: ["sport"],
        image: {
          src: octahedronD8DieImage,
          caption: "An eight-sided die is a regular octahedron, so its edge length alone gives how much plastic it needs.",
          alt: "A purple eight-sided die on a table with numbers on its faces; its hidden back edges are dashed gold.",
        },
      },
      {
        title: "Weighing a diamond crystal",
        text: "Rough diamonds often grow as octahedra. An octahedral crystal with $5$ mm edges has volume $\\tfrac{\\sqrt2}{3} \\cdot 125 \\approx 59$ cubic millimetres, and diamond weighs about $3.5$ milligrams per cubic millimetre. That gives roughly $207$ mg, just over $1$ carat ($200$ mg), estimated from the edge alone.",
        tags: ["nature", "money"],
        image: {
          src: roughDiamondOctahedronImage,
          caption: "A rough diamond crystal grows as an octahedron, so its edge length gives its volume and so its weight, about 207 mg.",
          alt: "A blue octahedral crystal on a small scale reading 207; its hidden back edges are dashed gold.",
        },
      },
    ],

    draw(g) {
      const { A, B, Cc, D, P, Q, O } = model();
      const square = [A, B, Cc, D];
      faces(
        g,
        cam,
        [...pyramidSides(square, P), ...pyramidSides(square, Q)].map((pts) => ({ pts, ...glass(g.accent), term: "solid", feature: "area" as const })),
      );

      polygon3(g, cam, square, { fill: tint(SQUARE, 0.2), stroke: SQUARE, term: "square", feature: "area" });
      segment3(g, cam, A, Cc, { color: HALF_DIAGONAL, width: 2, dash: [6, 5] });
      polygon3(g, cam, [P, O, A], { fill: tint(ALTITUDE, 0.22), stroke: null });
      // PO = OA, so the upright slice APCQ is a square too.
      polygon3(g, cam, [A, P, Cc, Q], { stroke: tint(EDGE, 0.7), width: 2, dash: [3, 5] });
      segment3(g, cam, O, A, { color: HALF_DIAGONAL, width: 4, term: "half" });
      segment3(g, cam, P, O, { color: ALTITUDE, width: 4, term: "height" });
      segment3(g, cam, P, A, { color: EDGE, width: 4 });
      rightAngle3(g, cam, O, P, A, { color: ALTITUDE }, 0.24);
      label3(g, cam, lerp3(P, A, 0.5), "s", { color: EDGE, dx: -13, dy: 8 });
      point3(g, cam, O, { color: C.ink, r: 3.5 });
      label3(g, cam, O, "O", { dx: 12, dy: -12 });

      label3(g, cam, A, "A", { dx: -14 });
      label3(g, cam, B, "B", { dx: 4, dy: -15 });
      label3(g, cam, Cc, "C", { dx: 14 });
      label3(g, cam, D, "D", { dx: 12, dy: 12 });
      label3(g, cam, P, "P", { dy: 15 });
      label3(g, cam, Q, "Q", { dy: -15 });
    },

    readout() {
      const { A, B, P, O } = model();
      return [
        { label: "Middle square", tex: `s^2 = ${term("square", fmt(dist3(A, B) ** 2, 2))}` },
        { label: "Half diagonal", tex: `OA = \\tfrac{\\sqrt2}{2}s = ${term("half", fmt(dist3(O, A), 2))}` },
        { label: "Height of a pyramid", tex: `PO = \\tfrac{\\sqrt2}{2}s = ${term("height", fmt(dist3(P, O), 2))}` },
      ];
    },

    key() {
      const { A, B, Cc, D, P, Q } = model();
      // Measured as four tetrahedra round the axis PQ.
      const measured = [A, B, Cc, D].reduce((sum, v, i, ring) => sum + tetraVolume(P, Q, v, ring[(i + 1) % 4]), 0);
      return { label: "Volume", tex: `V = \\tfrac{\\sqrt2}{3}s^3 = ${term("solid", fmt(measured, 2))}` };
    },
  };
});
