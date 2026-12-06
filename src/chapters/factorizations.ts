import type { Lesson } from "./types.ts";

export const factorizations: Lesson[] = [
  {
    slug: "square-of-sum",
    part: "Factorizations · One",
    name: "Squaring a Sum",
    desc: "(a + b)² as a square cut in four: a², b², and the two strips people forget.",
    accent: "#3bc9db",
    icon: `<rect x="4" y="4" width="16" height="16" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.5" />
      <rect x="20" y="4" width="8" height="16" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="4" y="20" width="16" height="8" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="20" y="20" width="8" height="8" fill="currentColor" fill-opacity="0.7" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "square-of-difference",
    part: "Factorizations · Two",
    name: "Squaring a Difference",
    desc: "Take two strips off a square and give back the corner they both took: (a − b)² = a² − 2ab + b².",
    accent: "#4dabf7",
    icon: `<rect x="4" y="4" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" />
      <rect x="4" y="12" width="16" height="16" fill="currentColor" fill-opacity="0.35" />
      <rect x="20" y="4" width="8" height="8" fill="currentColor" fill-opacity="0.8" />
      <path d="M20 4 V28 M4 12 H28" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 2" />`,
    lab: true,
  },
  {
    slug: "difference-of-squares",
    part: "Factorizations · Three",
    name: "Difference of Squares",
    desc: "Cut a corner from a square and lay the strip at the end: a² − b² = (a + b)(a − b).",
    accent: "#9775fa",
    icon: `<path d="M4 28 V4 H18 V16 H28 V28 Z" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.5" />
      <rect x="18" y="4" width="10" height="12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3" />`,
    lab: true,
  },
  {
    slug: "odd-numbers-squares",
    part: "Factorizations · Four",
    name: "Odd Numbers Make Squares",
    desc: "Wrap L-shaped layers of 1, 3, 5, 7 cells round each other and they build a square.",
    accent: "#ffa94d",
    icon: `<rect x="4" y="20" width="8" height="8" fill="currentColor" />
      <path d="M12 28 V12 H4 V20 H12" fill="none" stroke="currentColor" stroke-width="2" />
      <path d="M20 28 V4 H4 V12" fill="none" stroke="currentColor" stroke-width="2" />
      <path d="M28 28 V4 M4 4 V28 H28" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 2" />`,
    lab: true,
  },
  {
    slug: "sum-of-cubes",
    part: "Factorizations · Five",
    name: "Sums and Differences of Cubes",
    desc: "A cube with a corner gone splits into three slabs: a³ − b³ = (a − b)(a² + ab + b²).",
    accent: "#f783ac",
    icon: `<path d="M16 3 L28 9 L28 23 L16 29 L4 23 L4 9 Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.5" />
      <path d="M16 3 L22 6 L22 12 L16 15 L10 12 L10 6 Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 2" />
      <path d="M4 9 L16 15 L28 9 M16 15 V29" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "completing-rectangle",
    part: "Factorizations · Six",
    name: "Completing the Rectangle",
    desc: "Add the missing corner to xy + ax + by and whole-number solutions come from factor pairs.",
    accent: "#fab005",
    icon: `<rect x="4" y="12" width="16" height="16" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.5" />
      <rect x="4" y="4" width="16" height="8" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="20" y="12" width="8" height="16" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="20" y="4" width="8" height="8" fill="currentColor" fill-opacity="0.7" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "sums-and-products",
    part: "Factorizations · Seven",
    name: "Sums and Products",
    desc: "A square of side x + y holds x², y² and two rectangles xy: the sum of squares from a sum and a product.",
    accent: "#69db7c",
    icon: `<rect x="4" y="4" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" />
      <rect x="4" y="14" width="14" height="14" fill="currentColor" fill-opacity="0.35" />
      <rect x="18" y="4" width="10" height="10" fill="currentColor" fill-opacity="0.7" />
      <path d="M18 4 V28 M4 14 H28" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "power-sums",
    part: "Factorizations · Eight",
    name: "Power Sums",
    desc: "Climb a ladder of xⁿ + yⁿ, each rung built from the two above it out of x + y and xy.",
    accent: "#a9e34b",
    icon: `<path d="M9 3 V29 M23 3 V29" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      <path d="M9 8 H23 M9 14 H23 M9 20 H23" stroke="currentColor" stroke-width="2" />
      <rect x="9" y="24" width="14" height="4" fill="currentColor" />`,
    lab: true,
  },
];
