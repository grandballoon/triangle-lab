import type { Lesson } from "./types.ts";

export const complex: Lesson[] = [
  {
    slug: "complex-i",
    part: "Complex · One",
    name: "The Square Root of −1",
    desc: "Set a half turn beside two quarter turns: both carry 3 round to −3.",
    accent: "#ffd43b",
    icon: `<path d="M3 16 H29 M16 3 V29" stroke="currentColor" stroke-width="1.5" />
      <path d="M26 16 A10 10 0 0 0 16 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      <circle cx="16" cy="6" r="3" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "powers-of-i",
    part: "Complex · Two",
    name: "Powers of i",
    desc: "Count quarter turns with k and watch the powers of i come round every four.",
    accent: "#fb923c",
    icon: `<path d="M3 16 H29 M16 3 V29" stroke="currentColor" stroke-width="1.5" />
      <circle cx="16" cy="16" r="10" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="4 3" />
      <circle cx="26" cy="16" r="2.5" fill="currentColor" />
      <circle cx="16" cy="6" r="2.5" fill="currentColor" />
      <circle cx="6" cy="16" r="2.5" fill="currentColor" />
      <circle cx="16" cy="26" r="2.5" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "negative-square-roots",
    part: "Complex · Three",
    name: "Square Roots of Negatives",
    desc: "Choose n and find both square roots of −n waiting on the imaginary axis.",
    accent: "#a3e635",
    icon: `<path d="M3 16 H29 M16 3 V29" stroke="currentColor" stroke-width="1.5" />
      <path d="M16 16 V5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      <path d="M16 16 V27" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="3 3" />
      <circle cx="16" cy="5" r="2.5" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "complex-add",
    part: "Complex · Four",
    name: "Adding on the Plane",
    desc: "Drag two complex numbers and lay their arrows head to tail to add them.",
    accent: "#22d3ee",
    icon: `<path d="M4 28 L12 14 L27 8" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M4 28 L27 8" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3" />
      <circle cx="27" cy="8" r="2.5" fill="currentColor" />`,
    lab: true,
  },
  {
    slug: "complex-multiply",
    part: "Complex · Five",
    name: "Multiplying Complex Numbers",
    desc: "Drag two complex numbers and see their product stretch and turn: lengths multiply, angles add.",
    accent: "#f472b6",
    icon: `<path d="M4 28 L14 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      <path d="M4 28 L18 16" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      <path d="M4 28 L16 4" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
      <path d="M12 26 A9 9 0 0 0 9 19" fill="none" stroke="currentColor" stroke-width="1.5" />`,
    lab: true,
  },
  {
    slug: "complex-conjugate",
    part: "Complex · Six",
    name: "The Conjugate",
    desc: "Drag a complex number and its mirror image follows: their product is a real length squared.",
    accent: "#c084fc",
    icon: `<path d="M3 16 H29" stroke="currentColor" stroke-width="1.5" />
      <path d="M6 16 L24 6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      <path d="M6 16 L24 26" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="3 3" />
      <path d="M24 6 V26" stroke="currentColor" stroke-width="1" stroke-dasharray="2 3" />`,
    lab: true,
  },
  {
    slug: "complex-division",
    part: "Complex · Seven",
    name: "Dividing Complex Numbers",
    desc: "Drag two complex numbers and divide one by the other with the conjugate's help.",
    accent: "#60a5fa",
    icon: `<path d="M3 16 H29" stroke="currentColor" stroke-width="1.5" />
      <path d="M6 16 L22 6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      <path d="M6 16 L22 26" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="3 3" />
      <circle cx="26" cy="11" r="1.8" fill="currentColor" />
      <circle cx="26" cy="21" r="1.8" fill="currentColor" />
      <path d="M23 16 H29" stroke="currentColor" stroke-width="2" />`,
    lab: true,
  },
  {
    slug: "complex-square-root",
    part: "Complex · Eight",
    name: "Square Roots of Complex Numbers",
    desc: "Drag a complex number and its two square roots follow, at half its angle.",
    accent: "#38d9a9",
    icon: `<path d="M3 16 H29 M16 3 V29" stroke="currentColor" stroke-width="1.5" />
      <path d="M16 16 L26 5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      <path d="M16 16 L25 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      <path d="M16 16 L7 20" stroke="currentColor" stroke-width="2" stroke-linecap="round" />`,
    lab: true,
  },
];
