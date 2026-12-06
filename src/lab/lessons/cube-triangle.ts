// An equilateral triangle hiding among a cube's corners. B, D and E are the
// three corners next to A; each side of triangle BDE runs across one face as
// its diagonal, the hypotenuse of a right triangle whose legs are two edges
// at A. Three equal legs make three equal hypotenuses.

import { C, tint } from "../draw.ts";
import { fmt } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import { dist3, faces, label3, Orbit, p3, polygon3, segment3 } from "../solid.ts";
import { glass, rightAngle3 } from "../kit/solids.ts";
import blockCornerCutImage from "../../images/block-corner-cut.svg";

const TRIANGLE = C.gold;
const EDGE = C.blue;

export default lesson((s) => {
  const cam = s.orbit(new Orbit(0.62, 0.38, { x: 0, y: 0.6 }));
  const side = s.slider({ label: "s =", at: { x: -7.6, y: -4.3 }, width: 3.4, min: 2, max: 4.4, value: 3.6, step: 0.2 });

  // Floor ABCD, ceiling EFGH directly above.
  const corners = () => {
    const k = side.value / 2;
    return {
      A: p3(-k, -k, k),
      B: p3(k, -k, k),
      Cc: p3(k, -k, -k),
      D: p3(-k, -k, -k),
      E: p3(-k, k, k),
      F: p3(k, k, k),
      G: p3(k, k, -k),
      H: p3(-k, k, -k),
    };
  };

  return {
    idea: {
      title: "An equilateral triangle in a cube",
      text: "$B$, $D$ and $E$ are the three corners next to $A$, and joining them makes an equilateral triangle. Each side of $BDE$ crosses one face of the cube as its diagonal: the hypotenuse of a right triangle whose legs are two of the edges $AB$, $AD$ and $AE$, all of length $s$. Equal legs give equal hypotenuses, so $BD = DE = EB = s\\sqrt2$.",
    },
    likes: [
      {
        title: "Cutting a corner off a cube of cheese",
        text: "Slice a corner off a cube of cheese through the three corners next to it, $B$, $D$ and $E$. Each edge of the cut runs straight across a face, so all three are face diagonals of the same length, and the cut face is an equilateral triangle.",
      },
    ],
    uses: [
      {
        title: "Marking a corner cut on a block",
        text: "A woodworker who wants to saw a corner off a square block marks the cut by ruling a line across each of the three faces at that corner, from one neighbouring corner to the next. Each line is a face diagonal, so all three come out the same length without measuring, and the sawn face is an equilateral triangle: a flat foot on which the block can stand tipped up on its corner.",
        tags: ["carpentry", "trade-tricks"],
        image: {
          src: blockCornerCutImage,
          caption: "Ruling a diagonal across each of the three faces at a corner of a block marks a triangle whose sides are equal face diagonals, so the sawn face is equilateral.",
          alt: "A wooden cube with a gold dashed triangle drawn across its three visible faces between the corners next to the front corner, each side ticked as equal, and a pencil beside it.",
        },
      },
    ],

    draw(g) {
      const { A, B, Cc, D, E, F, G, H } = corners();
      faces(
        g,
        cam,
        [[A, B, Cc, D], [E, F, G, H], [A, B, F, E], [B, Cc, G, F], [Cc, D, H, G], [D, A, E, H]].map((pts) => ({
          pts,
          ...glass(g.accent),
        })),
      );

      // The three right angles at A, one on each face the triangle crosses.
      for (const [p, q] of [[B, D], [D, E], [E, B]]) rightAngle3(g, cam, A, p, q, { color: EDGE });
      for (const p of [B, D, E]) segment3(g, cam, A, p, { color: EDGE, width: 4, term: "edge" });

      polygon3(g, cam, [B, D, E], { fill: tint(TRIANGLE, 0.25), stroke: null });
      for (const [p, q] of [[B, D], [D, E], [E, B]]) {
        segment3(g, cam, p, q, { color: TRIANGLE, width: 4, term: "side" });
        g.ticks(cam.project(p), cam.project(q), 1, { color: TRIANGLE });
      }

      label3(g, cam, A, "A", { dx: -14, dy: -12 });
      label3(g, cam, B, "B", { dx: 14, dy: -12 });
      label3(g, cam, D, "D", { dx: -14, dy: -12 });
      label3(g, cam, E, "E", { dx: -14, dy: 12 });
    },

    readout() {
      return [{ label: "Edges at A", tex: `AB = AD = AE = s = ${term("edge", fmt(side.value))}` }];
    },

    key() {
      const { B, D } = corners();
      return { label: "Sides of BDE", tex: `BD = DE = EB = s\\sqrt2 = ${term("side", fmt(dist3(B, D), 2))}`, tone: "good" };
    },
  };
});
