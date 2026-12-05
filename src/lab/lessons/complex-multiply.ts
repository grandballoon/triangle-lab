// Multiplying complex numbers. Term by term with i² = −1 gives the product;
// on the plane, the product's length is the lengths multiplied and its angle
// from the real axis is the two angles added. The finished figure shows z, w
// and zw with an arc for each angle, the gold one turning through both.

import { C } from "../draw.ts";
import { angleOf, both, fmt, inBox, polar, snapToGrid, toDeg, TAU } from "../geo.ts";
import { cx, plane, size, texCx, texFactor, texTerm, textCx, times, vector } from "../kit/complex.ts";
import { lesson, term } from "../scene.ts";
import spriteRotationImage from "../../images/sprite-rotation.svg";
import starTrailsPoleImage from "../../images/star-trails-hourly.svg";

const Z = C.cyan;
const W = C.pink;
const PRODUCT = C.gold;
const O = { x: 0, y: 0 };

/** Angle from the positive real axis, from 0 up to a full turn. */
const turn = (v: { x: number; y: number }): number => ((angleOf(v) % TAU) + TAU) % TAU;

export default lesson((s) => {
  const keep = both(snapToGrid(0.5), inBox(-3, 3, -3, 3));
  const z = s.point(2, 1, { label: "z", color: Z, constrain: keep });
  const w = s.point(1, 1, { label: "w", color: W, constrain: keep });

  const values = () => {
    const zz = cx(z.x, z.y);
    const ww = cx(w.x, w.y);
    return { zz, ww, p: times(zz, ww), both: size(zz) > 1e-9 && size(ww) > 1e-9 };
  };

  return {
    idea: {
      title: "Lengths multiply, angles add",
      text: "Multiplying term by term and using $i^2 = -1$ gives $(a + bi)(c + di) = (ac - bd) + (ad + bc)i$. On the plane the product does two things at once: the length of $zw$ is the length of $z$ times the length of $w$, and its angle from the real axis, the gold arc, is $z$'s angle plus $w$'s. With $w = 1 + i$ the product is $z$ turned $45^\\circ$ and stretched by $\\sqrt2$.",
    },

    draw(g) {
      plane(g);
      const { zz, ww, p, both: nonzero } = values();
      if (size(zz) > 1e-9) g.arc(O, 0.9, 0, turn(zz), { color: Z, width: 2.5 });
      if (size(ww) > 1e-9) g.arc(O, 1.3, 0, turn(ww), { color: W, width: 2.5 });
      if (nonzero) {
        const [a, b] = [turn(zz), turn(ww)];
        g.arc(O, 1.7, a, a + b, { color: W, width: 2.5, dash: [4, 4] });
        g.arc(O, 2.1, 0, a + b, { color: PRODUCT, width: 2.5, term: "angle" });
      }
      // The handles already name z and w; their values would crowd the angles.
      vector(g, zz, { color: Z });
      vector(g, ww, { color: W });
      vector(g, p, { color: PRODUCT, label: `zw = ${textCx(p)}`, term: "product" });
      if (nonzero) g.label(polar(O, 2.1, turn(zz) + turn(ww)), "θ", { color: PRODUCT, size: 14, bold: true, dx: -10, align: "right" });
    },

    readout() {
      const { zz, ww, p } = values();
      const [a, b, c, d] = [z.x, z.y, w.x, w.y];
      return [
        {
          label: "Term by term",
          tex: `${texFactor(zz)}${texFactor(ww)} = (${texTerm(a)} \\cdot ${texTerm(c)} - ${texTerm(b)} \\cdot ${texTerm(d)}) + (${texTerm(a)} \\cdot ${texTerm(d)} + ${texTerm(b)} \\cdot ${texTerm(c)})i = ${texCx(p)}`,
        },
        {
          label: "Lengths",
          tex: `|z| \\cdot |w| = ${fmt(size(zz), 3)} \\times ${fmt(size(ww), 3)} = ${term("product", fmt(size(zz) * size(ww), 3))} = |zw|`,
          tone: "good",
        },
      ];
    },

    key() {
      const { zz, ww } = values();
      const sum = toDeg(turn(zz) + turn(ww));
      return {
        label: "Angle of zw",
        tex: `\\theta = ${fmt(toDeg(turn(zz)), 1)}^\\circ + ${fmt(toDeg(turn(ww)), 1)}^\\circ = ${term("angle", `${fmt(sum, 1)}^\\circ`)}`,
        tone: "good",
      };
    },

    likes: [
      {
        title: "A photocopier's zoom and a turntable",
        text: "Set a copier to 200% and a picture doubles in size but keeps its direction; put it on a turntable and it turns but keeps its size. Multiplying by a complex number does both at once: a zoom by its length and a turn by its angle. Doing two in a row multiplies the zooms and adds the turns.",
      },
      {
        title: "Gears in a row",
        text: "Two gear pairs in a row multiply their speed ratios, and two dials turned one after the other add their angles. A complex number carries a ratio and an angle together, so one multiplication tracks both.",
      },
    ],

    uses: [
      {
        title: "Turning a sprite",
        text: "A 2D game can turn a shape about the origin by multiplying each of its points, written $x + yi$, by one fixed complex number of length 1. Multiplying by $i$ gives $-y + xi$, a quarter turn; multiplying by $\\frac{\\sqrt2}{2} + \\frac{\\sqrt2}{2}i$ turns it $45^\\circ$. Turning twice is one multiplication by the product, so the turns are easy to combine.",
        tags: ["game-design", "computing"],
        image: {
          src: spriteRotationImage,
          caption: "Multiplying every point of a sprite by i turns it a quarter turn about the origin: x + yi becomes −y + xi.",
          alt: "A small rocket shape on a grid and the same shape turned 90° counter-clockwise about the origin, with a gold arc arrow marked ×i.",
        },
      },
      {
        title: "Stars round the pole",
        text: "As the Earth spins, the stars seem to wheel round the celestial pole at about $15^\\circ$ an hour. Put the pole at 0 and each star's position after one hour is its position times one fixed number $u$ of length 1 and angle $15^\\circ$. After a day of about 24 hours, $u^{24}$ has angle $360^\\circ$, so the stars come back round.",
        tags: ["astronomy"],
        image: {
          src: starTrailsPoleImage,
          caption: "Stars wheel about the celestial pole about 15° an hour; each hour's turn is one multiplication by the same unit complex number.",
          alt: "Concentric star-trail arcs around a pole star above a dark horizon with a few trees, one arc's angle marked 15° by two gold dashed lines.",
        },
      },
    ],
  };
});
