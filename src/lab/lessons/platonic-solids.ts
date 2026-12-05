// The five regular polyhedra, and why there are no more. Beside the solid
// picked, the faces round one of its corners are laid flat, fanned round a
// point: they must leave a gap there for the corner to fold up, so fewer
// than 360° of face angles meet at a corner.

import { C, tint } from "../draw.ts";
import { polar, toRad, type Vec } from "../geo.ts";
import { lesson, type Idea } from "../scene.ts";
import { faces, Orbit, point3, polygon3, type P3 } from "../solid.ts";
import { glass, platonic, PLATONIC_NAMES, type PlatonicName, type RegularSolid } from "../kit/solids.ts";
import fivePlatonicDiceImage from "../../images/five-platonic-dice.svg";
import icosahedralVirusShellImage from "../../images/icosahedral-virus-shell.svg";

const RADIUS = 2.7; // every solid is drawn inscribed in a sphere this big
const FACE_NAME: Record<number, string> = { 3: "triangles", 4: "squares", 5: "pentagons" };
const SOLIDS = Object.fromEntries(PLATONIC_NAMES.map((name) => [name, platonic(name, RADIUS)])) as Record<PlatonicName, RegularSolid>;

const SOLID_CENTRE = { x: -1.6, y: 0.5 };
const FAN_CENTRE = { x: 5.2, y: 0.9 };
const FAN_EDGE = 1.05;
const CORNER = C.gold;
const GAP = C.pink;

/** The interior angle of a regular p-gon, in degrees. */
const corner = (p: number): number => 180 - 360 / p;

export default lesson((s) => {
  const cam = s.orbit(new Orbit(0.45, 0.35, SOLID_CENTRE));
  const pick = s.choice("Solid", PLATONIC_NAMES, "dodecahedron");

  const idea = (): Idea => {
    const { p, q } = SOLIDS[pick.value];
    const total = q * corner(p);
    return {
      title: "Only five regular solids",
      text: `Every face of a regular solid is the same regular polygon, and the same number of faces meet at every corner. Laid flat round a point, the faces at one corner must leave a gap, or the corner could not fold up, so their angles add to less than $360^\\circ$. At each corner of the ${pick.value} ${q} ${FACE_NAME[p]} meet, $${q} \\cdot ${corner(p)}^\\circ = ${total}^\\circ$, leaving a $${360 - total}^\\circ$ gap. Only 3, 4 or 5 triangles, 3 squares or 3 pentagons fit, so there are exactly five regular solids.`,
    };
  };

  return {
    idea,
    likes: [
      {
        title: "Laying tiles round one spot",
        text: "Lay flat shapes round a point on the floor: six triangles, four squares or three hexagons close up exactly, filling $360^\\circ$ and staying flat. To make a corner that pops up, you must leave a gap and pinch it shut, like folding a paper cone. That is why fewer faces must meet at a corner, and only five ways manage it.",
      },
    ],
    uses: [
      {
        title: "Fair dice",
        text: "Tabletop games use dice shaped like all five solids: four, six, eight, twelve and twenty sides. Because every face and every corner of a Platonic solid is exactly alike, no face is favoured, so each number is equally likely to land on top.",
        tags: ["sport"],
        image: {
          src: fivePlatonicDiceImage,
          caption: "Dice shaped like all five Platonic solids: every face is alike, so each number is equally likely to land on top.",
          alt: "Four-, six-, eight-, twelve- and twenty-sided dice in a row on a table, one face of each outlined in gold dashes.",
        },
      },
      {
        title: "Virus shells shaped like icosahedra",
        text: "Many viruses, including those behind most common colds and herpes, wrap their genes in a shell shaped like an icosahedron. The shell is made of many copies of the same few proteins, and the icosahedron's $20$ identical faces let identical pieces close up into a round shell: the simplest such shells have $3$ copies of one protein on each face, $60$ in all. A virus has room in its genes for only a few proteins, so building its shell from one repeated part is a great saving.",
        tags: ["nature"],
        image: {
          src: icosahedralVirusShellImage,
          caption: "A virus shell: its 20 identical triangular faces let many copies of one protein close into a round case.",
          alt: "A purple icosahedron with gold dashed edges and three pink protein blobs on each visible face, with short grey spikes ending in pink knobs sticking out from its outer corners.",
        },
      },
    ],

    draw(g) {
      const solid = SOLIDS[pick.value];
      const at = (face: number[]): P3[] => face.map((i) => solid.vertices[i]);
      faces(g, cam, solid.faces.map((face) => ({ pts: at(face), ...glass(g.accent) })));
      for (const face of solid.faces.filter((face) => face.includes(0))) {
        polygon3(g, cam, at(face), { fill: tint(CORNER, 0.28), stroke: CORNER });
      }
      for (const v of solid.vertices) point3(g, cam, v, { r: 3 });
      point3(g, cam, solid.vertices[0], { color: CORNER, r: 6 });

      // The same q faces, flat: regular p-gons fanned round one point.
      const angle = toRad(corner(solid.p));
      const gap = 2 * Math.PI - solid.q * angle;
      const start = -Math.PI / 2 + gap / 2;
      for (let i = 0; i < solid.q; i++) {
        const pts: Vec[] = [FAN_CENTRE];
        let heading = start + i * angle;
        for (let k = 1; k < solid.p; k++) {
          pts.push(polar(pts[k - 1], FAN_EDGE, heading));
          heading += Math.PI - angle;
        }
        g.polygon(pts, { fill: tint(CORNER, 0.22), stroke: CORNER, width: 2 });
      }
      g.angleMark(FAN_CENTRE, start - gap, start, { color: GAP, r: 30, fill: true, square: false });
      g.point(FAN_CENTRE, { color: CORNER, r: 6 });
      g.label({ x: FAN_CENTRE.x, y: FAN_CENTRE.y - 1.35 }, `gap ${Math.round((gap * 180) / Math.PI)}°`, { color: GAP, size: 14 });
    },

    readout() {
      const { p, q } = SOLIDS[pick.value];
      const total = q * corner(p);
      return [
        { label: "Faces at a corner", tex: `${q}\\ \\text{${FACE_NAME[p]}}` },
        { label: "Angles at a corner", tex: `${q} \\cdot ${corner(p)}^\\circ = ${total}^\\circ < 360^\\circ`, tone: "good" },
        { label: "Gap", tex: `360^\\circ - ${total}^\\circ = ${360 - total}^\\circ` },
      ];
    },
  };
});
