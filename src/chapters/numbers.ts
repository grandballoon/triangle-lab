import type { Lesson } from "./types.ts";

export const numbers: Lesson[] = [
  {
    slug: "number-sets",
    part: "Numbers · One",
    name: "Closing the Gaps",
    desc: "Counting numbers, integers, rationals, reals and complex numbers, nested, with each answer dropped into the smallest set that holds it.",
    accent: "#22d3ee",
    icon: `<rect x="3" y="3" width="26" height="26" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="5" y="9" width="18" height="18" rx="2" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.5" />
      <rect x="7" y="15" width="10" height="10" rx="2" fill="currentColor" fill-opacity="0.45" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "lowest-terms",
    part: "Numbers · Two",
    name: "Lowest Terms",
    desc: "Fractions as lattice points: equal fractions share a line, and lowest terms is the first point on it.",
    accent: "#c084fc",
    icon: `<path d="M4 28 H28 M4 28 V4" stroke="currentColor" stroke-width="1.5" />
      <path d="M4 28 L28 12" stroke="currentColor" stroke-width="1.5" />
      <circle cx="13" cy="22" r="2.5" fill="currentColor" />
      <circle cx="22" cy="16" r="2" fill="currentColor" fill-opacity="0.5" />`,
    lab: true,
  },
  {
    slug: "mediant",
    part: "Numbers · Three",
    name: "The Mediant",
    desc: "Add two fractions' lattice points and the new line, the mediant's, always runs between theirs.",
    accent: "#fab005",
    icon: `<path d="M4 28 H28 M4 28 V4" stroke="currentColor" stroke-width="1.5" />
      <path d="M4 28 L26 20 L20 6 Z" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 2" />
      <path d="M4 28 L26 20 M4 28 L20 6" stroke="currentColor" stroke-width="1.5" />
      <path d="M4 28 L28 8" stroke="currentColor" stroke-width="2" />
      <circle cx="28" cy="8" r="2" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "repeating-decimals",
    part: "Numbers · Four",
    name: "Repeating Decimals",
    desc: "Long division can only leave so many remainders, so a fraction's decimal stops or comes round again.",
    accent: "#ffd43b",
    icon: `<circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3" />
      <path d="M16 5 L25 12 L22 24 L10 24 L7 12 Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.5" />
      <circle cx="16" cy="5" r="2.5" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "terminating-decimals",
    part: "Numbers · Five",
    name: "Decimals That Stop",
    desc: "A fraction's decimal stops exactly when its denominator, in lowest terms, has no primes but 2 and 5.",
    accent: "#69db7c",
    icon: `<rect x="3" y="3" width="8" height="8" fill="currentColor" fill-opacity="0.6" stroke="currentColor" stroke-width="1.2" />
      <rect x="12" y="3" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.2" />
      <rect x="21" y="3" width="8" height="8" fill="currentColor" fill-opacity="0.6" stroke="currentColor" stroke-width="1.2" />
      <rect x="3" y="12" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.2" />
      <rect x="12" y="12" width="8" height="8" fill="currentColor" fill-opacity="0.6" stroke="currentColor" stroke-width="1.2" />
      <rect x="21" y="12" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.2" />
      <path d="M4 26 H28" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />`,
    lab: true,
  },
  {
    slug: "irrational-root-two",
    part: "Numbers · Six",
    name: "The Square Root of 2",
    desc: "Why no fraction squares to 2: two small squares inside a big one would leave a smaller copy of the same puzzle.",
    accent: "#f472b6",
    icon: `<rect x="4" y="4" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="4" y="11" width="17" height="17" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.5" />
      <rect x="11" y="4" width="17" height="17" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.5" />
      <rect x="11" y="11" width="10" height="10" fill="currentColor" fill-opacity="0.6" />`,
    lab: true,
  },
  {
    slug: "root-two-approximations",
    part: "Numbers · Seven",
    name: "Closing In on √2",
    desc: "Fractions that miss √2 by the least whole numbers allow, landing on either side of it in turn.",
    accent: "#748ffc",
    icon: `<path d="M3 16 H29" stroke="currentColor" stroke-width="1.5" />
      <path d="M17 9 V23" stroke="currentColor" stroke-width="2" />
      <circle cx="6" cy="16" r="2.5" fill="currentColor" fill-opacity="0.5" />
      <circle cx="26" cy="16" r="2.5" fill="currentColor" fill-opacity="0.5" />
      <circle cx="13" cy="16" r="2.2" fill="currentColor" />
      <circle cx="19" cy="16" r="2" fill="currentColor" />`,
    lab: true,
  },
];
