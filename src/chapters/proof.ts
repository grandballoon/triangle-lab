import type { Lesson } from "./types.ts";

export const proof: Lesson[] = [
  {
    slug: "proof-in-words",
    part: "Proof · One",
    name: "Proof in Words",
    desc: "Why two odd numbers always add to an even one, as dots in pairs, in letters and in sentences side by side.",
    accent: "#3bc9db",
    icon: `<circle cx="6" cy="10" r="2.5" fill="currentColor" /><circle cx="6" cy="17" r="2.5" fill="currentColor" />
      <circle cx="13" cy="10" r="2.5" fill="currentColor" /><circle cx="13" cy="17" r="2.5" fill="currentColor" />
      <circle cx="20" cy="10" r="2.5" fill="currentColor" fill-opacity="0.5" /><circle cx="20" cy="17" r="2.5" fill="currentColor" fill-opacity="0.5" />
      <rect x="16.5" y="6.5" width="7" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" />
      <path d="M4 25 H28" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />`,
    lab: true,
  },
  {
    slug: "infinitely-many-primes",
    part: "Proof · Two",
    name: "Infinitely Many Primes",
    desc: "Any list of primes, multiplied together plus one, makes a number with a prime factor the list is missing.",
    accent: "#fab005",
    icon: `<rect x="3" y="5" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="12.5" y="5" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="22" y="5" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5" />
      <path d="M2 14 L30 3" stroke="currentColor" stroke-width="1.5" />
      <rect x="10" y="19" width="12" height="9" rx="2" fill="currentColor" fill-opacity="0.45" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "converse-contrapositive",
    part: "Proof · Three",
    name: "Converses and Contrapositives",
    desc: "If P then Q as one circle inside another, with its converse and contrapositive in one truth table.",
    accent: "#c084fc",
    icon: `<circle cx="17" cy="16" r="12" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.5" />
      <circle cx="13" cy="16" r="5.5" fill="currentColor" fill-opacity="0.45" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "if-and-only-if",
    part: "Proof · Four",
    name: "If and Only If",
    desc: "When a statement and its converse both hold, the two circles are one.",
    accent: "#e599f7",
    icon: `<circle cx="16" cy="16" r="11" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="3" />
      <circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="4 3" />
      <path d="M10 16 H22 M12 13 L9 16 L12 19 M20 13 L23 16 L20 19" fill="none" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "induction-dominoes",
    part: "Proof · Five",
    name: "Induction",
    desc: "The first domino falls and each topples the next; so 1 + 2 + … + n = n(n + 1)/2 for every n.",
    accent: "#60a5fa",
    icon: `<rect x="3" y="12" width="3.5" height="14" fill="currentColor" fill-opacity="0.45" stroke="currentColor" stroke-width="1.2" transform="rotate(35 6.5 26)" />
      <rect x="11" y="12" width="3.5" height="14" fill="currentColor" fill-opacity="0.45" stroke="currentColor" stroke-width="1.2" transform="rotate(20 14.5 26)" />
      <rect x="19" y="12" width="3.5" height="14" fill="none" stroke="currentColor" stroke-width="1.2" />
      <rect x="26" y="12" width="3.5" height="14" fill="none" stroke="currentColor" stroke-width="1.2" />
      <path d="M2 26 H30" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "pigeonhole",
    part: "Proof · Six",
    name: "The Pigeonhole Principle",
    desc: "Spread pigeons as evenly as you like: some hole still holds the quotient rounded up.",
    accent: "#38d9a9",
    icon: `<rect x="3" y="12" width="8" height="15" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="12" y="12" width="8" height="15" fill="none" stroke="currentColor" stroke-width="1.5" />
      <rect x="21" y="12" width="8" height="15" fill="none" stroke="currentColor" stroke-width="1.5" />
      <circle cx="7" cy="23" r="2.2" fill="currentColor" /><circle cx="16" cy="23" r="2.2" fill="currentColor" />
      <circle cx="25" cy="23" r="2.2" fill="currentColor" /><circle cx="25" cy="17" r="2.2" fill="currentColor" />
      <path d="M25 4 V9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />`,
    lab: true,
  },
  {
    slug: "pigeonhole-holes",
    part: "Proof · Seven",
    name: "Choosing the Holes",
    desc: "Drag five points round a square cut in four: two always share a quarter, within √2 of each other.",
    accent: "#20c997",
    icon: `<rect x="4" y="4" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" />
      <path d="M16 4 V28 M4 16 H28" stroke="currentColor" stroke-width="1.2" />
      <circle cx="8" cy="9" r="2" fill="currentColor" /><circle cx="12" cy="12" r="2" fill="currentColor" />
      <circle cx="23" cy="8" r="2" fill="currentColor" /><circle cx="9" cy="23" r="2" fill="currentColor" /><circle cx="22" cy="22" r="2" fill="currentColor" />
      <path d="M8 9 L12 12" stroke="currentColor" stroke-width="2" />`,
    lab: true,
  },
  {
    slug: "convincing-but-wrong",
    part: "Proof · Eight",
    name: "Convincing but Wrong",
    desc: "A pattern that breaks at six points, a square that vanishes, and a proof that 2 = 1.",
    accent: "#ff6b6b",
    icon: `<circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" stroke-width="1.5" />
      <path d="M16 4 L27 20 L5 20 Z M16 4 L16 28 M5 20 L27 20 M27 20 L16 28 L5 20" fill="none" stroke="currentColor" stroke-width="1.2" />
      <circle cx="16" cy="4" r="2" fill="currentColor" /><circle cx="27" cy="20" r="2" fill="currentColor" />
      <circle cx="5" cy="20" r="2" fill="currentColor" /><circle cx="16" cy="28" r="2" fill="currentColor" />`,
    lab: true,
  },
];
