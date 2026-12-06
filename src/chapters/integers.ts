import type { Lesson } from "./types.ts";

export const integers: Lesson[] = [
  {
    slug: "division-remainder",
    part: "Integers · One",
    name: "Division with Remainder",
    desc: "Hops of b along the line: a quotient, a remainder smaller than b, and b divides a when none is left.",
    accent: "#3bc9db",
    icon: `<path d="M3 26 H29" stroke="currentColor" stroke-width="1.5" />
      <path d="M4 26 Q8 16 12 26 Q16 16 20 26" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      <path d="M20 22 H25" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
      <circle cx="8" cy="10" r="2" fill="currentColor" /><circle cx="16" cy="10" r="2" fill="currentColor" /><circle cx="23" cy="10" r="2" fill="currentColor" fill-opacity="0.45" />`,
    lab: true,
  },
  {
    slug: "prime-factorization",
    part: "Integers · Two",
    name: "Primes and Factorization",
    desc: "Every rectangle n dots can make at once: a prime stands only in a single row.",
    accent: "#fab005",
    icon: `<circle cx="16" cy="5" r="2.5" fill="currentColor" />
      <path d="M16 5 L9 15 M16 5 L23 15 M23 15 L18 26 M23 15 L28 26" stroke="currentColor" stroke-width="1.5" />
      <circle cx="9" cy="15" r="2.5" fill="currentColor" /><circle cx="23" cy="15" r="2.5" fill="currentColor" fill-opacity="0.45" />
      <circle cx="18" cy="26" r="2.5" fill="currentColor" /><circle cx="28" cy="26" r="2.5" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "prime-sieve",
    part: "Integers · Three",
    name: "The Sieve",
    desc: "Cross out the multiples of 2, 3, 5 and 7 in the hundred square, and the primes are what is left.",
    accent: "#fcc419",
    icon: `<rect x="3" y="3" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.5" />
      <path d="M3 11.7 H29 M3 20.3 H29 M11.7 3 V29 M20.3 3 V29" stroke="currentColor" stroke-width="1" />
      <rect x="11.7" y="3" width="8.6" height="8.7" fill="currentColor" fill-opacity="0.6" /><rect x="3" y="11.7" width="8.7" height="8.6" fill="currentColor" fill-opacity="0.6" />
      <path d="M21.5 4.5 L28 10.5 M4.5 21.5 L10.5 28 M21.5 21.5 L28 28" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "factor-tree",
    part: "Integers · Four",
    name: "Factor Trees",
    desc: "Split a number two different ways down to primes, and the same primes come out both times.",
    accent: "#51cf66",
    icon: `<path d="M16 5 L9 14 M16 5 L23 14 M9 14 L5 24 M9 14 L13 24" stroke="currentColor" stroke-width="1.5" />
      <circle cx="16" cy="5" r="2.5" fill="currentColor" /><circle cx="9" cy="14" r="2.2" fill="currentColor" />
      <circle cx="23" cy="14" r="2.8" fill="currentColor" fill-opacity="0.6" /><circle cx="5" cy="24" r="2.8" fill="currentColor" fill-opacity="0.6" /><circle cx="13" cy="24" r="2.8" fill="currentColor" fill-opacity="0.6" />`,
    lab: true,
  },
  {
    slug: "gcd-lcm",
    part: "Integers · Five",
    name: "Common Factors and Multiples",
    desc: "Sort two numbers' primes into a Venn diagram: the middle is the gcd, all of it the lcm.",
    accent: "#f783ac",
    icon: `<rect x="3" y="8" width="26" height="17" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="3" y="8" width="17" height="17" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.5" />
      <rect x="20" y="8" width="9" height="9" fill="currentColor" fill-opacity="0.6" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "euclid-algorithm",
    part: "Integers · Six",
    name: "Euclid's Algorithm",
    desc: "Cut the largest squares from a rectangle, then from what is left: the last square's side is the gcd.",
    accent: "#4dabf7",
    icon: `<rect x="2" y="8" width="28" height="16" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="2" y="8" width="16" height="16" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.5" />
      <rect x="18" y="8" width="12" height="12" fill="currentColor" fill-opacity="0.4" stroke="currentColor" stroke-width="1.5" />
      <rect x="18" y="20" width="4" height="4" fill="currentColor" fill-opacity="0.8" /><rect x="22" y="20" width="4" height="4" fill="currentColor" fill-opacity="0.8" /><rect x="26" y="20" width="4" height="4" fill="currentColor" fill-opacity="0.8" />`,
    lab: true,
  },
  {
    slug: "number-bases",
    part: "Integers · Seven",
    name: "Number Bases",
    desc: "Bundles of bundles: each digit counts a power of the base, and they add back up to n.",
    accent: "#69db7c",
    icon: `<rect x="3" y="10" width="8" height="12" fill="currentColor" fill-opacity="0.6" stroke="currentColor" stroke-width="1.5" />
      <rect x="12" y="10" width="8" height="12" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="21" y="10" width="8" height="12" fill="currentColor" fill-opacity="0.6" stroke="currentColor" stroke-width="1.5" />
      <path d="M5 27 H9 M14 27 H18 M23 27 H27" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "base-conversion",
    part: "Integers · Eight",
    name: "Converting Between Bases",
    desc: "Divide by the base again and again: the remainders, read upward, are the digits.",
    accent: "#ff922b",
    icon: `<path d="M4 7 H20 M4 14 H20 M4 21 H20 M4 28 H20" stroke="currentColor" stroke-width="1.5" />
      <rect x="22" y="4" width="6" height="6" fill="currentColor" fill-opacity="0.6" /><rect x="22" y="11" width="6" height="6" fill="currentColor" fill-opacity="0.6" />
      <rect x="22" y="18" width="6" height="6" fill="currentColor" fill-opacity="0.6" />
      <path d="M30 26 V4 M28 7 L30 4 L32 7" fill="none" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "modular-arithmetic",
    part: "Integers · Nine",
    name: "Clock Arithmetic",
    desc: "Walk a steps round a clock of m hours and land on the remainder: a mod m.",
    accent: "#9775fa",
    icon: `<circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" stroke-width="1.5" />
      <path d="M16 16 V7 M16 16 L22 19" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      <circle cx="16" cy="4" r="1.5" fill="currentColor" /><circle cx="28" cy="16" r="1.5" fill="currentColor" /><circle cx="16" cy="28" r="1.5" fill="currentColor" /><circle cx="4" cy="16" r="1.5" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "mod-sums-products",
    part: "Integers · Ten",
    name: "Sums and Products on a Clock",
    desc: "Add or multiply round a clock and land on the same hour as the remainders do.",
    accent: "#e64980",
    icon: `<circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" stroke-width="1.5" />
      <path d="M16 6 A10 10 0 0 1 25 20" fill="none" stroke="currentColor" stroke-width="2" />
      <path d="M25 20 A10 10 0 0 1 9 23" fill="none" stroke="currentColor" stroke-width="2" stroke-opacity="0.55" />
      <circle cx="9" cy="23" r="2.6" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "power-cycles",
    part: "Integers · Eleven",
    name: "Powers in Cycles",
    desc: "Join the powers of a number round a clock until they repeat: the last digit of 7¹⁰⁰.",
    accent: "#ffd43b",
    icon: `<circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" stroke-width="1.5" />
      <path d="M16 6 L26 16 L16 26 L6 16 Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.5" />
      <circle cx="16" cy="6" r="2.2" fill="currentColor" /><circle cx="26" cy="16" r="2.2" fill="currentColor" />
      <circle cx="16" cy="26" r="2.2" fill="currentColor" /><circle cx="6" cy="16" r="2.2" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "divisibility-rules",
    part: "Integers · Twelve",
    name: "Divisibility Tricks",
    desc: "Set four digits and read what divides the number off its last digits, digit sum or alternating sum.",
    accent: "#ff922b",
    icon: `<rect x="2" y="9" width="6" height="14" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="9" y="9" width="6" height="14" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="16" y="9" width="6" height="14" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="23" y="9" width="6" height="14" fill="currentColor" fill-opacity="0.5" stroke="currentColor" stroke-width="1.5" />
      <path d="M8 28 H23" stroke="currentColor" stroke-width="2" stroke-linecap="round" />`,
    lab: true,
  },
];
