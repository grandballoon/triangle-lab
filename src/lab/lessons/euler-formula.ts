// Euler's formula for polyhedra. Each regular solid is built from its
// corners alone, and its faces, corners and edges are counted from the solid
// itself, one face picked out to show the counting by faces: V − E + F = 2.

import { C, tint } from "../draw.ts";
import { lesson } from "../scene.ts";
import { faces, Orbit, point3, polygon3, type P3 } from "../solid.ts";
import { glass, platonic, PLATONIC_NAMES, type PlatonicName, type RegularSolid } from "../kit/solids.ts";
import footballSeamsCountImage from "../../images/football-seams-count.svg";
import geodesicDomeIcosahedronImage from "../../images/geodesic-dome-icosahedron.svg";

const RADIUS = 2.9; // every solid is drawn inscribed in a sphere this big
const FACE_NAME: Record<number, string> = { 3: "triangles", 4: "squares", 5: "pentagons" };
const SOLIDS = Object.fromEntries(PLATONIC_NAMES.map((name) => [name, platonic(name, RADIUS)])) as Record<PlatonicName, RegularSolid>;
const FACE = C.pink;

export default lesson((s) => {
  const cam = s.orbit(new Orbit(0.45, 0.35, { x: 0, y: 0.5 }));
  const pick = s.choice("Solid", PLATONIC_NAMES, "icosahedron");

  return {
    idea: {
      title: "Euler's formula",
      text: "For every convex polyhedron the vertices $V$, edges $E$ and faces $F$ satisfy $V - E + F = 2$: the five regular solids, boxes, prisms and pyramids alike. The counts come from the faces: each of the $F$ faces has $p$ sides and every edge is a side of two faces, so $E = \\tfrac{pF}{2}$, and each corner is shared by $q$ faces, so $V = \\tfrac{pF}{q}$.",
    },
    likes: [
      {
        title: "Counting handshakes at a party",
        text: "To count the handshakes at a party, ask everyone how many hands they shook and add up the answers. Every handshake has been counted twice, once by each person, so halve the total. Counting edges works the same way: each face reports its $p$ sides, every edge is reported by two faces, so $E = \\tfrac{pF}{2}$.",
      },
    ],
    uses: [
      {
        title: "Counting the seams on a football",
        text: "A classic football is stitched from $12$ pentagons and $20$ hexagons. Every seam joins two panels, so there are $\\tfrac{12 \\cdot 5 + 20 \\cdot 6}{2} = 90$ seams, and three panels meet at each corner, giving $\\tfrac{180}{3} = 60$ corners. Euler's formula checks the count: $60 - 90 + 32 = 2$.",
        tags: ["sport"],
        image: {
          src: footballSeamsCountImage,
          caption: "A classic football of 12 pentagons and 20 hexagons: counting its seams and corners checks Euler's formula.",
          alt: "A black and white football; a gold dashed outline picks out one pentagon and the hexagon beside it, with a gold dot where three panels meet.",
        },
      },
      {
        title: "Geodesic domes",
        text: "Geodesic domes and many 3D-modelled spheres start from an icosahedron and split each triangle into smaller ones. Splitting each of the $20$ faces into $4$ gives $80$ faces, $120$ edges and $42$ corners. Before building, a designer can check such counts with $V - E + F = 2$: here $42 - 120 + 80 = 2$.",
        tags: ["building", "game-design"],
        image: {
          src: geodesicDomeIcosahedronImage,
          caption: "A geodesic dome: each triangle of an icosahedron is split into four smaller ones, and V − E + F = 2 checks the counts.",
          alt: "A dome of steel and glass triangles on grass; one large triangle split into four is dashed gold.",
        },
      },
    ],

    draw(g) {
      const solid = SOLIDS[pick.value];
      const at = (face: number[]): P3[] => face.map((i) => solid.vertices[i]);
      faces(g, cam, solid.faces.map((face) => ({ pts: at(face), ...glass(g.accent) })));
      polygon3(g, cam, at(solid.faces[0]), { fill: tint(FACE, 0.3), stroke: FACE, width: 4 });
      for (const v of solid.vertices) point3(g, cam, v, { r: 3.5 });
    },

    readout() {
      const solid = SOLIDS[pick.value];
      const { p, q } = solid;
      const F = solid.faces.length;
      const V = solid.vertices.length;
      const E = solid.edges.length;
      return [
        { label: "Faces", tex: `F = ${F} \\ \\text{${FACE_NAME[p]}}` },
        { label: "Edges, from the faces", tex: `E = \\tfrac{pF}{2} = \\tfrac{${p} \\cdot ${F}}{2} = ${E}` },
        { label: "Vertices, from the faces", tex: `V = \\tfrac{pF}{q} = \\tfrac{${p} \\cdot ${F}}{${q}} = ${V}` },
        { label: "Euler", tex: `V - E + F = ${V} - ${E} + ${F} = ${V - E + F}`, tone: V - E + F === 2 ? "good" : "warn" },
      ];
    },
  };
});
