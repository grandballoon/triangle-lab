// Surface and volume of a cube of whole edge s, ruled into unit squares and
// cubes. The surface is six faces of s² squares each; the volume is s layers
// of s² unit cubes, the top layer shaded.

import { C, tint } from "../draw.ts";
import { lesson, term } from "../scene.ts";
import { faces, lerp3, Orbit, p3, segment3, type P3 } from "../solid.ts";
import { boxFaces, facesViewer, glass } from "../kit/solids.ts";
import crushedIceCubesImage from "../../images/crushed-ice-cubes.svg";

const UNIT = 0.8; // one unit of edge on the stage
const LAYER = C.pink;

export default lesson((s) => {
  const cam = s.orbit(new Orbit(0.62, 0.38, { x: 0, y: 0.5 }));
  const side = s.slider({ label: "s =", at: { x: -7.6, y: -4.3 }, width: 3.4, min: 1, max: 5, value: 3, step: 1 });

  /** Unit lines across a face, one family per pair of opposite sides. */
  const rule = (face: P3[], n: number): [P3, P3][] => {
    const [a, b, c, d] = face;
    return Array.from({ length: n - 1 }, (_, i) => (i + 1) / n).flatMap((t): [P3, P3][] => [
      [lerp3(a, b, t), lerp3(d, c, t)],
      [lerp3(a, d, t), lerp3(b, c, t)],
    ]);
  };

  return {
    idea: {
      title: "Surface and volume of a cube",
      text: "A cube of edge $s$ is wrapped by six square faces of $s^2$ unit squares each, so its surface area is $6s^2$. It is filled by $s$ layers like the shaded top one, each of $s^2$ unit cubes, so its volume is $s^3$. Doubling the edge makes the surface four times as large but the volume eight times.",
    },
    likes: [
      {
        title: "Wrapping a box versus filling it",
        text: "To wrap a cube-shaped present you cover six square faces, so the paper grows like $s^2$. To fill it with sugar cubes you stack whole layers, so the count grows like $s^3$. Double the edge and you need four times the paper but eight times the sugar.",
      },
    ],
    uses: [
      {
        title: "Why crushed ice cools faster",
        text: "Cut an ice cube of edge $s$ into eight cubes of edge $\\tfrac{s}{2}$. The ice is the same, $s^3$, but the surface becomes $8 \\cdot 6\\left(\\tfrac{s}{2}\\right)^2 = 12s^2$, twice the $6s^2$ you started with. More surface touches the drink, so crushed ice cools it faster and melts sooner.",
        tags: ["home"],
        image: {
          src: crushedIceCubesImage,
          caption: "An ice cube cut into eight smaller cubes: the same ice, but twice the surface touching the drink, so crushed ice cools it faster.",
          alt: "A large ice cube with gold dashed cut lines halving each face, an arrow, and eight small ice cubes set slightly apart.",
        },
      },
    ],

    draw(g) {
      const n = side.value;
      const k = (n * UNIT) / 2;
      const cube = boxFaces(p3(0, 0, 0), k);
      faces(g, cam, cube.map((pts) => ({ pts, ...glass(g.accent), term: "surface", feature: "area" as const })));

      // The top layer: one unit thick, s² unit cubes.
      const layer = boxFaces(p3(0, k - UNIT / 2, 0), k, UNIT / 2, k).filter((pts) => facesViewer(cam, pts));
      faces(g, cam, layer.map((pts) => ({ pts, fill: tint(LAYER, 0.22), stroke: tint(LAYER, 0.9), width: 2 })));

      for (const face of cube.filter((pts) => facesViewer(cam, pts))) {
        for (const [a, b] of rule(face, n)) segment3(g, cam, a, b, { color: tint(C.ink, 0.35), width: 1.5 });
      }
    },

    readout() {
      const n = side.value;
      return [
        { label: "Surface area", tex: `S = 6s^2 = 6 \\cdot ${n}^2 = ${term("surface", String(6 * n * n))}` },
        { label: "Volume", tex: `V = s^3 = ${n}^3 = ${n ** 3}` },
      ];
    },
  };
});
