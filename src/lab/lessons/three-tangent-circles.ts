// Three circles in a huddle. Centres A, B and C are dragged freely, and each
// circle's radius is whatever makes every pair touch from outside. Each side
// of the triangle of centres is two radii meeting at a point of contact, so
// the sides fix all three radii: r_A = (AB + AC − BC) / 2.

import { C } from "../draw.ts";
import { add, dist, dot, fmt, inBox, len, lerp, normalize, perp, project, scale, sub, vec, type Constraint, type Vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import threeShrubsTouchingImage from "../../images/three-shrubs-touching.svg";

const APART = 1; // A and B never come closer than this
const CLEAR = 1; // C stays this far from line AB, so the triangle of centres is real
const LOW = inBox(-5, 5, -2.6, 0.4);
const HIGH = inBox(-4, 4, 2, 3.4);

const COLOR_A = C.gold;
const COLOR_B = C.blue;
const COLOR_C = C.pink;

/** In the lower box, and at least APART from `other`. */
const awayFrom =
  (other: Vec): Constraint =>
  (p) => {
    const q = LOW(p);
    const away = sub(q, other);
    const d = len(away);
    const dir = d < 1e-9 ? vec(1, 0) : scale(away, 1 / d);
    return add(other, scale(dir, Math.max(d, APART)));
  };

export default lesson((s) => {
  const A = s.point(-2.8, -1.2, { label: "A", color: COLOR_A });
  const B = s.point(2.4, -0.8, { label: "B", color: COLOR_B });
  A.constrain = awayFrom(B);
  B.constrain = awayFrom(A);
  const K = s.point(0.3, 2.6, { label: "C", color: COLOR_C, constrain: HIGH });

  /** Keep C off line AB, so the three centres make a real triangle. */
  const settle = (): void => {
    const foot = project(K, A, B);
    if (dist(K, foot) < CLEAR) {
      const n = normalize(perp(sub(B, A)));
      const lean = dot(n, sub(K, foot)) || n.y; // on the line itself, go upward
      const at = add(foot, scale(n, lean < 0 ? -CLEAR : CLEAR));
      K.x = at.x;
      K.y = at.y;
    }
  };

  /** The sides of the triangle of centres, and the radii that make the circles touch in pairs. */
  const figure = () => {
    settle();
    const ab = dist(A, B);
    const ac = dist(A, K);
    const bc = dist(B, K);
    return { ab, ac, bc, a: (ab + ac - bc) / 2, b: (ab + bc - ac) / 2, c: (ac + bc - ab) / 2 };
  };

  return {
    idea: {
      title: "Three circles in a huddle",
      text: "When three circles each touch the other two from outside, the triangle of their centres fixes all three radii. Each side is two radii meeting at a point of contact: $AB = r_A + r_B$, $AC = r_A + r_C$ and $BC = r_B + r_C$. Adding the first two and taking away the third leaves only $2r_A$, so $r_A = \\tfrac12(AB + AC - BC)$, and the same for the other two.",
    },

    likes: [
      {
        title: "Three plates pushed together",
        text: "Push three round plates together so each touches the other two. The gap between any two centres is the sum of their radii, so once those three gaps are fixed so are the sizes: you cannot swap in a bigger plate without pushing the others apart.",
      },
    ],

    uses: [
      {
        title: "Planting three shrubs to just touch",
        text: "A gardener has three planting holes $1.0$, $1.2$ and $1.4$ metres apart and wants three shrubs that will just touch one another when grown. The spreads are forced: the shrub between the two shorter gaps needs a grown radius of $\\tfrac12(1.0 + 1.2 - 1.4) = 0.4$ metres, and the other two need $0.6$ and $0.8$ metres. Picking shrubs that spread $0.8$, $1.2$ and $1.6$ metres across fills the bed with no crowding and no bare ground between them.",
        tags: ["gardening"],
        image: {
          src: threeShrubsTouchingImage,
          caption: "Three shrubs of different spreads just touch when grown, and the triangle joining their planting holes has sides equal to the sums of their radii.",
          alt: "A bed of brown soil seen from above holding three round green shrubs of different sizes, each touching the other two, with a dashed gold triangle joining their gold centre dots.",
        },
      },
    ],

    draw(g) {
      const fit = figure();
      g.circle(A, fit.a, { color: COLOR_A });
      g.circle(B, fit.b, { color: COLOR_B });
      g.circle(K, fit.c, { color: COLOR_C });

      // Each side of the triangle of centres is two radii meeting at a point of contact.
      const sides: [Vec, Vec, number, string, string, string, string][] = [
        [A, B, fit.a, COLOR_A, COLOR_B, "ra", "rb"],
        [B, K, fit.b, COLOR_B, COLOR_C, "rb", "rc"],
        [K, A, fit.c, COLOR_C, COLOR_A, "rc", "ra"],
      ];
      for (const [p, q, fromP, colorP, colorQ, termP, termQ] of sides) {
        const contact = lerp(p, q, fromP / dist(p, q));
        g.segment(p, contact, { color: colorP, width: 4, term: termP });
        g.segment(contact, q, { color: colorQ, width: 4, term: termQ });
        g.point(contact);
        g.along(p, contact, fmt(fromP, 2), { color: colorP });
        g.along(contact, q, fmt(dist(p, q) - fromP, 2), { color: colorQ });
      }
    },

    readout() {
      const fit = figure();
      const r = (id: string, v: number): string => term(id, fmt(v, 2));
      return [
        { tex: `AB = r_A + r_B = ${r("ra", fit.a)} + ${r("rb", fit.b)} = ${fmt(fit.ab, 2)}` },
        { tex: `AC = r_A + r_C = ${r("ra", fit.a)} + ${r("rc", fit.c)} = ${fmt(fit.ac, 2)}` },
        { tex: `BC = r_B + r_C = ${r("rb", fit.b)} + ${r("rc", fit.c)} = ${fmt(fit.bc, 2)}` },
      ];
    },

    key() {
      const fit = figure();
      return {
        label: "Radius of circle A",
        tex: `r_A = \\tfrac12(${fmt(fit.ab, 2)} + ${fmt(fit.ac, 2)} - ${fmt(fit.bc, 2)}) = ${term("ra", fmt(fit.a, 2))}`,
        tone: "good",
      };
    },
  };
});
