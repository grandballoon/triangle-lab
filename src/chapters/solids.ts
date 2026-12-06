import type { Lesson } from "./types.ts";

export const solids: Lesson[] = [
  {
    slug: "lines-and-planes",
    part: "Space · One",
    name: "Lines and Planes",
    desc: "Tilt and lift a line over a plane: it lies in it, pierces it once, or runs parallel.",
    accent: "#22d3ee",
    icon: `<polygon points="3,22 11,12 29,12 21,22" fill="none" stroke="currentColor"
      stroke-width="2" stroke-linejoin="round" />
      <line x1="20" y1="4" x2="14" y2="17" stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" />
      <line x1="12.5" y1="22" x2="11" y2="28" stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" stroke-dasharray="2 3" />`,
    lab: true,
  },
  {
    slug: "line-perpendicular-plane",
    part: "Space · Two",
    name: "Perpendicular to a Plane",
    desc: "Tilt a line through a plane and read its angles with three lines through its foot.",
    accent: "#4ade80",
    icon: `<polygon points="3,24 11,15 29,15 21,24" fill="none" stroke="currentColor"
      stroke-width="2" stroke-linejoin="round" />
      <line x1="16" y1="3" x2="16" y2="19.5" stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" />
      <polyline points="16,16 19,16 19,19.5" fill="none" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "point-plane-distance",
    part: "Space · Three",
    name: "The Distance to a Plane",
    desc: "Drop a point straight down to a plane, and set a slanted route beside it.",
    accent: "#fbbf24",
    icon: `<polygon points="3,26 11,18 29,18 21,26" fill="none" stroke="currentColor"
      stroke-width="2" stroke-linejoin="round" />
      <line x1="14" y1="4" x2="14" y2="22" stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" />
      <line x1="14" y1="4" x2="24" y2="22" stroke="currentColor" stroke-width="1.5"
        stroke-dasharray="3 3" />
      <circle cx="14" cy="4" r="2.2" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "skew-lines",
    part: "Space · Four",
    name: "Skew Lines",
    desc: "Turn and lift a line over another until they point different ways and never meet.",
    accent: "#f472b6",
    icon: `<polygon points="3,26 11,18 29,18 21,26" fill="none" stroke="currentColor"
      stroke-width="2" stroke-linejoin="round" />
      <line x1="6" y1="22" x2="26" y2="22" stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" />
      <line x1="9" y1="5" x2="23" y2="13" stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" />
      <line x1="16" y1="9" x2="16" y2="22" stroke="currentColor" stroke-width="1.5"
        stroke-dasharray="2 3" />`,
    lab: true,
  },
  {
    slug: "sphere",
    part: "Spheres · One",
    name: "Slicing a Sphere",
    desc: "Slide a plane through a sphere and find the radius of the circle it cuts.",
    accent: "#f472b6",
    icon: `<circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" stroke-width="2.5" />
      <ellipse cx="16" cy="11" rx="10.9" ry="3" fill="none" stroke="currentColor"
        stroke-width="2" />
      <circle cx="16" cy="16" r="1.6" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "cube",
    part: "Cubes and Boxes · One",
    name: "Inside a Cube",
    desc: "Grow a cube and cross it twice: corner to corner over a face, then through the middle.",
    accent: "#ffd43b",
    icon: `<polygon points="5,12 19,12 19,26 5,26" fill="none" stroke="currentColor"
      stroke-width="2" stroke-linejoin="round" />
      <polyline points="5,12 12,5 26,5 26,19 19,26" fill="none" stroke="currentColor"
        stroke-width="2" stroke-linejoin="round" />
      <line x1="19" y1="12" x2="26" y2="5" stroke="currentColor" stroke-width="2" />
      <line x1="5" y1="26" x2="26" y2="19" stroke="currentColor" stroke-width="1.5"
        stroke-dasharray="3 3" />
      <line x1="5" y1="26" x2="26" y2="5" stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" />`,
    lab: true,
  },
  {
    slug: "cube-triangle",
    part: "Cubes and Boxes · Two",
    name: "A Triangle in a Cube",
    desc: "Join the three corners next to one corner of a cube, and find all three sides equal.",
    accent: "#a3e635",
    icon: `<polygon points="5,12 19,12 19,26 5,26" fill="none" stroke="currentColor"
      stroke-width="2" stroke-linejoin="round" />
      <polyline points="5,12 12,5 26,5 26,19 19,26" fill="none" stroke="currentColor"
        stroke-width="2" stroke-linejoin="round" />
      <line x1="19" y1="12" x2="26" y2="5" stroke="currentColor" stroke-width="2" />
      <polygon points="5,12 19,26 26,5" fill="currentColor" fill-opacity="0.3"
        stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />`,
    lab: true,
  },
  {
    slug: "cube-area-volume",
    part: "Cubes and Boxes · Three",
    name: "Wrapping and Filling a Cube",
    desc: "Grow a cube of unit blocks and count the squares that wrap it and the cubes that fill it.",
    accent: "#38bdf8",
    icon: `<polygon points="5,12 19,12 19,26 5,26" fill="none" stroke="currentColor"
      stroke-width="2" stroke-linejoin="round" />
      <polyline points="5,12 12,5 26,5 26,19 19,26" fill="none" stroke="currentColor"
        stroke-width="2" stroke-linejoin="round" />
      <line x1="19" y1="12" x2="26" y2="5" stroke="currentColor" stroke-width="2" />
      <path d="M 9.7 12 V 26 M 14.3 12 V 26 M 5 16.7 H 19 M 5 21.3 H 19" fill="none"
        stroke="currentColor" stroke-width="1" />
      <polygon points="5,12 12,5 26,5 19,12" fill="currentColor" fill-opacity="0.3" />`,
    lab: true,
  },
  {
    slug: "box-diagonal",
    part: "Cubes and Boxes · Four",
    name: "The Diagonal of a Box",
    desc: "Stretch a box in three directions and cross it corner to corner with Pythagoras, twice.",
    accent: "#60a5fa",
    icon: `<polygon points="5,12 19,12 19,26 5,26" fill="none" stroke="currentColor"
      stroke-width="2" stroke-linejoin="round" />
      <polyline points="5,12 12,6 26,6 26,20 19,26" fill="none" stroke="currentColor"
        stroke-width="2" stroke-linejoin="round" />
      <line x1="19" y1="12" x2="26" y2="6" stroke="currentColor" stroke-width="2" />
      <line x1="5" y1="26" x2="26" y2="6" stroke="currentColor" stroke-width="1.5"
        stroke-dasharray="3 3" />`,
    lab: true,
  },
  {
    slug: "painted-cube",
    part: "Cubes and Boxes · Five",
    name: "The Painted Cube",
    desc: "Paint a cube, saw it into blocks, and pull them apart to count the painted faces.",
    accent: "#ff6b6b",
    icon: `<rect x="5" y="5" width="22" height="22" fill="none" stroke="currentColor"
      stroke-width="2.5" stroke-linejoin="round" />
      <path d="M 12.3 5 V 27 M 19.7 5 V 27 M 5 12.3 H 27 M 5 19.7 H 27" fill="none"
        stroke="currentColor" stroke-width="1.5" />
      <rect x="12.3" y="12.3" width="7.4" height="7.4" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "prism-cylinder",
    part: "Prisms and Cylinders · One",
    name: "Unrolling a Can",
    desc: "Roll and unroll the wall of a prism or cylinder: flat, it is one rectangle.",
    accent: "#38d9a9",
    icon: `<ellipse cx="16" cy="8" rx="9" ry="3.5" fill="none" stroke="currentColor"
      stroke-width="2.5" />
      <path d="M 7 8 V 24 A 9 3.5 0 0 0 25 24 V 8" fill="none" stroke="currentColor"
        stroke-width="2.5" />
      <path d="M 7 9 C 12 20 20 14 25 25" fill="none" stroke="currentColor"
        stroke-width="1.5" stroke-dasharray="3 3" />`,
    lab: true,
  },
  {
    slug: "prism-volume",
    part: "Prisms and Cylinders · Two",
    name: "Base Times Height",
    desc: "Pick a base, carry it straight up, and stack its copies into a prism's volume.",
    accent: "#facc15",
    icon: `<polygon points="6,24 14,28 26,24 18,20" fill="currentColor" fill-opacity="0.35"
      stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
      <polygon points="6,8 14,12 26,8 18,4" fill="none" stroke="currentColor" stroke-width="2"
        stroke-linejoin="round" />
      <path d="M 6 8 V 24 M 14 12 V 28 M 26 8 V 24" fill="none" stroke="currentColor"
        stroke-width="2" />
      <polyline points="6,16 14,20 26,16" fill="none" stroke="currentColor" stroke-width="1.5"
        stroke-dasharray="2 2" />`,
    lab: true,
  },
  {
    slug: "can-shortest-path",
    part: "Prisms and Cylinders · Three",
    name: "The Ant on the Can",
    desc: "Unroll a can and lay the ant's shortest route across it as one straight line.",
    accent: "#fb7185",
    icon: `<rect x="5" y="6" width="22" height="20" fill="none" stroke="currentColor"
      stroke-width="2.5" stroke-linejoin="round" />
      <line x1="5" y1="6" x2="27" y2="26" stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" />
      <circle cx="5" cy="6" r="2.2" fill="currentColor" />
      <circle cx="27" cy="26" r="2.2" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "pyramid",
    part: "Pyramids and Cones · One",
    name: "Pyramids",
    desc: "Shape a regular pyramid and stand it inside the prism it fills a third of.",
    accent: "#fb923c",
    icon: `<polygon points="16,4 4,22 15,28 28,21" fill="none" stroke="currentColor"
      stroke-width="2.5" stroke-linejoin="round" />
      <line x1="16" y1="4" x2="15" y2="28" stroke="currentColor" stroke-width="2" />
      <line x1="16" y1="4" x2="16" y2="21" stroke="currentColor" stroke-width="1.5"
        stroke-dasharray="3 3" />`,
    lab: true,
  },
  {
    slug: "pyramid-slant",
    part: "Pyramids and Cones · Two",
    name: "The Slant Height",
    desc: "Shape a pyramid and stand a right triangle inside it to measure up a side face.",
    accent: "#f472b6",
    icon: `<polygon points="16,4 4,22 15,28 28,21" fill="none" stroke="currentColor"
      stroke-width="2" stroke-linejoin="round" />
      <polygon points="16,4 4,22 15,28" fill="currentColor" fill-opacity="0.25" />
      <line x1="16" y1="4" x2="9.5" y2="25" stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" />
      <line x1="16" y1="4" x2="16" y2="21" stroke="currentColor" stroke-width="1.5"
        stroke-dasharray="3 3" />`,
    lab: true,
  },
  {
    slug: "cone",
    part: "Pyramids and Cones · Three",
    name: "Unrolling a Cone",
    desc: "Shape a cone and lay its cut surface flat beside it as a sector of radius l.",
    accent: "#c084fc",
    icon: `<path d="M 6 24 L 16 4 L 26 24" fill="none" stroke="currentColor" stroke-width="2.5"
      stroke-linejoin="round" />
      <ellipse cx="16" cy="24" rx="10" ry="3.5" fill="none" stroke="currentColor"
        stroke-width="2.5" />
      <line x1="16" y1="4" x2="16" y2="24" stroke="currentColor" stroke-width="1.5"
        stroke-dasharray="3 3" />`,
    lab: true,
  },
  {
    slug: "cone-volume",
    part: "Pyramids and Cones · Four",
    name: "Volume of a Cone",
    desc: "Shape a cone and stand it inside the cylinder it fills a third of.",
    accent: "#2dd4bf",
    icon: `<ellipse cx="16" cy="6" rx="10" ry="3" fill="none" stroke="currentColor"
      stroke-width="1.5" stroke-dasharray="3 3" />
      <path d="M 6 6 V 26 M 26 6 V 26" fill="none" stroke="currentColor" stroke-width="1.5"
        stroke-dasharray="3 3" />
      <path d="M 6 26 L 16 6 L 26 26" fill="currentColor" fill-opacity="0.25"
        stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" />
      <ellipse cx="16" cy="26" rx="10" ry="3" fill="none" stroke="currentColor"
        stroke-width="2.5" />`,
    lab: true,
  },
  {
    slug: "tetrahedron-volume",
    part: "Polyhedra · One",
    name: "Volume of a Tetrahedron",
    desc: "Grow a regular tetrahedron with its altitude dropped onto the centre of its base.",
    accent: "#a3e635",
    icon: `<polygon points="16,4 4,23 18,28 28,19" fill="none" stroke="currentColor"
      stroke-width="2.5" stroke-linejoin="round" />
      <line x1="16" y1="4" x2="18" y2="28" stroke="currentColor" stroke-width="2" />
      <line x1="4" y1="23" x2="28" y2="19" stroke="currentColor" stroke-width="1.5"
        stroke-dasharray="3 3" />`,
    lab: true,
  },
  {
    slug: "octahedron-volume",
    part: "Polyhedra · Two",
    name: "Volume of an Octahedron",
    desc: "Grow a regular octahedron split along its middle square into two pyramids.",
    accent: "#facc15",
    icon: `<polygon points="16,3 4,16 16,29 28,16" fill="none" stroke="currentColor"
      stroke-width="2.5" stroke-linejoin="round" />
      <polyline points="4,16 13,19 28,16" fill="none" stroke="currentColor"
        stroke-width="2" stroke-linejoin="round" />
      <line x1="16" y1="3" x2="13" y2="19" stroke="currentColor" stroke-width="2" />
      <line x1="13" y1="19" x2="16" y2="29" stroke="currentColor" stroke-width="2" />`,
    lab: true,
  },
  {
    slug: "platonic-solids",
    part: "Polyhedra · Three",
    name: "The Five Regular Solids",
    desc: "Turn each regular solid and lay the faces round one corner flat to see the gap.",
    accent: "#818cf8",
    icon: `<polygon points="16,3 27.3,9.5 27.3,22.5 16,29 4.7,22.5 4.7,9.5" fill="none"
      stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" />
      <polygon points="16,10 22,14.4 19.7,21.5 12.3,21.5 10,14.4" fill="none"
        stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
      <path d="M 16 10 V 3 M 22 14.4 L 27.3 9.5 M 19.7 21.5 L 22 26 M 12.3 21.5 L 10 26 M 10 14.4 L 4.7 9.5"
        fill="none" stroke="currentColor" stroke-width="2" />`,
    lab: true,
  },
  {
    slug: "euler-formula",
    part: "Polyhedra · Four",
    name: "Euler's Formula",
    desc: "Turn each regular solid and count its corners, edges and faces from one face.",
    accent: "#e879f9",
    icon: `<polygon points="16,3 28,24 4,24" fill="none" stroke="currentColor"
      stroke-width="2.5" stroke-linejoin="round" />
      <path d="M 16 3 L 16 17 M 4 24 L 16 17 L 28 24" fill="none" stroke="currentColor"
        stroke-width="2" />
      <circle cx="16" cy="3" r="2.2" fill="currentColor" />
      <circle cx="4" cy="24" r="2.2" fill="currentColor" />
      <circle cx="28" cy="24" r="2.2" fill="currentColor" />
      <circle cx="16" cy="17" r="2.2" fill="currentColor" />`,
    lab: true,
  },
];
