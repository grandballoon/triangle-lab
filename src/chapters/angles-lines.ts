import type { Lesson } from "./types.ts";

export const anglesLines: Lesson[] = [
  {
    slug: "angle-kinds",
    part: "Measuring · One",
    name: "Kinds of Angle",
    desc: "Swing a ray all the way round and see the angle named acute, right, obtuse, straight or reflex.",
    accent: "#ffd43b",
    icon: `<polyline points="27,20 14,20 6,9" fill="none" stroke="currentColor"
      stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
      <path d="M 21 20 A 7 7 0 1 1 9.9 14.3" fill="none" stroke="currentColor"
        stroke-width="2" />`,
    lab: true,
  },
  {
    slug: "angle-units",
    part: "Measuring · Two",
    name: "Degrees and Radians",
    desc: "Swing a ray round a dial numbered in degrees and radians and read the angle in both.",
    accent: "#a3e635",
    icon: `<circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" stroke-width="1.5" />
      <line x1="16" y1="16" x2="27" y2="16" stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" />
      <line x1="16" y1="16" x2="16" y2="5" stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" />
      <path d="M 22 16 A 6 6 0 0 0 16 10" fill="none" stroke="currentColor" stroke-width="2" />
      <line x1="5" y1="16" x2="8" y2="16" stroke="currentColor" stroke-width="2" />
      <line x1="16" y1="27" x2="16" y2="24" stroke="currentColor" stroke-width="2" />`,
    lab: true,
  },
  {
    slug: "hand-protractor",
    part: "Measuring · Three",
    name: "Your Hand, a Protractor",
    desc: "Open both hands at the camera like a book and read the angle between your index fingers.",
    accent: "#38d9a9",
    icon: `<polyline points="26,24 6,24 20,8" fill="none" stroke="currentColor"
      stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
      <path d="M 16 24 A 10 10 0 0 0 12.6 16.5" fill="none" stroke="currentColor"
        stroke-width="2" />`,
    lab: true,
  },
  {
    slug: "angle-complements",
    part: "Measuring · Four",
    name: "Complements and Supplements",
    desc: "Swing a ray from a corner and watch the angle beside it fill a right angle and a straight line.",
    accent: "#f472b6",
    icon: `<polyline points="5,6 5,26 27,26" fill="none" stroke="currentColor" stroke-width="2.5"
      stroke-linejoin="round" stroke-linecap="round" />
      <line x1="5" y1="26" x2="22" y2="11" stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" />
      <path d="M 12 26 A 7 7 0 0 0 10.2 21.3" fill="none" stroke="currentColor" stroke-width="2" />
      <path d="M 8.5 22.9 A 4.7 4.7 0 0 0 5 21.3" fill="none" stroke="currentColor" stroke-width="2"
        stroke-dasharray="2 2" />`,
    lab: true,
  },
  {
    slug: "angle-pairs",
    part: "Measuring · Five",
    name: "Vertical Angles",
    desc: "Turn two crossing lines and see why the angles facing each other must match.",
    accent: "#60a5fa",
    icon: `<line x1="5" y1="9" x2="27" y2="23" stroke="currentColor" stroke-width="2.5"
      stroke-linecap="round" />
      <line x1="5" y1="23" x2="27" y2="9" stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" />
      <path d="M 9.7 12 A 7.5 7.5 0 0 0 9.7 20" fill="none" stroke="currentColor"
        stroke-width="2" />
      <path d="M 22.3 12 A 7.5 7.5 0 0 1 22.3 20" fill="none" stroke="currentColor"
        stroke-width="2" />`,
    lab: true,
  },
  {
    slug: "parallel-transversal",
    part: "Parallels · One",
    name: "Parallels and a Transversal",
    desc: "Swing a line across two parallels and see its eight angles come in two sizes, until one line tilts.",
    accent: "#c084fc",
    icon: `<line x1="4" y1="10" x2="28" y2="10" stroke="currentColor" stroke-width="2.5"
      stroke-linecap="round" />
      <line x1="4" y1="22" x2="28" y2="22" stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" />
      <line x1="11" y1="28" x2="21" y2="4" stroke="currentColor" stroke-width="2"
        stroke-linecap="round" />`,
    lab: true,
  },
  {
    slug: "triangle-angle-sum",
    part: "Parallels · Two",
    name: "Angles of a Triangle",
    desc: "Squish a triangle between your hands: its angles, copied up along a parallel, always make a straight line.",
    accent: "#f472b6",
    icon: `<polygon points="5,25 27,25 19,9" fill="none" stroke="currentColor"
      stroke-width="2.5" stroke-linejoin="round" />
      <line x1="7" y1="9" x2="29" y2="9" stroke="currentColor" stroke-width="1.5"
        stroke-dasharray="3 3" />`,
    lab: true,
  },
  {
    slug: "exterior-angle",
    part: "Parallels · Three",
    name: "The Exterior Angle",
    desc: "Extend a side of a triangle and match the outside angle to the two far corners.",
    accent: "#38d9a9",
    icon: `<polygon points="4,24 20,24 13,9" fill="none" stroke="currentColor"
      stroke-width="2.5" stroke-linejoin="round" />
      <line x1="20" y1="24" x2="29" y2="24" stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" />
      <path d="M 26 24 A 6 6 0 0 0 17.5 18.6" fill="none" stroke="currentColor"
        stroke-width="2" />`,
    lab: true,
  },
  {
    slug: "arcs-sectors",
    part: "Arcs · One",
    name: "Arcs and Sectors",
    desc: "Drag an arc's endpoint and radius and see its length and its sector take the same share of the circle.",
    accent: "#fb923c",
    icon: `<circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" stroke-width="1.5"
      stroke-dasharray="3 3" />
      <path d="M 16 16 L 27 16 A 11 11 0 0 0 10.5 6.5 Z" fill="none" stroke="currentColor"
        stroke-width="2.5" stroke-linejoin="round" />`,
    lab: true,
  },
  {
    slug: "circular-segment",
    part: "Arcs · Two",
    name: "The Circular Segment",
    desc: "Swing a chord's end round a circle and cut its segment out of the sector.",
    accent: "#f472b6",
    icon: `<circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" stroke-width="1.5"
      stroke-dasharray="3 3" />
      <path d="M 27 16 A 11 11 0 0 0 10.5 6.5 Z" fill="currentColor" fill-opacity="0.35"
        stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" />
      <path d="M 27 16 L 16 16 L 10.5 6.5" fill="none" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
];
