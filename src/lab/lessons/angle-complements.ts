// Complements and supplements. A ray OP swings above a straight line through
// O, with the upright OB standing square on it. The angle α from OA to OP is
// filled up to the right angle by its complement and up to the straight line
// by its supplement, both drawn at once; past 90° only the supplement is left.

import { C } from "../draw.ts";
import { angleOf, clamp, fmt, polar, sub, toDeg, toRad, vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import pictureFrameMitreImage from "../../images/picture-frame-mitre.svg";

const O = vec(0, -2.4);
const REACH = 4.2;
const A = polar(O, REACH + 1.2, 0);
const A2 = polar(O, REACH + 1.2, Math.PI);
const B = polar(O, REACH, Math.PI / 2);
const MIN_DEG = 4;
const MAX_DEG = 176;

const ALPHA = C.gold;
const COMPLEMENT = C.pink;
const SUPPLEMENT = C.blue;

/** A degree value in a formula, linked to the figure's mark for `id`. */
const deg = (id: string, value: number): string => term(id, `${fmt(value)}^\\circ`);

/** The angle's name as a formula term, linked to its mark on the figure. */
const T = { alpha: term("alpha", "\\alpha") };

export default lesson((s) => {
  const start = polar(O, REACH, toRad(52));
  const P = s.point(start.x, start.y, {
    label: "P",
    constrain: (p) => {
      const a = toDeg(angleOf(sub(p, O)));
      // Below the line, swing to whichever end is nearer.
      const up = a >= 0 ? a : a < -90 ? MAX_DEG : MIN_DEG;
      return polar(O, REACH, toRad(clamp(up, MIN_DEG, MAX_DEG)));
    },
  });

  const alpha = (): number => toDeg(angleOf(sub(P, O)));

  return {
    idea: {
      title: "Complements and supplements",
      text: "Two angles are complementary when together they make a right angle, $90^\\circ$, and supplementary when together they make a straight angle, $180^\\circ$. The pink angle fills $\\alpha$ up to the upright $OB$, so it is the complement of $\\alpha$, $90^\\circ - \\alpha$; the blue angle fills it up to the straight line $AA'$, so it is the supplement, $180^\\circ - \\alpha$. Only an acute angle has a complement, while every angle under $180^\\circ$ has a supplement.",
    },

    likes: [
      {
        title: "A ladder in a corner",
        text: "A ladder leaning against a wall makes one angle with the floor and another with the wall, and together they fill the square corner between floor and wall. Pull the foot out and the angle with the floor shrinks by exactly as much as the angle with the wall grows: the two are complements.",
      },
      {
        title: "A slice from half a pizza",
        text: "Cut a slice from a half pizza, straight edge down. The slice's point and what is left of the half meet along the straight edge and fill it, so their angles add up to $180^\\circ$: each is the supplement of the other, however wide the slice.",
      },
    ],

    uses: [
      {
        title: "Cutting a picture frame",
        text: "The corner of a picture frame is a right angle made from two mitred pieces, so the two cut angles must be complementary. For an ordinary frame each piece is cut at $45^\\circ$, and if one were cut at $40^\\circ$ the other would need $50^\\circ$ to close the corner.",
        tags: ["carpentry", "home"],
        image: {
          src: pictureFrameMitreImage,
          caption: "A mitred picture frame: the two cuts at each corner add up to the 90° corner, so for an ordinary frame each is 45°.",
          alt: "A wooden picture frame around a landscape, with a dashed gold line along one mitred corner joint and its 45° angles marked.",
        },
      },
    ],

    draw(g) {
      const a = alpha();

      g.line(A2, A, { color: C.ink });
      g.ray(O, B, { color: C.dim, width: 2, dash: [6, 6] });
      g.ray(O, P, { color: C.ink });
      g.angle(A, O, B, { color: C.dim, r: 18, width: 2 });

      g.angle(P, O, A2, { color: SUPPLEMENT, fill: true, r: 92, label: true, term: "supplement" });
      if (a < 90) g.angle(P, O, B, { color: COMPLEMENT, fill: true, r: 66, label: true, term: "complement" });
      g.angle(A, O, P, { color: ALPHA, fill: true, r: 44, label: "α", term: "alpha" });

      g.point(O, { label: "O" });
      g.point(A, { label: "A", color: C.dim });
      g.point(A2, { label: "A′", color: C.dim });
      g.point(B, { label: "B", color: C.dim });
    },

    readout() {
      const a = alpha();
      return [
        { label: "The angle", tex: `${T.alpha} = ${deg("alpha", a)}` },
        a < 90
          ? { label: "Its complement", tex: `90^\\circ - ${T.alpha} = ${deg("complement", 90 - a)}` }
          : { label: "Its complement", tex: "\\text{none: } \\alpha \\text{ is not acute}", tone: "dim" },
        { label: "Its supplement", tex: `180^\\circ - ${T.alpha} = ${deg("supplement", 180 - a)}` },
      ];
    },
  };
});
