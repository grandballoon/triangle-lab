// A regular pyramid holds a third of the prism on the same base and height.
// The finished figure shows the pyramid inside the ghost of that prism, and
// beside it the case you can see whole: a cube cut into three congruent
// pyramids sharing one corner, eased a little apart.

import { C, tint, type Draw } from "../draw.ts";
import { fmt, TAU } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import { add3, faces, label3, Orbit, p3, point3, scale3, type P3 } from "../solid.ts";
import { centroid3, glass, polygonY, prismSides, pyramidSides } from "../kit/solids.ts";
import housePyramidLoftImage from "../../images/house-pyramid-loft.svg";

const THIRDS = [C.gold, C.cyan, C.violet];
const BASE = C.gold;

const CUBE_HALF = 1.05;
const CUBE_CENTRE = { x: 5.3, y: 0.6 };
const GAP = 0.3; // how far the cube's three pyramids are eased apart

export default lesson((s) => {
  const cam = s.orbit(new Orbit(0.5, 0.4, { x: -0.8, y: 0.5 }));
  // The dissected cube turns with the pyramid, on its own patch of the stage.
  const cubeCam = new Orbit(cam.yaw, cam.pitch, CUBE_CENTRE);
  const sides = s.slider({ label: "sides n =", at: { x: -7.6, y: -4.3 }, width: 3.4, min: 3, max: 8, value: 4, step: 1 });
  const radius = s.slider({ label: "base radius", at: { x: -3.2, y: -4.3 }, width: 3.4, min: 1.2, max: 2.4, value: 2, step: 0.1 });
  const height = s.slider({ label: "h =", at: { x: 1.2, y: -4.3 }, width: 3.4, min: 1.5, max: 4, value: 3, step: 0.1 });

  const model = () => {
    const n = sides.value;
    const r = radius.value;
    const h = height.value;
    return {
      n,
      r,
      h,
      base: polygonY(n, r, -h / 2, Math.PI / 2 - Math.PI / n),
      lid: polygonY(n, r, h / 2, Math.PI / 2 - Math.PI / n),
      apex: p3(0, h / 2, 0),
      O: p3(0, -h / 2, 0),
      area: (n / 2) * r * r * Math.sin(TAU / n),
    };
  };

  /** The cube as three pyramids sharing the corner V, eased apart. */
  const drawThirds = (g: Draw): void => {
    cubeCam.yaw = cam.yaw;
    cubeCam.pitch = cam.pitch;
    const k = CUBE_HALF;
    const V = p3(-k, k, k);
    // Each pyramid stands on one of the three faces that do not touch V.
    const parts: { base: P3[]; out: P3 }[] = [
      { base: [p3(k, -k, k), p3(k, -k, -k), p3(k, k, -k), p3(k, k, k)], out: p3(1, 0, 0) },
      { base: [p3(-k, -k, k), p3(k, -k, k), p3(k, -k, -k), p3(-k, -k, -k)], out: p3(0, -1, 0) },
      { base: [p3(-k, -k, -k), p3(k, -k, -k), p3(k, k, -k), p3(-k, k, -k)], out: p3(0, 0, -1) },
    ];
    parts
      .map((part, i) => {
        const shift = scale3(part.out, GAP);
        const base = part.base.map((p) => add3(p, shift));
        const tip = add3(V, shift);
        return { base, tip, color: THIRDS[i], depth: cubeCam.project(centroid3([...base, tip])).depth };
      })
      .sort((a, b) => a.depth - b.depth)
      .forEach(({ base, tip, color }) => {
        faces(g, cubeCam, [base, ...pyramidSides(base, tip)].map((pts) => ({ pts, ...glass(color, 0.22) })));
      });
    g.label({ x: CUBE_CENTRE.x, y: CUBE_CENTRE.y - 2.9 }, "one cube = three equal pyramids", { size: 13 });
  };

  return {
    idea: {
      title: "A third of the prism",
      text: "A pyramid fills exactly one third of the prism standing on the same base with the same height, so its volume is $V = \\tfrac13 Bh$, where $B$ is the area of the base. The cube beside it shows one case whole: joined to one corner, the three faces that do not touch that corner make three congruent pyramids, each with base $c^2$ and height $c$, so each is $\\tfrac13 c^3$. The same third holds for every pyramid, whatever its base.",
    },
    likes: [
      {
        title: "Filling a pointed mould with sand",
        text: "Fill a pyramid-shaped mould with sand and pour it into a box with the same base and height: it takes three loads to fill the box. The pyramid holds so little because it narrows to a point, so most of its layers are much smaller than the base $B$, while every layer of the box is the full base.",
      },
    ],
    uses: [
      {
        title: "Space under a pyramid roof",
        text: "The loft under a square pyramid roof on an $8$ m by $8$ m house, rising $3$ m to the peak, holds $\\tfrac13 \\cdot 64 \\cdot 3 = 64$ cubic metres of air. That is a third of a box-shaped loft of the same size, which matters when sizing insulation or ventilation.",
        tags: ["building", "home"],
        image: {
          src: housePyramidLoftImage,
          caption: "A house with a pyramid roof: the loft holds a third of the air of a box-shaped loft on the same base and height.",
          alt: "A house with a square pyramid roof, drawn inside a gold dashed box of the same base and height, marked ⅓.",
        },
      },
    ],

    draw(g) {
      const { base, lid, apex, O } = model();
      const ghost = { fill: tint(C.ink, 0.04), stroke: C.dim, width: 1.5, term: "prism", feature: "area" as const };
      faces(g, cam, [lid, ...prismSides(base, lid)].map((pts) => ({ pts, ...ghost })));
      faces(g, cam, [base].map((pts) => ({ pts, fill: tint(BASE, 0.25), stroke: BASE, width: 2, term: "base", feature: "area" as const })));
      faces(g, cam, pyramidSides(base, apex).map((pts) => ({ pts, ...glass(g.accent, 0.14), term: "solid", feature: "area" as const })));
      point3(g, cam, O, { color: C.ink, r: 3.5 });
      label3(g, cam, O, "O", { dx: -13, dy: -11 });
      label3(g, cam, apex, "P", { dy: 15 });
      drawThirds(g);
    },

    readout() {
      const { h, area } = model();
      return [
        { label: "Base area", tex: `B = ${term("base", fmt(area, 2))}` },
        { label: "Prism on the same base", tex: `Bh = ${term("prism", fmt(area * h, 2))} = 3V`, tone: "good" },
      ];
    },

    key() {
      const { h, area } = model();
      return {
        label: "Volume",
        tex: `V = \\tfrac13 Bh = \\tfrac13 (${fmt(area, 2)})(${fmt(h)}) = ${term("solid", fmt((area * h) / 3, 2))}`,
      };
    },
  };
});
