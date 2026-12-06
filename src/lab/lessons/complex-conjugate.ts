// The conjugate. a − bi is z mirrored in the real axis, and z times its
// conjugate is a² + b², a real number: by Pythagoras, the square of z's
// length. The finished figure shows z, its mirror image, and the right
// triangle whose legs are z's parts.

import { C, tint } from "../draw.ts";
import { both, fmt, inBox, snapToGrid } from "../geo.ts";
import { conj, cx, norm, plane, size, texCx, texFactor, texTerm, textCx, vector } from "../kit/complex.ts";
import { lesson, term } from "../scene.ts";
import spriteFlipImage from "../../images/sprite-flip.svg";

const Z = C.cyan;
const BAR = C.violet;
const RESULT = C.gold;

export default lesson((s) => {
  const z = s.point(3, 2, { label: "z", color: Z, constrain: both(snapToGrid(1), inBox(-6, 6, -4, 4)) });

  return {
    idea: {
      title: "The conjugate",
      text: "The conjugate of $z = a + bi$ is $\\bar{z} = a - bi$, the same real part and the opposite imaginary part: $z$ reflected in the real axis. Multiplying the two, $(a + bi)(a - bi) = a^2 - b^2 i^2 = a^2 + b^2$, the imaginary parts cancel and a real number is left. By Pythagoras in the gold triangle it is the square of the arrow's length, so $z\\bar{z} = |z|^2$.",
    },

    draw(g) {
      plane(g);
      const zz = cx(z.x, z.y);
      const bar = conj(zz);
      g.segment(zz, bar, { color: C.faint, width: 1.5, dash: [4, 5] });
      if (size(zz) > 1e-9 && z.x !== 0 && z.y !== 0) {
        g.polygon([cx(0, 0), cx(z.x, 0), zz], { color: RESULT, fill: tint(RESULT, 0.12), width: 1.5, term: "norm" });
        g.label(cx(z.x / 2, 0), String(Math.abs(z.x)), { color: RESULT, size: 14, bold: true, dy: z.y >= 0 ? -16 : 12 });
        g.label(cx(z.x, z.y / 2), String(Math.abs(z.y)), { color: RESULT, size: 14, bold: true, dx: z.x >= 0 ? 12 : -12, align: z.x >= 0 ? "left" : "right" });
      }
      vector(g, zz, { color: Z, label: `z = ${textCx(zz)}`, term: "length" });
      vector(g, bar, { color: BAR, label: `z̄ = ${textCx(bar)}` });
    },

    readout() {
      const zz = cx(z.x, z.y);
      return [
        { label: "Conjugate", tex: `z = ${texCx(zz)},\\quad \\bar{z} = ${texCx(conj(zz))}` },
        { label: "Length", tex: `|z| = \\sqrt{${norm(zz)}} \\approx ${term("length", fmt(size(zz), 3))}` },
      ];
    },

    key() {
      const zz = cx(z.x, z.y);
      const shown = z.x !== 0 && z.y !== 0;
      const value = shown ? term("norm", String(norm(zz))) : String(norm(zz));
      return {
        label: "Times its conjugate",
        tex: `z \\bar{z} = ${texFactor(zz)}${texFactor(conj(zz))} = ${texTerm(z.x)}^2 + ${texTerm(z.y)}^2 = ${value}`,
        tone: "good",
      };
    },

    likes: [
      {
        title: "A reflection in still water",
        text: "A tree on the bank and its reflection in a pond are the same distance across and the same distance from the waterline, one up and one down. The conjugate is that reflection with the real axis as the waterline. The tree and its reflection together make a shape that is symmetric about the water, just as $z + \\bar{z}$ is real.",
      },
      {
        title: "Difference of two squares",
        text: "$(x + y)(x - y) = x^2 - y^2$ is the old trick for turning a product into something simpler. With $y = bi$, $y^2 = -b^2$, so the minus becomes a plus: $(a + bi)(a - bi) = a^2 + b^2$. The conjugate is that trick, put to work on complex numbers.",
      },
    ],

    uses: [
      {
        title: "Flipping a sprite",
        text: "Write each point of a game sprite as $x + yi$, and taking the conjugate of every point flips the sprite over the horizontal axis: $x + yi$ becomes $x - yi$. Flipping twice gives back the original, since $\\bar{\\bar{z}} = z$. A flip followed by a quarter turn is another reflection, in a slanted line.",
        tags: ["game-design"],
        image: {
          src: spriteFlipImage,
          caption: "Taking the conjugate of every point flips a sprite across the real axis: x + yi becomes x − yi.",
          alt: "A small pennant flag above a horizontal axis and its mirror image below it, gold dashed lines joining the matching corners.",
        },
      },
    ],
  };
});
