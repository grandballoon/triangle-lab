import type { Lesson } from "./types.ts";

export const functions: Lesson[] = [
  {
    slug: "function-machine",
    part: "Functions · One",
    name: "Inputs and Outputs",
    desc: "Feed numbers through a function machine and see every input mapped to exactly one output.",
    accent: "#4dabf7",
    icon: `<rect x="10" y="9" width="12" height="14" rx="2" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="2" />
      <line x1="2" y1="16" x2="9" y2="16" stroke="currentColor" stroke-width="2" />
      <polyline points="6,13 9,16 6,19" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
      <line x1="23" y1="16" x2="30" y2="16" stroke="currentColor" stroke-width="2" />
      <polyline points="27,13 30,16 27,19" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />`,
    lab: true,
  },
  {
    slug: "function-composition",
    part: "Functions · Two",
    name: "Composition",
    desc: "Run one number through two machines in both orders and see the answers differ.",
    accent: "#fcc419",
    icon: `<rect x="4" y="10" width="9" height="12" rx="2" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="2" />
      <rect x="19" y="10" width="9" height="12" rx="2" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="2" />
      <line x1="13" y1="16" x2="19" y2="16" stroke="currentColor" stroke-width="2" />
      <polyline points="16,13 19,16 16,19" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />`,
    lab: true,
  },
  {
    slug: "function-graphs",
    part: "Functions · Three",
    name: "Graphs and the Vertical Line Test",
    desc: "Slide a vertical line across a graph to read its values, and see a circle give two answers at once.",
    accent: "#69db7c",
    icon: `<line x1="4" y1="26" x2="28" y2="26" stroke="currentColor" stroke-width="2" />
      <path d="M4 8 Q16 40 28 8" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      <line x1="21" y1="4" x2="21" y2="28" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3" />
      <circle cx="21" cy="17.6" r="2.8" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "domain-and-range",
    part: "Functions · Four",
    name: "Domain and Range",
    desc: "Shine a light on a graph and read its domain and range as shadows on the axes.",
    accent: "#748ffc",
    icon: `<line x1="4" y1="26" x2="28" y2="26" stroke="currentColor" stroke-width="1.5" />
      <line x1="6" y1="4" x2="6" y2="28" stroke="currentColor" stroke-width="1.5" />
      <path d="M12 20 Q18 6 26 8" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      <line x1="12" y1="26" x2="26" y2="26" stroke="currentColor" stroke-width="4" stroke-opacity="0.6" />
      <line x1="6" y1="8" x2="6" y2="20" stroke="currentColor" stroke-width="4" stroke-opacity="0.6" />`,
    lab: true,
  },
  {
    slug: "even-odd-functions",
    part: "Functions · Five",
    name: "Even and Odd Functions",
    desc: "Mirror a graph in the y-axis and turn it half a turn about the origin: see which graphs land on themselves.",
    accent: "#da77f2",
    icon: `<line x1="16" y1="3" x2="16" y2="29" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3" />
      <path d="M4 6 Q16 40 28 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      <circle cx="8" cy="14.5" r="2.5" fill="currentColor" />
      <circle cx="24" cy="14.5" r="2.5" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "even-odd-parts",
    part: "Functions · Six",
    name: "Even Part Plus Odd Part",
    desc: "Split a function into an even part and an odd part, and stack them back up into the graph.",
    accent: "#20c997",
    icon: `<line x1="16" y1="4" x2="16" y2="28" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3" />
      <path d="M4 8 Q16 32 28 8" fill="none" stroke="currentColor" stroke-width="2" />
      <line x1="4" y1="26" x2="28" y2="6" stroke="currentColor" stroke-width="2" />
      <circle cx="16" cy="16" r="2.5" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "absolute-value-piecewise",
    part: "Functions · Seven",
    name: "Absolute Value and Pieces",
    desc: "Bend a number line into the V of |x − c| and slide its corner along the axis.",
    accent: "#ffa94d",
    icon: `<polyline points="3,6 14,24 25,6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
      <line x1="2" y1="27" x2="30" y2="27" stroke="currentColor" stroke-width="1.5" />
      <circle cx="14" cy="24" r="2.5" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "piecewise-functions",
    part: "Functions · Eight",
    name: "Functions in Pieces",
    desc: "Build a function from three pieces and read each value off the piece its interval belongs to.",
    accent: "#ff922b",
    icon: `<line x1="3" y1="24" x2="11" y2="14" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      <path d="M11 14 Q16 24 21 10" fill="none" stroke="currentColor" stroke-width="2.5" />
      <circle cx="21" cy="10" r="2.2" fill="none" stroke="currentColor" stroke-width="1.5" />
      <line x1="21" y1="18" x2="29" y2="26" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      <circle cx="21" cy="18" r="2.2" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "floor-function",
    part: "Functions · Nine",
    name: "The Floor Function",
    desc: "Round down along a staircase, or up along the ceiling's, with open and filled dots at every step.",
    accent: "#ff8787",
    icon: `<line x1="3" y1="26" x2="11" y2="26" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      <line x1="12" y1="18" x2="20" y2="18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      <line x1="21" y1="10" x2="29" y2="10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      <circle cx="12" cy="18" r="2.2" fill="currentColor" />
      <circle cx="21" cy="10" r="2.2" fill="currentColor" />
      <circle cx="20" cy="18" r="2" fill="none" stroke="currentColor" stroke-width="1.5" />
      <circle cx="11" cy="26" r="2" fill="none" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "fractional-part",
    part: "Functions · Ten",
    name: "The Fractional Part",
    desc: "Take away the floor and see what is left climb a sawtooth from 0 towards 1.",
    accent: "#3bc9db",
    icon: `<polyline points="4,26 12,10 12,26 20,10 20,26 28,10" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" />`,
    lab: true,
  },
  {
    slug: "graph-transformations",
    part: "Functions · Eleven",
    name: "Transforming a Graph",
    desc: "Shift, stretch and flip a graph with four sliders, and follow each point to y = a·f(b(x − h)) + k.",
    accent: "#38d9a9",
    icon: `<path d="M3 4 Q9 28 15 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3" />
      <path d="M15 10 Q22 36 29 10" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      <line x1="9" y1="16" x2="19" y2="21" stroke="currentColor" stroke-width="2" />
      <polyline points="16,23 19.5,21.3 17.5,18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />`,
    lab: true,
  },
];
