import type { Lesson } from "./types.ts";

export const sequences: Lesson[] = [
  {
    slug: "arithmetic-series",
    part: "Sequences · One",
    name: "Arithmetic Series",
    desc: "Stand the terms as a staircase with a copy turned over on top: the sum is half the rectangle they make.",
    accent: "#22d3ee",
    icon: `<path d="M4 28 V22 H10 V16 H16 V10 H22 V4 H28 V28 Z" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.5" />
      <path d="M4 22 V4 H22 M10 16 V4 M16 10 V4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 2" />`,
    lab: true,
  },
  {
    slug: "geometric-series",
    part: "Sequences · Two",
    name: "Geometric Series",
    desc: "Multiply a sum by its ratio and it slides one place along: subtract, and all but two terms cancel.",
    accent: "#fb923c",
    icon: `<rect x="3" y="6" width="6" height="6" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.5" />
      <rect x="10" y="6" width="6" height="6" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="17" y="6" width="6" height="6" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="10" y="20" width="6" height="6" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="17" y="20" width="6" height="6" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="24" y="20" width="6" height="6" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.5" />
      <path d="M11 13 L15 19 M18 13 L22 19" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "infinite-geometric-series",
    part: "Sequences · Three",
    name: "Infinite Geometric Series",
    desc: "Shade half a square, then half the rest, forever, and see the pieces add up to exactly one.",
    accent: "#38d9a9",
    icon: `<rect x="4" y="4" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="4" y="4" width="12" height="24" fill="currentColor" fill-opacity="0.45" />
      <rect x="16" y="4" width="12" height="12" fill="currentColor" fill-opacity="0.3" />
      <rect x="16" y="16" width="6" height="12" fill="currentColor" fill-opacity="0.2" />
      <path d="M16 4 V28 M16 16 H28 M22 16 V28" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "series-convergence",
    part: "Sequences · Four",
    name: "Sums That Settle",
    desc: "Plot the running sums of a geometric series and see them close in on a/(1 − r), or never settle.",
    accent: "#22b8cf",
    icon: `<line x1="4" y1="10" x2="28" y2="10" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3" />
      <polyline points="5,26 10,18 15,14 20,12 25,11" fill="none" stroke="currentColor" stroke-width="2" />
      <circle cx="5" cy="26" r="2" fill="currentColor" />
      <circle cx="10" cy="18" r="2" fill="currentColor" />
      <circle cx="15" cy="14" r="2" fill="currentColor" />
      <circle cx="20" cy="12" r="2" fill="currentColor" />
      <circle cx="25" cy="11" r="2" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "repeating-decimal-series",
    part: "Sequences · Five",
    name: "Repeating Decimals as Series",
    desc: "Write a repeating decimal as a geometric series and add it up to a fraction, 0.999… = 1 included.",
    accent: "#a9e34b",
    icon: `<rect x="3" y="5" width="17" height="4" fill="currentColor" fill-opacity="0.6" />
      <rect x="3" y="12" width="5" height="4" fill="currentColor" fill-opacity="0.6" />
      <rect x="3" y="19" width="1.5" height="4" fill="currentColor" fill-opacity="0.6" />
      <line x1="3" y1="27" x2="29" y2="27" stroke="currentColor" stroke-width="2" />
      <line x1="25" y1="5" x2="25" y2="29" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 2" />`,
    lab: true,
  },
  {
    slug: "sigma-notation",
    part: "Sequences · Six",
    name: "Σ Notation",
    desc: "Read the Σ sign as a row of cards, one for each k, with a running total under them.",
    accent: "#c084fc",
    icon: `<path d="M24 6 H8 L17 16 L8 26 H24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />`,
    lab: true,
  },
  {
    slug: "sigma-splitting",
    part: "Sequences · Seven",
    name: "Splitting a Σ",
    desc: "Write each term as two cards and see a sum split into a multiple of one sum plus a constant times the count.",
    accent: "#f783ac",
    icon: `<rect x="4" y="6" width="6" height="8" rx="1" fill="currentColor" fill-opacity="0.4" stroke="currentColor" stroke-width="1.5" />
      <rect x="13" y="6" width="6" height="8" rx="1" fill="currentColor" fill-opacity="0.4" stroke="currentColor" stroke-width="1.5" />
      <rect x="22" y="6" width="6" height="8" rx="1" fill="currentColor" fill-opacity="0.4" stroke="currentColor" stroke-width="1.5" />
      <rect x="4" y="18" width="6" height="8" rx="1" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="13" y="18" width="6" height="8" rx="1" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="22" y="18" width="6" height="8" rx="1" fill="none" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "sum-of-squares",
    part: "Sequences · Eight",
    name: "The Sum of the Squares",
    desc: "Fit three copies of 1² + 2² + ⋯ + n² into one rectangle, and read off n(n + 1)(2n + 1)/6.",
    accent: "#4dabf7",
    icon: `<rect x="3" y="4" width="26" height="24" fill="none" stroke="currentColor" stroke-width="2" />
      <rect x="3" y="4" width="9" height="9" fill="currentColor" fill-opacity="0.5" />
      <rect x="20" y="4" width="9" height="9" fill="currentColor" fill-opacity="0.5" />
      <rect x="3" y="13" width="6" height="6" fill="currentColor" fill-opacity="0.5" />
      <rect x="23" y="13" width="6" height="6" fill="currentColor" fill-opacity="0.5" />
      <line x1="12" y1="8.5" x2="20" y2="8.5" stroke="currentColor" stroke-width="1" />`,
    lab: true,
  },
  {
    slug: "recursive-sequences",
    part: "Sequences · Nine",
    name: "Sequences by Rule",
    desc: "Make each term from the last and see the gaps to the fixed point shrink, or grow.",
    accent: "#f472b6",
    icon: `<path d="M4 28 L28 4" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 2" />
      <path d="M4 22 L28 10" stroke="currentColor" stroke-width="1.5" />
      <path d="M7 28 V20.5 H20 V14 H17 V15.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />`,
    lab: true,
  },
  {
    slug: "cobweb",
    part: "Sequences · Ten",
    name: "Following a Cobweb",
    desc: "Bounce between a line and the diagonal to walk the terms of a rule into its fixed point.",
    accent: "#b197fc",
    icon: `<line x1="4" y1="28" x2="28" y2="4" stroke="currentColor" stroke-width="1.5" />
      <line x1="4" y1="20" x2="28" y2="10" stroke="currentColor" stroke-width="2" />
      <polyline points="8,28 8,18 18,18 18,14 14,14 14,16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />`,
    lab: true,
  },
  {
    slug: "fibonacci",
    part: "Sequences · Eleven",
    name: "The Fibonacci Numbers",
    desc: "Add the last two numbers to make the next, and watch their ratios close in on the golden ratio.",
    accent: "#ffa94d",
    icon: `<rect x="4" y="12" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="12" y="4" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" />
      <path d="M4 20 A8 8 0 0 1 12 12 A16 16 0 0 1 28 28" fill="none" stroke="currentColor" stroke-width="2.5" />`,
    lab: true,
  },
  {
    slug: "sequence-means",
    part: "Sequences · Twelve",
    name: "Sequences and Means",
    desc: "Fill in the terms between two numbers by equal gaps or equal ratios, side by side.",
    accent: "#fab005",
    icon: `<path d="M3 26 A13 13 0 0 1 29 26 Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.5" />
      <path d="M16 26 V13" stroke="currentColor" stroke-width="2" />
      <path d="M10 26 V14.5" stroke="currentColor" stroke-width="2.5" />`,
    lab: true,
  },
];
