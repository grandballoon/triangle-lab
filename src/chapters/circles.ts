import type { Lesson } from "./types.ts";

export const circles: Lesson[] = [
  {
    slug: "circle-parts",
    part: "Circles · One",
    name: "Parts of a Circle",
    desc: "Slide points round a circle and light up its radius, chords, tangent, arcs and sectors.",
    accent: "#22d3ee",
    icon: `<circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" stroke-width="2.5" />
      <line x1="16" y1="16" x2="25.5" y2="10.5" stroke="currentColor" stroke-width="2"
        stroke-linecap="round" />
      <line x1="7" y1="22.3" x2="24" y2="23.5" stroke="currentColor" stroke-width="2"
        stroke-linecap="round" />
      <circle cx="16" cy="16" r="1.8" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "circle-pi",
    part: "Circles · Two",
    name: "Rolling Out Pi",
    desc: "Roll a wheel through one turn and count how many diameters fit along its trail.",
    accent: "#38d9a9",
    icon: `<circle cx="10" cy="13" r="7" fill="none" stroke="currentColor" stroke-width="2.5" />
      <line x1="10" y1="6" x2="10" y2="20" stroke="currentColor" stroke-width="2" />
      <line x1="3" y1="25" x2="29" y2="25" stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" />`,
    lab: true,
  },
  {
    slug: "circle-area",
    part: "Circles · Three",
    name: "Area of a Circle",
    desc: "Slice a disc into more and more wedges and see them dealt into a rectangle of base πr and height r.",
    accent: "#ffd43b",
    icon: `<circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" stroke-width="2.5" />
      <line x1="5" y1="16" x2="27" y2="16" stroke="currentColor" stroke-width="2" />
      <line x1="10.5" y1="6.5" x2="21.5" y2="25.5" stroke="currentColor" stroke-width="2" />
      <line x1="21.5" y1="6.5" x2="10.5" y2="25.5" stroke="currentColor" stroke-width="2" />`,
    lab: true,
  },
  {
    slug: "circle-fence",
    part: "Circles · Four",
    name: "The Best Use of a Fence",
    desc: "Lengthen one fence bent into a circle and into a square, and see the circle always hold more.",
    accent: "#38d9a9",
    icon: `<circle cx="10" cy="16" r="7" fill="none" stroke="currentColor" stroke-width="2.5" />
      <rect x="19" y="10.5" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.5"
        stroke-linejoin="round" />`,
    lab: true,
  },
  {
    slug: "tangent-circles",
    part: "Circles · Five",
    name: "Tangent Circles",
    desc: "Push two circles together until they touch, from outside or from inside.",
    accent: "#fb923c",
    icon: `<circle cx="11" cy="18" r="8" fill="none" stroke="currentColor" stroke-width="2.5" />
      <circle cx="24" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2.5" />
      <line x1="11" y1="18" x2="24" y2="12" stroke="currentColor" stroke-width="1.5"
        stroke-dasharray="2.5 2.5" />`,
    lab: true,
  },
  {
    slug: "three-tangent-circles",
    part: "Circles · Six",
    name: "Three Circles in a Huddle",
    desc: "Drag three centres about and see the touching circles' radii forced by the triangle between them.",
    accent: "#c084fc",
    icon: `<circle cx="10" cy="21" r="6" fill="none" stroke="currentColor" stroke-width="2.5" />
      <circle cx="23.5" cy="22" r="5" fill="none" stroke="currentColor" stroke-width="2.5" />
      <circle cx="16" cy="9" r="4.5" fill="none" stroke="currentColor" stroke-width="2.5" />
      <polygon points="10,21 23.5,22 16,9" fill="none" stroke="currentColor" stroke-width="1.5"
        stroke-dasharray="2.5 2.5" />`,
    lab: true,
  },
];
