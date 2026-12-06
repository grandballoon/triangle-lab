// The power of a point, in one picture. P can be anywhere — inside, on or
// outside the circle — and A spins a line through it. The product PA·PB never
// depends on the line: it is always |d² − r²|, where d is the distance from P
// to the centre. The line through the centre shows which constant it is, and
// one special line (the tangent outside, the halved chord inside) shows it as
// a perfect square. The finished figure draws the spun line, the line through
// the centre and the special line together.

import { C } from "../draw.ts";
import {
  add,
  dist,
  dot,
  fmt,
  inBox,
  normalize,
  onCircle,
  perp,
  polar,
  scale,
  sub,
  toRad,
  vec,
  type Vec,
} from "../geo.ts";
import { farArc, nameOutside } from "../kit/circle-angles.ts";
import { lesson, term, type Readout } from "../scene.ts";
import pipeWaterChordImage from "../../images/pipe-water-chord.svg";
import vanArchImage from "../../images/van-arch.svg";

const O = vec(0.4, 0.1);
const R = 2.9;
// Within this distance of the circle, P counts as being on it.
const ON_CIRCLE = 0.04;

const FIRST = C.gold; // PA
const SECOND = C.blue; // PB
const CENTRAL = C.violet;
const SPECIAL = C.green;

export default lesson((s) => {
  const P = s.point(1.6, 0.9, { label: "P", constrain: inBox(-7.5, 7.5, -4.6, 4.6) });
  const a0 = polar(O, R, toRad(155));
  const A = s.point(a0.x, a0.y, { color: FIRST, constrain: onCircle(O, R) });

  const measure = () => {
    // The line through A toward P meets the circle again at B (at A itself if it is tangent).
    const u = normalize(sub(P, A));
    const B = sub(A, scale(u, 2 * dot(sub(A, O), u)));
    const d = dist(P, O);
    const out: Vec = d < 1e-9 ? vec(1, 0) : normalize(sub(P, O));
    return {
      u,
      B,
      d,
      out,
      pa: dist(P, A),
      pb: dist(P, B),
      // Distances from P along the line through the centre.
      pm: Math.abs(d - R),
      pn: d + R,
      power: d * d - R * R,
      where: Math.abs(d - R) < ON_CIRCLE ? "on" : d < R ? "inside" : "outside",
    };
  };

  return {
    idea: {
      title: "The power of a point",
      text: "Wherever $P$ is, inside, on or outside the circle, every line through it gives the same product $PA \\cdot PB$, however it is turned. Two crossing chords, or two secants from outside, have equal products, so each line agrees with the dashed line through the centre, which meets the circle at $M$ and $N$. Along it the distances are $|d - r|$ and $d + r$, with $d = OP$, so the product is always $|d^2 - r^2|$. The green line shows it as a square: outside, the tangent has $PT^2 = d^2 - r^2$; inside, the chord square to $OP$ is halved at $P$, and its half $h$ has $h^2 = r^2 - d^2$.",
    },

    draw(g) {
      const m = measure();
      const { B } = m;

      g.circle(O, R, { color: C.dim, width: 2 });
      const M = add(O, scale(m.out, R));
      const N = sub(O, scale(m.out, R));
      g.line(N, M, { color: CENTRAL, width: 1.5, dash: [7, 6] });
      g.point(M, { color: CENTRAL });
      g.point(N, { color: CENTRAL });
      nameOutside(g, O, M, "M", { color: CENTRAL, push: 18 });
      nameOutside(g, O, N, "N", { color: CENTRAL, push: 18 });
      if (m.where === "outside") {
        const T = polar(O, R, farArc(P, O, R).from);
        g.segment(P, T, { color: SPECIAL });
        g.segment(O, T, { color: SPECIAL, width: 1.5 });
        g.angle(O, T, P, { color: SPECIAL, r: 16 });
        g.point(T, { color: SPECIAL });
        nameOutside(g, O, T, "T", { color: SPECIAL, push: 18 });
      }
      if (m.where === "inside") {
        const half = scale(perp(m.out), Math.sqrt(Math.max(0, -m.power)));
        g.segment(sub(P, half), add(P, half), { color: SPECIAL });
        g.ticks(P, add(P, half), 2, { color: SPECIAL });
        g.ticks(P, sub(P, half), 2, { color: SPECIAL });
        g.along(P, add(P, half), "h", { color: SPECIAL });
      }

      if (m.pa > 1e-6) g.line(A, add(A, m.u), { color: C.dim, width: 1.5 });
      g.segment(P, B, { color: SECOND, width: 5, term: "power" });
      g.segment(P, A, { color: FIRST, width: 5, term: "power" });
      g.along(P, A, fmt(m.pa), { color: FIRST });
      g.along(P, B, fmt(m.pb), { color: SECOND, offset: -16 });

      g.point(O, { color: C.ink, label: "O" });
      g.point(B, { color: SECOND });
      nameOutside(g, O, B, "B", { color: SECOND, push: 18 });
      nameOutside(g, O, A, "A", { color: FIRST });
    },

    readout() {
      const m = measure();
      const rows: Readout[] = [
        {
          label: "Along the line through A",
          tex: `PA \\cdot PB = (${fmt(m.pa, 2)})(${fmt(m.pb, 2)}) = ${fmt(m.pa * m.pb, 2)}`,
          tone: "good",
        },
        {
          label: "Along the line through the centre",
          tex: `PM \\cdot PN = (${fmt(m.pm, 2)})(${fmt(m.pn, 2)}) = ${fmt(m.pm * m.pn, 2)}`,
          tone: "good",
        },
        {
          label: "Where P is",
          tex: `d = ${fmt(m.d, 2)},\\ r = ${fmt(R, 2)}:\\ \\text{${m.where === "on" ? "on the circle" : m.where}}`,
        },
      ];
      if (m.where !== "on") {
        const root = Math.sqrt(Math.abs(m.power));
        rows.push(
          m.where === "outside"
            ? { label: "Tangent from P", tex: `PT^2 = (${fmt(root, 2)})^2 = ${fmt(root * root, 2)}`, tone: "good" }
            : {
                label: "Half of the shortest chord",
                tex: `h^2 = (${fmt(root, 2)})^2 = ${fmt(root * root, 2)}`,
                tone: "good",
              },
        );
      }
      return rows;
    },

    key() {
      const m = measure();
      return {
        label: "The power of P",
        tex: `PA \\cdot PB = |d^2 - r^2| = ${term("power", fmt(Math.abs(m.power), 2))}`,
        tone: "good",
      };
    },

    likes: [
      {
        title: "Turning a ruler on a pin",
        text: "Pin a ruler at $P$ over a round plate and turn it. Along the ruler the plate's edge is at $A$ and at $B$, and as one distance from the pin shrinks, the other grows just enough to keep $PA \\cdot PB$ the same. Move the pin and the constant changes: zero with the pin on the rim, and larger the further the pin moves from the rim, inwards or outwards.",
      },
      {
        title: "Reading a contour map",
        text: "Every spot on a hill has one height, whichever path you took to get there. The power of a point is like that: one number belongs to $P$, whichever line you measure it along. Points the same distance from the centre have the same power, so the circles round $O$ are its contour lines, with the circle itself at zero.",
      },
    ],

    uses: [
      {
        title: "Water in a round pipe",
        text: "A drain pipe 1 m across has water lying in it, and the water's surface is 80 cm wide. The surface is a chord, halved by the upright line through the centre, so with $r = 50$ cm, $40^2 = 50^2 - d^2$ and the surface is $d = 30$ cm from the centre. The water is 20 cm deep, or 80 cm if the pipe is more than half full.",
        tags: ["plumbing"],
        image: {
          src: pipeWaterChordImage,
          caption: "Water in a round pipe: its 80 cm surface is a chord halved by the upright line through the centre, 30 cm below it.",
          alt: "A cross-section of a pipe with water in the bottom, a dashed right triangle from the centre with legs 30 and 40 and a 50 radius to the water's edge.",
        },
      },
      {
        title: "Clearance in a round-topped tunnel",
        text: "A van 2 m wide drives down the middle of a semicircular tunnel of radius 3 m. Each side of the van is $d = 1$ m from the centre of the floor, and the halved chord straight up from there has $h^2 = r^2 - d^2 = 9 - 1 = 8$. So the roof is about 2.83 m above the van's sides, and the van must be lower than that to pass.",
        tags: ["travel", "building"],
        image: {
          src: vanArchImage,
          caption: "A van in a semicircular tunnel: the height of the roof above the van's side squares to the product of the two parts of the floor it cuts.",
          alt: "A van inside a semicircular tunnel, with a dashed right triangle inscribed in the semicircle and a dashed upright from the floor through the van's side to the roof.",
        },
      },
    ],
  };
});
