// The symmetries of a regular n-gon. The learner turns a numbered copy of the
// polygon about its centre: it lands on its own outline exactly at multiples
// of 360°/n, the key number, marked at the centre. The finished figure also
// draws the n mirror lines, which the flipped copy fits about; the half-turn
// is one of the rotations — a point symmetry — only when n is even.

import { C, tint } from "../draw.ts";
import { angleOf, fmt, polar, regularPolygon, sub, TAU, toDeg, toRad, vec, wrapAngle, type Vec } from "../geo.ts";
import { IMAGE, ORIGINAL } from "../kit/transformations.ts";
import { lesson, term } from "../scene.ts";
import carWheelFiveBoltsImage from "../../images/car-wheel-five-bolts.svg";
import coinFiftyHeptagonImage from "../../images/coin-fifty-heptagon.svg";
import snowflakeSixFoldImage from "../../images/snowflake-six-fold.svg";
import spannerSixtyTurnImage from "../../images/spanner-sixty-turn.svg";

const CENTRE = vec(0, 0.5);
const RADIUS = 3.4;
const TOP = Math.PI / 2;
/** The copy clicks into place within this much of a matching turn. */
const SNAP = toRad(5);
const MATCH = C.green;
const MIRROR = C.gold;

export default lesson((s) => {
  const sides = s.slider({ label: "n =", at: vec(-7.6, -4.3), width: 4, min: 3, max: 10, value: 5, step: 1 });
  const flipped = s.toggle("Flip it over");

  const unit = (): number => TAU / sides.value;
  /** How far `turn` is from the nearest multiple of 360°/n, and that multiple. */
  const nearest = (turn: number): { multiple: number; gap: number } => {
    const multiple = Math.round(turn / unit());
    return { multiple, gap: turn - multiple * unit() };
  };

  // Vertex 1 of the copy: dragging it round the circle turns the copy.
  const grip = s.point(CENTRE.x, CENTRE.y + RADIUS, {
    color: IMAGE,
    constrain: (p) => {
      const turn = angleOf(sub(p, CENTRE)) - TOP;
      const { multiple, gap } = nearest(turn);
      return polar(CENTRE, RADIUS, TOP + (Math.abs(gap) < SNAP ? multiple * unit() : turn));
    },
  });

  /** The copy's turn, counter-clockwise from where it started, in [0, 2π). */
  const turnNow = (): number => wrapAngle(angleOf(sub(grip, CENTRE)) - TOP);
  const matches = (): boolean => Math.abs(nearest(turnNow()).gap) < 1e-6;

  return {
    idea: {
      title: "The symmetries of a regular polygon",
      text: "A regular polygon with $n$ sides lands on its own outline under $n$ turns about its centre: its corners are spaced $\\frac{360^\\circ}{n}$ apart, as the marked angle shows, so each multiple of that angle carries corner 1 onto a corner, and the numbered copy turns green when it fits. Flipped over, the copy fits at the same turns with its numbers running the other way, because each of the $n$ dashed gold lines, through a corner or the middle of a side, is a mirror of the polygon. That makes $2n$ symmetries in all, and when $n$ is even the half-turn is one of them, a point symmetry.",
    },
    likes: [
      {
        title: "Putting the lid on a square box",
        text: "A square lid drops onto a square box in $4$ ways by turning it, a quarter-turn apart, one for each corner it could put over a chosen corner of the box. Turn the lid over and it still fits, in $4$ more ways, one for each of its $4$ mirror lines. A lid shaped like an equilateral triangle fits in $3$ ways by turning, but half a turn leaves its corners over the sides of the box, because $3$ is odd.",
      },
      {
        title: "Folding a paper snowflake",
        text: "To cut a six-pointed snowflake, you fold a paper circle into a thin wedge and cut a pattern into it once. Unfolded, the pattern appears $6$ times, spaced $60^\\circ$ apart round the centre, and each crease is a mirror line, so the snowflake turns onto itself in $6$ ways and has mirrors through every point and between every pair of points.",
      },
    ],
    uses: [
      {
        title: "Fitting a spanner on a nut",
        text: "Nuts and bolt heads are usually hexagons, so a spanner fits them in $6$ positions, $60^\\circ$ apart. In a tight space you only need room to swing the spanner $60^\\circ$: take it off and put it back on one corner further round, and it fits again. A $12$-point socket fits a hexagonal nut every $30^\\circ$, for even less room.",
        tags: ["machines", "trade-tricks"],
        image: {
          src: spannerSixtyTurnImage,
          caption: "An open-ended spanner on a hexagonal nut: the nut fits the jaws again every 60°, so in a tight space you only need room to swing it that far.",
          alt: "A spanner gripping two flats of a hexagonal nut, the hexagon traced in dashed gold, with gold lines from the centre along the handle and 60° round to mark the next fitting position.",
        },
      },
      {
        title: "Bolting on a car wheel",
        text: "Many car wheels are held on by $5$ bolts spaced evenly round a circle, $360^\\circ / 5 = 72^\\circ$ apart. So a wheel can go on in $5$ positions, turning it $72^\\circ$ at a time until the holes line up with the bolts. Since $5$ is odd, a half-turn of the wheel would put each hole opposite a gap between two bolts.",
        tags: ["travel", "machines"],
        image: {
          src: carWheelFiveBoltsImage,
          caption: "A car wheel held on by five bolts evenly spaced round a circle, 72° apart, so it fits on in five positions.",
          alt: "A wheel with a tyre, steel rim and five wheel nuts, a dashed gold regular pentagon through the nuts and a shaded wedge from the centre to two neighbouring nuts labelled 72°.",
        },
      },
      {
        title: "The shape of the 20p and 50p coins",
        text: "British 20p and 50p coins are seven-sided, with gently curved sides, and turn onto themselves in $7$ ways, every $360^\\circ / 7$. Because $7$ is odd, every corner sits opposite the middle of a side, and the curves are chosen so the coin is the same width measured across in any direction. That lets coin machines measure them by width, like a round coin.",
        tags: ["money"],
        image: {
          src: coinFiftyHeptagonImage,
          caption: "A 50p coin: seven curved sides that turn onto themselves every 360°/7, with each corner opposite the middle of a side so the coin is the same width every way across.",
          alt: "A silver seven-sided coin with curved sides; two dashed gold lines, each from a corner through the centre to the middle of the opposite side, are marked as equal.",
        },
      },
      {
        title: "Why snowflakes have six arms",
        text: "Water molecules in ice lock together in a lattice of hexagonal rings, and a snow crystal grows outward from that pattern, so its arms branch off $60^\\circ$ apart. A well-formed snowflake turns onto itself in $6$ ways and has $6$ mirror lines, like a regular hexagon. The six arms match so closely because each grows through the same air at the same moment, though each flake meets different air on its fall and so no two are quite alike.",
        tags: ["nature"],
        image: {
          src: snowflakeSixFoldImage,
          caption: "A snowflake: ice crystals grow on a hexagonal lattice, so a snowflake's six arms sit 60° apart like the corners of a regular hexagon.",
          alt: "A white six-armed snowflake with branching arms around a small blue hexagonal centre, its arm tips on a gold dashed regular hexagon, against a dark sky with faint flakes.",
        },
      },
    ],

    draw(g) {
      grip.set(grip); // a change of n moves the places where the copy clicks in
      const n = sides.value;
      const turn = turnNow();
      const fits = matches();
      const outline = regularPolygon(CENTRE, RADIUS, n, TOP);
      const sense = flipped.on ? -1 : 1;
      const corner = (i: number, r = RADIUS): Vec => polar(CENTRE, r, TOP + turn + sense * i * unit());
      const copy = Array.from({ length: n }, (_, i) => corner(i));
      const color = fits ? MATCH : IMAGE;

      for (const p of outline) g.segment(CENTRE, p, { color: C.faint, width: 1.5 });
      g.angle(outline[0], CENTRE, outline[1], {
        color: g.accent,
        fill: true,
        r: 34,
        label: `${fmt(360 / n)}°`,
        square: false,
        term: "unit",
      });
      for (let i = 0; i < n; i++) {
        const along = TOP + (i * Math.PI) / n;
        g.segment(polar(CENTRE, RADIUS + 0.6, along), polar(CENTRE, RADIUS + 0.6, along + Math.PI), {
          color: MIRROR,
          width: 1.5,
          dash: [7, 6],
        });
      }

      g.polygon(outline, { color: ORIGINAL, width: 5 });
      g.polygon(copy, { fill: tint(color, 0.22), color, width: 2.5 });
      copy.forEach((p, i) => {
        g.point(p, { color });
        g.label(corner(i, RADIUS - 0.5), String(i + 1), { color, bold: i === 0, size: 14 });
      });
      g.point(CENTRE, { color: C.dim });
      if (fits) g.label(CENTRE, "fits", { color: MATCH, bold: true, size: 18, dy: -22 });
    },

    readout() {
      const n = sides.value;
      const step = 360 / n;
      const turn = toDeg(turnNow());
      const even = n % 2 === 0;
      const which = Math.round(turn / step) % n; // a full turn is the same as none
      return [
        matches()
          ? { label: "The copy's turn", tex: `${fmt(which * step)}^\\circ = ${which} \\times ${fmt(step)}^\\circ`, tone: "good" }
          : { label: "The copy's turn: not a symmetry", tex: `${fmt(turn)}^\\circ`, tone: "warn" },
        { label: "Rotations, counting $0^\\circ$", tex: `n = ${n}` },
        { label: "Mirror lines", tex: `n = ${n}` },
        { label: "Symmetries in all", tex: `2n = ${2 * n}` },
        {
          label: even ? "Point symmetry: yes" : "Point symmetry: no",
          tex: `180^\\circ = ${fmt(n / 2)} \\times ${fmt(step)}^\\circ`,
          tone: even ? "good" : "warn",
        },
      ];
    },

    key() {
      const n = sides.value;
      return {
        label: "Smallest turn that fits",
        tex: `\\frac{360^\\circ}{${n}} = ${term("unit", `${fmt(360 / n)}^\\circ`)}`,
      };
    },
  };
});
