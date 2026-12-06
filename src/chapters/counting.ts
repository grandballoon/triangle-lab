import type { Lesson } from "./types.ts";

export const counting: Lesson[] = [
  {
    slug: "multiplication-principle",
    part: "Counting · One",
    name: "The Multiplication Principle",
    desc: "A tree of shirts, trousers and hats: choices made in stages multiply, one leaf per outfit.",
    accent: "#3bc9db",
    icon: `<circle cx="5" cy="16" r="2.5" fill="currentColor" />
      <path d="M5 16 L15 8 M5 16 L15 24 M15 8 L27 4 M15 8 L27 12 M15 24 L27 20 M15 24 L27 28" stroke="currentColor" stroke-width="1.5" />
      <circle cx="15" cy="8" r="2" fill="currentColor" /><circle cx="15" cy="24" r="2" fill="currentColor" />
      <circle cx="27" cy="4" r="2" fill="currentColor" fill-opacity="0.6" /><circle cx="27" cy="12" r="2" fill="currentColor" fill-opacity="0.6" />
      <circle cx="27" cy="20" r="2" fill="currentColor" fill-opacity="0.6" /><circle cx="27" cy="28" r="2" fill="currentColor" fill-opacity="0.6" />`,
    lab: true,
  },
  {
    slug: "counting-divisors",
    part: "Counting · Two",
    name: "Counting Divisors",
    desc: "Lay a number's divisors out on a grid of exponents and count (a + 1)(b + 1) cells.",
    accent: "#fab005",
    icon: `<rect x="4" y="4" width="8" height="8" fill="currentColor" fill-opacity="0.6" stroke="currentColor" stroke-width="1.5" />
      <rect x="12" y="4" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="20" y="4" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="4" y="12" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="12" y="12" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="20" y="12" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="4" y="20" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="12" y="20" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="20" y="20" width="8" height="8" fill="currentColor" fill-opacity="0.6" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "divisor-pairs",
    part: "Counting · Three",
    name: "Divisors in Pairs",
    desc: "Slide n and join each divisor to its partner n/d: only a square leaves one alone in the middle.",
    accent: "#e599f7",
    icon: `<path d="M4 22 Q16 4 28 22 M10 22 Q16 12 22 22" fill="none" stroke="currentColor" stroke-width="1.5" />
      <circle cx="4" cy="22" r="2.2" fill="currentColor" /><circle cx="10" cy="22" r="2.2" fill="currentColor" />
      <circle cx="16" cy="22" r="3.2" fill="none" stroke="currentColor" stroke-width="1.5" /><circle cx="16" cy="22" r="1.8" fill="currentColor" fill-opacity="0.6" />
      <circle cx="22" cy="22" r="2.2" fill="currentColor" /><circle cx="28" cy="22" r="2.2" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "permutations",
    part: "Counting · Four",
    name: "Permutations and Factorials",
    desc: "Fill a row of places from a queue, one fewer choice each time: n!/(n − r)! orders.",
    accent: "#f783ac",
    icon: `<rect x="2" y="12" width="8" height="10" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="12" y="12" width="8" height="10" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="22" y="12" width="8" height="10" fill="none" stroke="currentColor" stroke-width="1.5" />
      <circle cx="6" cy="17" r="2.5" fill="currentColor" /><circle cx="16" cy="17" r="2.5" fill="currentColor" fill-opacity="0.6" />
      <circle cx="26" cy="17" r="2.5" fill="currentColor" fill-opacity="0.35" />
      <path d="M6 8 Q11 3 16 8 M16 8 Q21 3 26 8" fill="none" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "glued-block",
    part: "Counting · Five",
    name: "Standing Together",
    desc: "Glue two people into one block, line up the rest, and swap the pair: 2 · (n − 1)! rows.",
    accent: "#ffa94d",
    icon: `<rect x="2" y="12" width="13" height="10" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.5" />
      <rect x="17" y="12" width="6" height="10" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="25" y="12" width="6" height="10" fill="none" stroke="currentColor" stroke-width="1.5" />
      <circle cx="5.5" cy="17" r="2.2" fill="currentColor" /><circle cx="11.5" cy="17" r="2.2" fill="currentColor" fill-opacity="0.6" />
      <circle cx="20" cy="17" r="2" fill="currentColor" fill-opacity="0.35" /><circle cx="28" cy="17" r="2" fill="currentColor" fill-opacity="0.35" />
      <path d="M5.5 8 Q8.5 4 11.5 8" fill="none" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "combinations",
    part: "Counting · Six",
    name: "Overcounting and Choosing",
    desc: "Every committee listed in all its orders: divide the ordered lists by r! to get n choose r.",
    accent: "#9775fa",
    icon: `<circle cx="6" cy="8" r="3" fill="currentColor" /><circle cx="16" cy="8" r="3" fill="currentColor" />
      <circle cx="26" cy="8" r="3" fill="currentColor" fill-opacity="0.35" />
      <rect x="3" y="18" width="16" height="9" rx="2" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.5" />
      <path d="M6 12 L8 18 M16 12 L14 18" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "alike-arrangements",
    part: "Counting · Seven",
    name: "Rows with Repeats",
    desc: "Line up flags with some alike, number the alike ones, and divide out their orders: n!/r! rows.",
    accent: "#ff8787",
    icon: `<path d="M5 6 V26 M14 6 V26 M23 6 V26" stroke="currentColor" stroke-width="1.5" />
      <path d="M5 6 L11 8.5 L5 11 Z M14 6 L20 8.5 L14 11 Z" fill="currentColor" fill-opacity="0.6" stroke="currentColor" stroke-width="1.5" />
      <path d="M23 6 L29 8.5 L23 11 Z" fill="none" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "complementary-counting",
    part: "Counting · Eight",
    name: "Counting What You Don't Want",
    desc: "At least one six on two dice: the rolls with none fill a square, and the rest is total minus that.",
    accent: "#4dabf7",
    icon: `<rect x="4" y="4" width="24" height="24" fill="currentColor" fill-opacity="0.6" stroke="currentColor" stroke-width="1.5" />
      <rect x="4" y="10" width="18" height="18" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "pascals-triangle",
    part: "Counting · Nine",
    name: "Pascal's Triangle",
    desc: "Paths down a triangle of sums: each entry adds the two above it and counts n choose k.",
    accent: "#69db7c",
    icon: `<circle cx="16" cy="5" r="2.2" fill="currentColor" />
      <circle cx="11" cy="12" r="2.2" fill="currentColor" /><circle cx="21" cy="12" r="2.2" fill="currentColor" />
      <circle cx="6" cy="19" r="2.2" fill="currentColor" /><circle cx="16" cy="19" r="2.2" fill="currentColor" fill-opacity="0.6" /><circle cx="26" cy="19" r="2.2" fill="currentColor" />
      <circle cx="1.5" cy="26" r="1.5" fill="currentColor" /><circle cx="11" cy="26" r="2.2" fill="currentColor" /><circle cx="21" cy="26" r="2.2" fill="currentColor" /><circle cx="30.5" cy="26" r="1.5" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "binomial-theorem",
    part: "Counting · Ten",
    name: "The Binomial Theorem",
    desc: "Take an x or a y from each bracket of (x + y)ⁿ and count the ways: the coefficients are n choose k.",
    accent: "#38d9a9",
    icon: `<path d="M4 8 Q2 12 4 16 M12 8 Q14 12 12 16 M18 8 Q16 12 18 16 M26 8 Q28 12 26 16" fill="none" stroke="currentColor" stroke-width="1.5" />
      <circle cx="8" cy="12" r="2.2" fill="currentColor" /><circle cx="22" cy="12" r="2.2" fill="currentColor" fill-opacity="0.35" />
      <rect x="9" y="21" width="14" height="8" rx="1.5" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
];
