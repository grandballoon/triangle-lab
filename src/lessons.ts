// The reading order for the whole project, in one place. The menu (index.ts)
// and the prev/next pager (pager.ts) both render from this list, so the order
// a reader pages through is by construction the order the menu shows.
//
// Lessons come in two kinds. A standalone lesson has its own page and entry
// point: add an entry, create <slug>.html next to index.html, and register
// the slug in vite.config.ts. A lab lesson (`lab: true`) is a module in
// src/lab/lessons/<slug>.ts hosted by lab.html: add an entry and the module,
// nothing else. Either way the menu card and the pager links on the
// neighbouring lessons then appear on their own.

import { anglesCircles } from "./chapters/angles-circles.ts";
import { anglesLines } from "./chapters/angles-lines.ts";
import { areas } from "./chapters/areas.ts";
import { chasing } from "./chapters/chasing.ts";
import { circles } from "./chapters/circles.ts";
import { complex } from "./chapters/complex.ts";
import { proportions } from "./chapters/proportions.ts";
import { inequalities } from "./chapters/inequalities.ts";
import { integers } from "./chapters/integers.ts";
import { factorizations } from "./chapters/factorizations.ts";
import { numbers } from "./chapters/numbers.ts";
import { functions } from "./chapters/functions.ts";
import { coordinates } from "./chapters/coordinates.ts";
import { counting } from "./chapters/counting.ts";
import { exponents } from "./chapters/exponents.ts";
import { linear } from "./chapters/linear.ts";
import { operations } from "./chapters/operations.ts";
import { polygons } from "./chapters/polygons.ts";
import { potpourri } from "./chapters/potpourri.ts";
import { probability } from "./chapters/probability.ts";
import { power } from "./chapters/power.ts";
import { proof } from "./chapters/proof.ts";
import { quadratic } from "./chapters/quadratic.ts";
import { quadrilaterals } from "./chapters/quadrilaterals.ts";
import { sequences } from "./chapters/sequences.ts";
import { sets } from "./chapters/sets.ts";
import { solids } from "./chapters/solids.ts";
import { transformations } from "./chapters/transformations.ts";
import { trianglesCentres } from "./chapters/triangles-centres.ts";
import { trianglesClassic } from "./chapters/triangles-classic.ts";
import { trianglesMeasure } from "./chapters/triangles-measure.ts";
import { trigonometry } from "./chapters/trigonometry.ts";
import type { Chapter, Lesson } from "./chapters/types.ts";

export type { Chapter, Lesson } from "./chapters/types.ts";

// The triangle lessons come from three files (the standalone pages and two
// batches of lab lessons) but read as one sequence, so their order is spelled
// out here.
const TRIANGLES_ORDER = [
  "angles", "equilateral", "isosceles", "scalene",
  "perimeter", "semiperimeter", "medians", "centroid", "bisectors", "incircle", "circumcircle", "altitudes",
  "inequality",
  "pythagoras", "pythagoras-square", "pythagoras-converse", "pythagorean-triples",
  "congruence", "right-congruence", "isosceles-base-angles", "chord-bisector", "equal-chords",
  "similar", "similarity-tests", "altitude-on-hypotenuse", "angle-bisector-theorem", "triangle-tests",
  "area-base-height", "area-inradius",
  "right-angle-tests", "parallel-trick",
];

/** Sort lessons into a stated slug order. Every lesson must be named once. */
function inOrder(list: Lesson[], order: readonly string[]): Lesson[] {
  const missing = list.filter((l) => !order.includes(l.slug)).map((l) => l.slug);
  const unknown = order.filter((slug) => !list.some((l) => l.slug === slug));
  if (missing.length || unknown.length || new Set(order).size !== order.length) {
    throw new Error(`Lesson order is out of date: missing [${missing}], unknown [${unknown}]`);
  }
  return order.map((slug) => list.find((l) => l.slug === slug)!);
}

export const chapters: Chapter[] = [
  {
    title: "Circles",
    blurb: "Radius, chord, tangent — and where π comes from.",
    axioms: [
      "Parts of a circle",
      "Circumference and π",
      "Area of a circle",
      "The circle encloses the most",
      "Distance between tangent circles",
      "Three mutually tangent circles",
    ],
    lessons: circles,
  },
  {
    title: "Angles",
    blurb: "Measuring turns, crossing parallels, and reading angles off a circle.",
    axioms: [
      "Kinds of angle",
      "Degrees and radians",
      "Complements and supplements",
      "Vertical angles",
      "Corresponding and alternate angles",
      "Triangle angle sum",
      "Exterior angle theorem",
      "Arc length and sector area",
      "Circular segment area",
      "Inscribed angle theorem",
      "Thales' theorem",
      "Chord–chord angle",
      "Secant–secant angle",
      "Tangent–chord angle",
      "Two-column proof",
    ],
    lessons: [...anglesLines, ...anglesCircles],
  },
  {
    title: "Triangles",
    blurb: "Classifying, measuring, matching and proving with three sides.",
    axioms: [
      "Classification by sides and angles",
      "Centroid",
      "Incentre",
      "Circumcentre",
      "Orthocentre",
      "Triangle inequality",
      "Pythagorean theorem",
      "Converse of Pythagoras",
      "Pythagorean triples",
      "SSS, SAS, ASA congruence",
      "AAS and HL congruence",
      "Isosceles triangle theorem",
      "Perpendicular bisector of a chord",
      "Equal chords cut equal arcs",
      "AA, SAS, SSS similarity",
      "Geometric mean theorem",
      "Angle bisector theorem",
      "Half base times height",
      "Inradius area formula",
    ],
    lessons: inOrder([...trianglesClassic, ...trianglesCentres, ...trianglesMeasure], TRIANGLES_ORDER),
  },
  {
    title: "Trigonometry",
    blurb: "SOH CAH TOA, then the unit circle that turns the ratios into waves.",
    axioms: [
      "Trigonometric ratios",
      "45-45-90 and 30-60-90 triangles",
      "Pythagorean identity",
      "The unit circle",
      "Sine, cosine and tangent waves",
      "Sine area formula",
    ],
    lessons: trigonometry,
  },
  {
    title: "Quadrilaterals",
    blurb: "Trapezoids to squares, and what each extra symmetry buys.",
    axioms: [
      "Quadrilateral angle sum",
      "Trapezoid midsegment",
      "Trapezoid area",
      "Isosceles trapezoid",
      "Parallelogram properties",
      "Parallelogram area",
      "Parallelogram area from diagonals",
      "Rhombus diagonals",
      "Rectangle and square diagonals",
      "Parallelogram tests",
      "Varignon's theorem",
    ],
    lessons: quadrilaterals,
  },
  {
    title: "Polygons",
    blurb: "Counting diagonals and angles in any number of sides.",
    axioms: [
      "Diagonal count",
      "Interior angle sum",
      "Exterior angle sum",
      "Apothem and circumradius",
      "Area of a regular polygon",
      "Regular hexagon",
      "Hexagon short diagonal",
    ],
    lessons: polygons,
  },
  {
    title: "Angle Chasing",
    blurb: "Puzzles solved one small deduction at a time.",
    axioms: [
      "Isosceles base angles",
      "Triangle angle sum",
      "Exterior angle theorem",
      "Angles in a regular polygon",
    ],
    lessons: chasing,
  },
  {
    title: "Areas",
    blurb: "Scaling, sliding and cutting shapes without losing track of area.",
    axioms: [
      "Area scales by k²",
      "Medial triangle",
      "Same base, same altitude",
      "Medians cut six equal areas",
      "Trapezoid diagonal areas",
      "A diagonal through a midpoint halves the area",
      "Area by subtraction",
      "Area of a ring",
      "Hippocrates' lune",
      "Inclusion–exclusion",
    ],
    lessons: areas,
  },
  {
    title: "Coordinates",
    blurb: "Geometry turned into numbers: slopes, distances and equations.",
    axioms: [
      "Cartesian and polar coordinates",
      "Slope",
      "Equation of a line",
      "Parallel and perpendicular slopes",
      "Distance formula",
      "Section formula",
      "Equation of a circle",
      "General form of a circle",
      "Discriminant test",
      "Centroid as vertex average",
    ],
    lessons: coordinates,
  },
  {
    title: "Exponents & Logarithms",
    blurb: "Powers as counted factors, roots as fractional powers, and logarithms as powers read backwards.",
    axioms: [
      "Product of powers",
      "Quotient of powers",
      "Zero exponent",
      "Negative exponents",
      "Power of a power",
      "Power of a product",
      "Fractional exponents as roots",
      "Simplest radical form",
      "Rationalizing the denominator",
      "Conjugate radicals",
      "Logarithm as an exponent",
      "Laws of logarithms",
      "Change of base",
    ],
    lessons: exponents,
  },
  {
    title: "Complex Numbers",
    blurb: "A square root for −1, and the plane of numbers it opens up.",
    axioms: [
      "Imaginary unit",
      "Powers of i",
      "Square roots of negatives",
      "Complex addition",
      "Complex multiplication",
      "Multiplying by i is a quarter turn",
      "Lengths multiply, angles add",
      "Complex conjugate",
      "Modulus",
      "Complex division",
      "Complex square roots",
    ],
    lessons: complex,
  },
  {
    title: "Linear Equations",
    blurb: "Balancing, substituting and eliminating until one number is left.",
    axioms: [
      "Same operation on both sides",
      "Equal slopes: no solution or every solution",
      "Linear means degree one",
      "Substitution",
      "Elimination",
      "Rate × time = distance",
      "Average speed over a round trip",
      "Work rates add",
    ],
    lessons: linear,
  },
  {
    title: "Proportions",
    blurb: "Quantities that grow together or trade off, and the ratios and products that stay fixed.",
    axioms: [
      "Direct variation",
      "Constant of proportionality",
      "Inverse variation",
      "Cross-multiplying",
      "Dividing in a ratio",
      "Conversion factors equal 1",
      "Squared units need the factor squared",
      "Percent as hundredths",
      "Percent change as a multiplier",
      "Successive changes multiply",
    ],
    lessons: proportions,
  },
  {
    title: "Using the Integers",
    blurb: "Remainders, primes, common factors, other bases and clock arithmetic: what whole numbers do when you divide them.",
    axioms: [
      "Division with remainder",
      "b divides a",
      "Primes have two divisors",
      "The sieve of Eratosthenes",
      "Unique prime factorization",
      "Euclid's algorithm",
      "gcd × lcm = ab",
      "Place value in base b",
      "Converting by repeated division",
      "Congruence modulo m",
      "Sums and products mod m",
      "Powers cycle mod m",
      "Last digits decide 2, 4, 5, 8 and 10",
      "Digit sums and 9",
      "Alternating sums and 11",
    ],
    lessons: integers,
  },
  {
    title: "Special Factorizations",
    blurb: "Squares of sums, differences of squares and cubes, and the clever manipulations they make possible.",
    axioms: [
      "(a + b)² = a² + 2ab + b²",
      "(a − b)² = a² − 2ab + b²",
      "a² − b² = (a + b)(a − b)",
      "Odd numbers sum to squares",
      "a³ − b³ = (a − b)(a² + ab + b²)",
      "a³ + b³ = (a + b)(a² − ab + b²)",
      "Completing the rectangle",
      "x² + y² = (x + y)² − 2xy",
      "Power sums by recurrence",
    ],
    lessons: factorizations,
  },
  {
    title: "What Numbers Really Are",
    blurb: "From counting numbers to complex ones, fractions in lowest terms, decimals that repeat, and a number no fraction can name.",
    axioms: [
      "ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ ⊂ ℂ",
      "Closure under an operation",
      "Equal fractions lie on one line",
      "Lowest terms: divide by the gcd",
      "The mediant lies between",
      "Rational decimals stop or repeat",
      "Stops iff the denominator in lowest terms has only 2s and 5s",
      "√2 is irrational",
      "p² − 2q² = ±1 approximations",
    ],
    lessons: numbers,
  },
  {
    title: "Quadratic Equations",
    blurb: "Factoring, completing the square, and the formula that always works.",
    axioms: [
      "Motion under gravity",
      "Zero-product property",
      "Sum and product of roots",
      "Completing the square",
      "Quadratic formula",
      "Discriminant",
      "Complex roots in conjugate pairs",
      "Extraneous roots",
      "Substitution into a quadratic",
      "Polynomial factor theorem",
    ],
    lessons: quadratic,
  },
  {
    title: "Sequences and Series",
    blurb: "Lists that grow by equal steps or equal ratios, their sums finite and infinite, and the means between their terms.",
    axioms: [
      "nth term a + (n − 1)d",
      "Arithmetic series n(first + last)/2",
      "nth term arⁿ⁻¹",
      "Geometric series a(1 − rⁿ)/(1 − r)",
      "Infinite series a/(1 − r)",
      "Repeating decimals as series",
      "Σ notation",
      "Splitting a Σ",
      "Sum of squares n(n + 1)(2n + 1)/6",
      "Recursive sequences",
      "Fixed point c/(1 − m)",
      "Cobweb diagrams",
      "Fibonacci numbers and the golden ratio",
      "Arithmetic and geometric means",
    ],
    lessons: sequences,
  },
  {
    title: "Functions",
    blurb: "Rules that turn each input into one output, drawn as graphs you can mirror, cut into pieces and move.",
    axioms: [
      "One output per input",
      "Composition of functions",
      "Domain and range",
      "Vertical line test",
      "Even functions: f(−x) = f(x)",
      "Odd functions: f(−x) = −f(x)",
      "Even part plus odd part",
      "Absolute value as distance",
      "Piecewise functions",
      "Floor and ceiling",
      "Fractional part",
      "Shifting a graph",
      "Stretching and reflecting a graph",
    ],
    lessons: functions,
  },
  {
    title: "Learning to Count",
    blurb: "Trees, grids and rows of people: counting by multiplying, dividing out what was counted twice, and counting the rest instead.",
    axioms: [
      "Multiplication principle",
      "Counting divisors",
      "Divisors pair off; squares have an odd count",
      "Factorials",
      "Permutations of r from n",
      "Gluing a block",
      "Dividing out an overcount",
      "Arrangements with things alike",
      "n choose r",
      "Complementary counting",
      "Pascal's rule",
      "Binomial theorem",
    ],
    lessons: counting,
  },
  {
    title: "Statistics and Probability",
    blurb: "Averages of data, chances counted from equally likely outcomes, and what a game is worth in the long run.",
    axioms: [
      "Mean as balance point",
      "Median and mode",
      "P = favourable ÷ possible",
      "Complement: 1 − P",
      "Independent events multiply",
      "Dependent events multiply too",
      "Casework: disjoint cases add",
      "Weighted cases add",
      "Odds as part to part",
      "Odds a : b means P = a/(a + b)",
      "Expected value as weighted average",
      "Fair game: expected value 0",
      "Expectations add",
    ],
    lessons: probability,
  },
  {
    title: "Inequalities",
    blurb: "Which numbers make one side bigger: rays, intervals, the sign of a parabola, and why no square is negative.",
    axioms: [
      "Adding keeps an inequality",
      "A negative factor flips an inequality",
      "Sign of a quadratic between its roots",
      "|x − a| < b ⟺ a − b < x < a + b",
      "|x − a| > b: two rays",
      "Trivial inequality x² ≥ 0",
      "a² + b² ≥ 2ab",
      "Least value by completing the square",
      "Largest product for a fixed sum",
      "AM–GM inequality",
    ],
    lessons: inequalities,
  },
  {
    title: "Prove It",
    blurb: "Why a claim must hold in every case: direct proof, contradiction, converses, induction and pigeonholes, and arguments that only look right.",
    axioms: [
      "Odd plus odd is even",
      "Infinitely many primes",
      "Proof by contradiction",
      "Converse",
      "Contrapositive",
      "If and only if",
      "Mathematical induction",
      "1 + 2 + … + n = n(n + 1)/2",
      "Pigeonhole principle",
      "Five points in a square: two within √2",
      "A pattern is not a proof",
    ],
    lessons: proof,
  },
  {
    title: "Operations and Relations",
    blurb: "Made-up rules for combining two things, the properties they may have, and relations drawn as arrows.",
    axioms: [
      "Binary operation",
      "Closure",
      "Commutativity",
      "Associativity",
      "Identity element",
      "Inverse element",
      "Reflexive, symmetric, transitive",
      "Equivalence relation",
      "Equivalence classes partition a set",
    ],
    lessons: operations,
  },
  {
    title: "Sets",
    blurb: "Collections of things, the ways to combine them on a Venn diagram, and how to count them.",
    axioms: [
      "x ∈ S or x ∉ S",
      "Set-builder notation",
      "The empty set",
      "Union and intersection",
      "Complement and difference",
      "De Morgan's laws",
      "|A ∪ B| = |A| + |B| − |A ∩ B|",
      "Inclusion–exclusion for three sets",
      "A ⊆ S",
      "2ⁿ subsets",
    ],
    lessons: sets,
  },
  {
    title: "Power of a Point",
    blurb: "One product that every line through a point agrees on.",
    axioms: [
      "Intersecting chords theorem",
      "Tangent–secant theorem",
      "Equal tangents theorem",
      "Power of a point",
      "Incircle tangent lengths",
      "Inradius of a right triangle",
      "Pitot's theorem",
    ],
    lessons: power,
  },
  {
    title: "Three Dimensions",
    blurb: "Solids you can turn over in your hand.",
    axioms: [
      "Line perpendicular to a plane",
      "Distance from a point to a plane",
      "Skew lines",
      "Surface area and volume of a cube",
      "Space diagonal",
      "Sphere cross-sections",
      "Prism volume",
      "Nets and unrolling",
      "Pyramid volume",
      "Slant height of a pyramid",
      "Cone lateral area",
      "Cone volume",
      "Only five regular polyhedra",
      "Euler's polyhedron formula",
    ],
    lessons: solids,
  },
  {
    title: "Transformations",
    blurb: "Shifts, turns, flips, stretches and squeezes.",
    axioms: [
      "Translation",
      "Rotation",
      "Rotations preserve collinearity",
      "Reflection",
      "Point reflection",
      "Stretch",
      "Dilation",
      "Isometry invariants",
      "Rotational and reflective symmetry",
      "Proof by rotation",
    ],
    lessons: transformations,
  },
  {
    title: "Potpourri",
    blurb: "Classic results that pull several chapters together.",
    axioms: [
      "Heron's reflection principle",
      "Common tangents",
      "Incentre–excentre lemma",
      "Lens area",
      "Fold as perpendicular bisector",
      "Viviani's theorem",
      "Crossed ladders theorem",
    ],
    lessons: potpourri,
  },
];

export const lessons: Lesson[] = chapters.flatMap((chapter) => chapter.lessons);

/** Position of a lesson in the reading order, or -1 for an unknown slug. */
export function indexOfSlug(slug: string): number {
  return lessons.findIndex((l) => l.slug === slug);
}

/** Where a lesson lives, relative to the site root. */
export function hrefOf(lesson: Lesson): string {
  return lesson.lab ? `lab.html?lesson=${lesson.slug}` : `${lesson.slug}.html`;
}

/** The id of a chapter's section on the menu, from its title: "Angles & Lines" is "angles-lines". */
export function anchorOf(chapter: Pick<Chapter, "title">): string {
  return chapter.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** The slug of the lesson a URL points at, or "" when it names none. */
export function slugOfLocation(url: { pathname: string; search: string }): string {
  const page = (url.pathname.split("/").pop() ?? "").replace(/\.html$/, "");
  return page === "lab" ? (new URLSearchParams(url.search).get("lesson") ?? "") : page;
}
