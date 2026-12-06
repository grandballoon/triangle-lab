import type { Lesson } from "./types.ts";

export const proportions: Lesson[] = [
  {
    slug: "direct-variation",
    part: "Proportions · One",
    name: "Direct Variation",
    desc: "Twice as much costs twice as much: a constant ratio, and a line through the origin.",
    accent: "#fab005",
    icon: `<path d="M4 28 H29 M4 28 V3" stroke="currentColor" stroke-width="1.5" />
      <path d="M4 28 L27 6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      <circle cx="12" cy="20" r="2.5" fill="currentColor" />
      <circle cx="20" cy="13" r="2.5" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "inverse-variation",
    part: "Proportions · Two",
    name: "Inverse Variation",
    desc: "Rectangles of one area: as one side doubles the other halves, along a hyperbola.",
    accent: "#4dabf7",
    icon: `<path d="M4 28 H29 M4 28 V3" stroke="currentColor" stroke-width="1.5" />
      <path d="M7 4 Q9 22 28 25" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      <path d="M4 28 V16 H13 V28" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "equal-ratios",
    part: "Proportions · Three",
    name: "Working with Proportions",
    desc: "Plot two equal ratios on one line and see the rectangles that make ad = bc.",
    accent: "#69db7c",
    icon: `<path d="M4 28 L28 6" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3" />
      <path d="M13 28 V20 H28 V28" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.5" />
      <path d="M4 20 H13 V6 H4" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "dividing-in-a-ratio",
    part: "Proportions · Four",
    name: "Dividing in a Ratio",
    desc: "Cut an amount into equal parts and share them out a parts to b.",
    accent: "#66d9e8",
    icon: `<rect x="3" y="12" width="26" height="8" fill="none" stroke="currentColor" stroke-width="2" />
      <rect x="3" y="12" width="10.4" height="8" fill="currentColor" fill-opacity="0.4" />
      <line x1="8.2" y1="12" x2="8.2" y2="20" stroke="currentColor" stroke-width="1.5" />
      <line x1="13.4" y1="12" x2="13.4" y2="20" stroke="currentColor" stroke-width="2" />
      <line x1="18.6" y1="12" x2="18.6" y2="20" stroke="currentColor" stroke-width="1.5" />
      <line x1="23.8" y1="12" x2="23.8" y2="20" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "conversion-factors",
    part: "Proportions · Five",
    name: "Conversion Factors",
    desc: "Change units by multiplying by one: inches to centimetres to metres on scales lined up.",
    accent: "#ff8787",
    icon: `<path d="M3 11 H29 M3 22 H29" stroke="currentColor" stroke-width="2" />
      <path d="M6 8 V14 M16 8 V14 M26 8 V14" stroke="currentColor" stroke-width="1.5" />
      <path d="M6 19 V25 M10 19 V25 M14 19 V25 M18 19 V25 M22 19 V25 M26 19 V25" stroke="currentColor" stroke-width="1.2" />`,
    lab: true,
  },
  {
    slug: "square-units",
    part: "Proportions · Six",
    name: "Square Units",
    desc: "Rule a square inch in centimetres and count: areas need the conversion factor twice.",
    accent: "#e599f7",
    icon: `<rect x="5" y="5" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" />
      <line x1="13.7" y1="5" x2="13.7" y2="27" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 2" />
      <line x1="22.4" y1="5" x2="22.4" y2="27" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 2" />
      <line x1="5" y1="18.3" x2="27" y2="18.3" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 2" />
      <line x1="5" y1="9.6" x2="27" y2="9.6" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 2" />
      <rect x="5" y="18.3" width="8.7" height="8.7" fill="currentColor" fill-opacity="0.4" />`,
    lab: true,
  },
  {
    slug: "percent",
    part: "Proportions · Seven",
    name: "Percent",
    desc: "Fill p squares of a hundred and stretch them along a bar: p% of a number is p hundredths of it.",
    accent: "#da77f2",
    icon: `<circle cx="9" cy="9" r="4" fill="none" stroke="currentColor" stroke-width="2.5" />
      <circle cx="23" cy="23" r="4" fill="none" stroke="currentColor" stroke-width="2.5" />
      <path d="M25 5 L7 27" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />`,
    lab: true,
  },
  {
    slug: "percent-change",
    part: "Proportions · Eight",
    name: "Percent Changes Multiply",
    desc: "Raise a price by one percent and cut it by another, and see why the changes don't simply add.",
    accent: "#ff8787",
    icon: `<rect x="4" y="5" width="18" height="5" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.5" />
      <rect x="4" y="13.5" width="22" height="5" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.5" />
      <rect x="4" y="22" width="17" height="5" fill="currentColor" fill-opacity="0.6" stroke="currentColor" stroke-width="1.5" />
      <line x1="22" y1="3" x2="22" y2="29" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 2" />`,
    lab: true,
  },
];
