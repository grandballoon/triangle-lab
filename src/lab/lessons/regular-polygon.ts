// The anatomy of a regular n-gon: one centre, a circumradius R out to the
// vertices and an apothem r out to the sides. Radii and apothems cut it into
// 2n congruent right triangles with angle 180°/n at the centre, which relate
// the side l to r and R. The area these triangles give has a lesson of its
// own (regular-polygon-area).

import { C, tint } from "../draw.ts";
import { angleAt, angleOf, dist, fmt, inRing, mid, regularPolygon, sub, toDeg, vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import drumEuclideanRhythmImage from "../../images/drum-euclidean-rhythm.svg";
import octagonFrameMitreImage from "../../images/octagon-frame-mitre.svg";

const O = vec(0, 0.5);
const CIRCUM = C.blue;
const APOTHEM = C.green;
const HALF_SIDE = C.gold;
const THETA = C.pink;

export default lesson((s) => {
  const sides = s.slider({ label: "n =", at: vec(-7.4, -4.3), width: 4.5, min: 3, max: 12, value: 5, step: 1 });
  // One vertex sets the size and the tilt of the whole polygon.
  const A = s.point(O.x - 1.9, O.y + 2.5, { label: "A", constrain: inRing(O, 1.8, 3.4) });

  const figure = () => {
    const n = sides.value;
    const pts = regularPolygon(O, dist(O, A), n, angleOf(sub(A, O)));
    const X = mid(pts[0], pts[1]);
    return { n, pts, B: pts[1], X, R: dist(O, pts[0]), r: dist(O, X), side: dist(pts[0], pts[1]) };
  };

  return {
    idea: {
      title: "Apothem and circumradius",
      text: "A regular polygon has a centre $O$ the same distance $R$ from every vertex, its circumradius, and the same distance $r$ from every side, its apothem, which meets the side square on at its midpoint. The radii and apothems cut the polygon into $2n$ congruent right triangles like the shaded $OXA$, whose angles at $O$ share a full turn equally: $\\theta = \\tfrac{360^\\circ}{2n} = \\tfrac{180^\\circ}{n}$. Each has legs $r$ and $\\tfrac{l}{2}$, half a side, and hypotenuse $R$, so $\\tan\\theta = \\tfrac{l/2}{r}$ and $\\sin\\theta = \\tfrac{l/2}{R}$.",
    },

    likes: [
      {
        title: "Cutting a cake into equal slices",
        text: "Cut a round cake into $n$ equal slices from the centre and the cuts meet the edge at the corners of a regular $n$-gon. The centre of the cake is $O$, each cut is a circumradius $R$, and each slice's point is $\\tfrac{360^\\circ}{n}$. Halve a slice down its middle and you get one of the lesson's right triangles, with angle $\\tfrac{180^\\circ}{n}$ at $O$.",
      },
    ],

    uses: [
      {
        title: "Cutting mitres for an octagonal frame",
        text: "To make an eight-sided frame, each corner must be $\\tfrac{180^\\circ \\cdot 6}{8} = 135^\\circ$, so the frame turns through an exterior angle of $45^\\circ$ there, and each of the two pieces meeting at it is cut $22.5^\\circ$ off square. That is the angle set on the mitre saw; for any regular $n$-sided frame it is $\\tfrac{180^\\circ}{n}$.",
        tags: ["carpentry"],
        image: {
          src: octagonFrameMitreImage,
          caption: "An octagonal frame: each of the eight pieces is cut 22.5° off square, so two pieces meet in a 135° corner.",
          alt: "An eight-sided wooden mirror frame, one mitre joint marked with the 22.5° angle between the cut and a square cut.",
        },
      },
      {
        title: "Spreading beats round a bar",
        text: "Many traditional rhythms spread a few beats as evenly as possible round a repeating cycle, and in 2005 Godfried Toussaint showed that Euclid's algorithm generates them. Drawn on a circle, the $8$ pulses of a bar are the corners of a regular octagon, each $\\frac{360^\\circ}{8} = 45^\\circ$ round from the next. Three beats cannot sit $120^\\circ$ apart there, so the most even choice puts them on pulses $1$, $4$ and $7$, with gaps of $135^\\circ$, $135^\\circ$ and $90^\\circ$: the tresillo, heard all through Cuban music.",
        tags: ["music"],
        image: {
          src: drumEuclideanRhythmImage,
          caption: "A drum with the eight pulses of a bar round its head: three beats spread as evenly as the 45° steps allow make the tresillo.",
          alt: "A drum seen from above, a red rim around a cream head, with two drumsticks beside it. Eight dots sit evenly round a circle on the head; three of them are gold and joined by a dashed gold triangle.",
        },
      },
    ],

    draw(g) {
      const { n, pts, X, R, r } = figure();

      g.polygon(pts, { fill: "rgba(255, 255, 255, 0.05)" });
      g.circle(O, R, { color: tint(CIRCUM, 0.7), width: 2, dash: [7, 6] });
      g.circle(O, r, { color: tint(APOTHEM, 0.7), width: 2, dash: [7, 6] });
      for (let i = 0; i < n; i++) {
        g.segment(O, pts[i], { color: tint(CIRCUM, 0.5), width: 1.5 });
        g.segment(O, mid(pts[i], pts[(i + 1) % n]), { color: tint(APOTHEM, 0.5), width: 1.5 });
      }
      g.polygon([O, X, A], { fill: tint(THETA, 0.22), stroke: null });
      g.angle(X, O, A, { color: THETA, r: 34, label: "θ", square: false, term: "theta" });

      g.segment(O, A, { color: CIRCUM });
      g.along(A, O, "R", { color: CIRCUM });
      g.segment(O, X, { color: APOTHEM });
      g.along(O, X, "r", { color: APOTHEM });
      g.angle(O, X, A, { color: APOTHEM, r: 16, width: 2 });
      g.segment(X, A, { color: HALF_SIDE, width: 4.5 });
      g.along(X, A, "l/2", { color: HALF_SIDE });
      g.point(X, { label: "X" });
      g.point(O, { label: "O" });
    },

    readout() {
      const { n, R, r, side } = figure();
      const theta = Math.PI / n;
      const half = side / 2;
      return [
        {
          label: "Apothem",
          tex: `\\frac{l/2}{r} = \\frac{${fmt(half, 2)}}{${fmt(r, 2)}} = ${fmt(half / r, 3)} = \\tan\\theta`,
          tone: Math.abs(half / r - Math.tan(theta)) < 1e-6 ? "good" : "warn",
        },
        {
          label: "Circumradius",
          tex: `\\frac{l/2}{R} = \\frac{${fmt(half, 2)}}{${fmt(R, 2)}} = ${fmt(half / R, 3)} = \\sin\\theta`,
          tone: Math.abs(half / R - Math.sin(theta)) < 1e-6 ? "good" : "warn",
        },
      ];
    },

    key() {
      const { n, pts, X } = figure();
      return {
        label: "Angle at O",
        tex: `\\theta = \\frac{180^\\circ}{${n}} = ${term("theta", `${fmt(toDeg(angleAt(X, O, pts[0])))}^\\circ`)}`,
      };
    },
  };
});
