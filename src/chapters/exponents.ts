import type { Lesson } from "./types.ts";

export const exponents: Lesson[] = [
  {
    slug: "exponent-product-rule",
    part: "Exponents · One",
    name: "Counting Factors",
    desc: "Lay powers out as rows of factors, and see the exponents add when they multiply.",
    accent: "#22d3ee",
    icon: `<rect x="3" y="12" width="7" height="7" fill="none" stroke="currentColor" stroke-width="2" />
      <rect x="12.5" y="12" width="7" height="7" fill="none" stroke="currentColor" stroke-width="2" />
      <rect x="22" y="12" width="7" height="7" fill="currentColor" />
      <path d="M3 24 H29" stroke="currentColor" stroke-width="2" stroke-linecap="round" />`,
    lab: true,
  },
  {
    slug: "exponent-quotient-rule",
    part: "Exponents · Two",
    name: "Dividing Powers",
    desc: "Set one row of factors over another and strike out pairs: the exponents subtract.",
    accent: "#4dabf7",
    icon: `<rect x="5" y="5" width="6" height="6" fill="none" stroke="currentColor" stroke-width="2" />
      <rect x="13" y="5" width="6" height="6" fill="none" stroke="currentColor" stroke-width="2" />
      <rect x="21" y="5" width="6" height="6" fill="currentColor" />
      <path d="M4 16 H28" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      <rect x="5" y="21" width="6" height="6" fill="none" stroke="currentColor" stroke-width="2" />
      <rect x="13" y="21" width="6" height="6" fill="none" stroke="currentColor" stroke-width="2" />
      <path d="M5 11 L11 5 M13 11 L19 5 M5 27 L11 21 M13 27 L19 21" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "exponent-zero-negative",
    part: "Exponents · Three",
    name: "Zero and Negative Powers",
    desc: "A ladder of powers, each rung the one above divided by the base, running past 1 into fractions.",
    accent: "#c084fc",
    icon: `<path d="M9 3 V29 M23 3 V29" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      <path d="M9 8 H23 M9 14 H23 M9 20 H23 M9 26 H23" stroke="currentColor" stroke-width="2" />
      <rect x="9" y="18" width="14" height="4" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "exponent-power-of-power",
    part: "Exponents · Four",
    name: "Powers of Powers",
    desc: "Stack copies of a power into a grid and count it: the exponents multiply.",
    accent: "#38d9a9",
    icon: `<rect x="4" y="6" width="6" height="6" fill="currentColor" />
      <rect x="13" y="6" width="6" height="6" fill="currentColor" />
      <rect x="22" y="6" width="6" height="6" fill="currentColor" />
      <rect x="4" y="15" width="6" height="6" fill="none" stroke="currentColor" stroke-width="2" />
      <rect x="13" y="15" width="6" height="6" fill="none" stroke="currentColor" stroke-width="2" />
      <rect x="22" y="15" width="6" height="6" fill="none" stroke="currentColor" stroke-width="2" />
      <path d="M4 26 H28" stroke="currentColor" stroke-width="2" stroke-linecap="round" />`,
    lab: true,
  },
  {
    slug: "exponent-power-of-product",
    part: "Exponents · Five",
    name: "Powers of Products",
    desc: "Unpack a row of ab factors into a row of a's and a row of b's.",
    accent: "#fcc419",
    icon: `<rect x="4" y="4" width="7" height="7" fill="currentColor" />
      <rect x="12.5" y="4" width="7" height="7" fill="currentColor" />
      <rect x="21" y="4" width="7" height="7" fill="currentColor" />
      <rect x="4" y="14" width="7" height="6" fill="none" stroke="currentColor" stroke-width="2" />
      <rect x="12.5" y="14" width="7" height="6" fill="none" stroke="currentColor" stroke-width="2" />
      <rect x="21" y="14" width="7" height="6" fill="none" stroke="currentColor" stroke-width="2" />
      <rect x="4" y="22" width="7" height="6" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="2 2" />
      <rect x="12.5" y="22" width="7" height="6" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="2 2" />
      <rect x="21" y="22" width="7" height="6" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="2 2" />`,
    lab: true,
  },
  {
    slug: "exponent-fractional",
    part: "Exponents · Six",
    name: "Roots as Powers",
    desc: "Move along the curve of a power between whole numbers, where its square and cube roots sit.",
    accent: "#60a5fa",
    icon: `<path d="M4 28 H29 M4 28 V3" stroke="currentColor" stroke-width="1.5" />
      <path d="M4 26 Q18 24 27 4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      <circle cx="14" cy="22" r="2.5" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "radical-simplify",
    part: "Radicals · One",
    name: "Simplifying Square Roots",
    desc: "Cut a square of area 72 into a grid of smaller squares, and read 6√2 off its side.",
    accent: "#ffd43b",
    icon: `<rect x="5" y="5" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" />
      <path d="M12.3 5 V27 M19.7 5 V27 M5 12.3 H27 M5 19.7 H27" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "radical-rationalize",
    part: "Radicals · Two",
    name: "Rationalizing Denominators",
    desc: "See 1/√2 and √2/2 as the same half-diagonal, and move a root from bottom to top.",
    accent: "#fb923c",
    icon: `<rect x="5" y="5" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" />
      <path d="M5 27 L16 16 L27 27 Z" fill="currentColor" />
      <path d="M5 5 L27 27 M27 5 L5 27" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3" />`,
    lab: true,
  },
  {
    slug: "radical-conjugate",
    part: "Radicals · Three",
    name: "Conjugates",
    desc: "A rectangle with sides 1 + √2 and √2 − 1 has area 1: the conjugate clears a sum of roots.",
    accent: "#ff8787",
    icon: `<rect x="3" y="18" width="26" height="9" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="2" />
      <rect x="3" y="7" width="11" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3" />`,
    lab: true,
  },
  {
    slug: "logarithms",
    part: "Logarithms · One",
    name: "Logarithms",
    desc: "Mirror the exponential curve and read off a log as the power that makes a number.",
    accent: "#f472b6",
    icon: `<path d="M3 29 L29 3" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3" />
      <path d="M6 30 Q8 14 28 10" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      <path d="M2 26 Q18 24 22 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />`,
    lab: true,
  },
  {
    slug: "log-product-rule",
    part: "Logarithms · Two",
    name: "Logs of Products",
    desc: "Stack the heights of two logs and land on the log curve above their product.",
    accent: "#e599f7",
    icon: `<path d="M3 29 Q8 12 29 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      <path d="M8 29 V19 M24 29 V17 V8" stroke="currentColor" stroke-width="3" />
      <path d="M24 17 V8" stroke="currentColor" stroke-width="3" stroke-dasharray="3 2" />`,
    lab: true,
  },
  {
    slug: "log-change-of-base",
    part: "Logarithms · Three",
    name: "Changing the Base",
    desc: "Two log curves, one the other stretched upright by a single factor.",
    accent: "#66d9e8",
    icon: `<path d="M3 29 Q8 18 29 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
      <path d="M3 29 Q7 10 29 4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      <path d="M20 29 V7" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3" />`,
    lab: true,
  },
];
