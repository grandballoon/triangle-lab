// The idea of each standalone lesson page, keyed by slug: one short
// statement of what its finished figure shows, in the same form as a lab
// lesson's `idea` (lab/scene.ts). page.ts shows it in the idea column. Text
// may hold `$…$` LaTeX.
//
// Each page draws its whole figure at once and never holds part of it back;
// the reader may move it, and the idea says what holds however it moves.

import type { Idea } from "./lab/scene.ts";

export const directions: Record<string, Idea> = {
  angles: {
    title: "Acute, right and obtuse",
    text: "A triangle is named by its largest angle. While all three angles are under $90^\\circ$ it is acute, and every angle shares one colour. With one angle exactly $90^\\circ$ it is a right triangle, marked by a gold square in that corner. With one angle over $90^\\circ$ it is obtuse, and that wedge fills in red; a triangle can only ever have one.",
  },
  equilateral: {
    title: "Three equal sides, three equal angles",
    text: "An equilateral triangle has three equal sides, each carrying the same tick and the same length. Its three angles are equal too, so they share $180^\\circ$ equally: every corner is $60^\\circ$. However large it grows or however it turns, it stays equilateral.",
  },
  isosceles: {
    title: "Two equal sides, two equal angles",
    text: "An isosceles triangle has two equal sides, its legs, which share a colour and a tick. The two base angles opposite them are equal as well, and share a colour of their own. However tall, wide or turned the triangle is, the legs stay equal and so do the base angles.",
  },
  scalene: {
    title: "No two sides alike",
    text: "A scalene triangle has three different sides, and so three different angles: two equal sides would force two equal angles. Each side shares its colour with the angle opposite it, and the longest side always faces the largest angle. A scalene triangle can pass through an isosceles shape as its corners move, but never rests there.",
  },
  altitudes: {
    title: "Three altitudes, one point",
    text: "An altitude drops from a corner to the line through the opposite side, meeting it at a right angle, and is labelled $h$. On an obtuse triangle the altitudes from the two sharp corners miss the opposite side and land on its extension, the gold dashed line. The three altitudes always meet at one point, the orthocenter $H$: inside an acute triangle, on the right-angle corner of a right one, and outside an obtuse one, farther the flatter the triangle.",
  },
  inequality: {
    title: "The triangle inequality",
    text: "Each side of a triangle is shorter than the other two put together: $a + b > c$, $b + c > a$ and $c + a > b$. A side that swings round its dotted circle keeps its length while the third side stretches or shrinks, and the red dots on the circle are where the triangle lies flat, with one side exactly equal to the sum of the other two. The third side can never be longer than that.",
  },
  pythagoras: {
    title: "The Pythagorean theorem",
    text: "In a right triangle, the squares on the two legs together have the same area as the square on the hypotenuse: $a^2 + b^2 = c^2$. The two boxes of side $a + b$ show why. Each holds the same four copies of the triangle; packed one way they leave the squares $a^2$ and $b^2$ uncovered, packed the other they leave the tilted square $c^2$, so those leftovers are equal.",
  },
  congruence: {
    title: "What pins a triangle down",
    text: "Each cell keeps the base $AB$ and draws the other givens as dashed loci: a given side as a circle round its end, a given angle as a ray. Three sides (SSS), two sides and the angle between them (SAS), and two angles and the side between them (ASA) each leave $C$ one spot above the base, so they fix a single triangle; SSS's crossing below the base is only its mirror image. Two sides and an angle not between them (SSA) leave two spots, and two different triangles fit the same givens.",
  },
  similar: {
    title: "Same angles, same ratios",
    text: "Every right triangle under the tilted ray has the angles $90^\\circ$, $\\theta$ and $90^\\circ - \\theta$, so they are all similar. Their sides differ, but each ratio, $\\frac{\\text{opp}}{\\text{hyp}}$, $\\frac{\\text{adj}}{\\text{hyp}}$ and $\\frac{\\text{opp}}{\\text{adj}}$, is the same in all of them. Only a change of $\\theta$ moves the ratios, so each ratio belongs to the angle alone.",
  },
  trig: {
    title: "Six ratios of one angle",
    text: "Standing at an acute angle of a right triangle, the opposite leg, the adjacent leg and the hypotenuse each wear their own colour. Sine is opposite over hypotenuse, cosine adjacent over hypotenuse and tangent opposite over adjacent; their flips are cosecant, secant and cotangent. From the other acute angle the legs trade roles, so $\\sin A = \\cos B$, since $A + B = 90^\\circ$.",
  },
  fortyfive: {
    title: "The 45-45-90 triangle",
    text: "The diagonal of a square cuts it into two matching halves, and so splits each right angle at its ends into $45^\\circ + 45^\\circ$. Each half is a $45^\\circ$-$45^\\circ$-$90^\\circ$ triangle with legs $a$ and hypotenuse $\\sqrt{a^2 + a^2} = a\\sqrt{2}$. Whatever the size of the square, the $a$'s cancel in every ratio: the sides run $1 : 1 : \\sqrt{2}$, and $\\sin 45^\\circ = \\frac{a}{a\\sqrt{2}} = \\frac{\\sqrt{2}}{2}$.",
  },
  thirtysixty: {
    title: "The 30-60-90 triangle",
    text: "The altitude of an equilateral triangle of side $2a$ cuts it into two matching halves, so it splits the base into $a + a$ and the top angle into $30^\\circ + 30^\\circ$. Each half is a $30^\\circ$-$60^\\circ$-$90^\\circ$ triangle with hypotenuse $2a$, short leg $a$ and long leg $\\sqrt{(2a)^2 - a^2} = a\\sqrt{3}$. Whatever the size, the sides run $1 : \\sqrt{3} : 2$: the hypotenuse is always twice the side opposite $30^\\circ$.",
  },
  table: {
    title: "The table of special angles",
    text: "With the hypotenuse pinned at $1$, the opposite leg is $\\sin\\theta$ and the adjacent leg is $\\cos\\theta$. At $0^\\circ$, $30^\\circ$, $45^\\circ$, $60^\\circ$ and $90^\\circ$ the dial rests and the sides show their exact values, the ones the two special triangles give; the table below lists all six ratios at each, with the row for the angle shown lit. At $0^\\circ$ the opposite leg vanishes, so $\\sin 0^\\circ = 0$, and at $90^\\circ$ the adjacent leg vanishes, so $\\tan 90^\\circ$ is undefined.",
  },
};
