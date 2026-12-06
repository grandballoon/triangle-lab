// The unit circle: the tip of a radius of length 1, turned θ from the
// positive x-axis, is the point (cos θ, sin θ), for every angle, not only
// those under 90°. The finished figure shows the radius with the right
// triangle under it, its width and height signed as coordinates, and the
// signs of (cos θ, sin θ) in each quarter of the turn, the quarter the
// radius is in lit.
//
// The angle and its ratios come from the pure kit/unit-circle.ts.

import { C, tint, type Draw } from "../draw.ts";
import { fmt, onCircle, polar, toDeg, toRad, vec, type Vec } from "../geo.ts";
import { angleFrom, quadrantOf, ratiosOf, signOf } from "../kit/unit-circle.ts";
import { lesson, term } from "../scene.ts";
import gameAimUnitCircleImage from "../../images/game-aim-unit-circle.svg";
import headingEastNorthSplitImage from "../../images/heading-east-north-split.svg";

const CENTER = vec(0, -0.3);
const R = 3.2; // stage units in the length called 1

const SIN = C.gold;
const COS = C.blue;
const ANGLE = C.pink;

export default lesson((s) => {
  const start = polar(CENTER, R, toRad(130));
  const P = s.point(start.x, start.y, { color: C.ink, constrain: onCircle(CENTER, R) });

  const theta = (): number => angleFrom(CENTER, P);

  return {
    idea: {
      title: "The unit circle",
      text: "On a circle of radius $1$, the tip of a radius turned $\\theta$ from the positive $x$-axis is the point $(\\cos\\theta, \\sin\\theta)$: the width of the right triangle under it is $\\cos\\theta$ and its height is $\\sin\\theta$. Read as coordinates, with signs, they give every angle a sine and a cosine, not only those under $90^\\circ$: left of the centre $\\cos\\theta$ is negative, and below it $\\sin\\theta$ is. Each quarter of the turn has its own pair of signs, marked round the circle, with the quarter the radius is in lit.",
    },

    likes: [
      {
        title: "Directions on a street grid",
        text: "Walk $1$ kilometre in a straight line from home and note how far east and how far north you ended up. Heading north-east, both are positive; heading north-west, the east part is negative, because you went west. Those two signed numbers are $\\cos\\theta$ and $\\sin\\theta$ of your heading.",
      },
    ],

    uses: [
      {
        title: "Aiming in a game",
        text: "A game turns a character's aim, an angle $\\theta$, into a step of length $1$ by moving $\\cos\\theta$ across and $\\sin\\theta$ up. Aiming up and to the left at $135^\\circ$ gives $(\\cos 135^\\circ, \\sin 135^\\circ) \\approx (-0.71, 0.71)$: the negative cosine is what sends the shot left, with no special case for each direction.",
        tags: ["game-design"],
        image: {
          src: gameAimUnitCircleImage,
          caption: "Aiming at 135° moves a step of length 1 by cos 135° ≈ −0.71 across and sin 135° ≈ 0.71 up, so the negative cosine sends the shot left.",
          alt: "A green game character at the centre of a dashed circle aiming up and left at 135°, with gold dashed lines for the cosine across and the sine up.",
        },
      },
      {
        title: "Splitting a heading into east and north",
        text: "A navigator turns a course of $10$ nautical miles on a heading into how far east and how far north the boat moves, $10\\cos\\theta$ and $10\\sin\\theta$ with $\\theta$ measured from east. A course at $200^\\circ$ gives about $-9.4$ east and $-3.4$ north: the signs say the boat ends up west and south of where it started.",
        tags: ["navigation"],
        image: {
          src: headingEastNorthSplitImage,
          caption: "A 10 nautical mile course at 200° splits into about 9.4 west and 3.4 south, the signs of 10 cos θ and 10 sin θ.",
          alt: "A course arrow from a start point down and left to a sailing boat, with gold dashed legs labelled 9.4 west and 3.4 south, an arc marked 200°, and arrows for north and east.",
        },
      },
    ],

    draw(g) {
      const t = theta();
      const { sin, cos } = ratiosOf(t);
      const tip = polar(CENTER, R, t);
      const foot = vec(tip.x, CENTER.y);

      drawFrame(g);
      drawSigns(g, t);

      g.polygon([CENTER, foot, tip], { fill: tint(C.ink, 0.06), stroke: null });
      if (Math.abs(sin) > 0.12 && Math.abs(cos) > 0.12) {
        g.angle(CENTER, foot, tip, { color: C.dim, r: 14, width: 1.5 });
      }
      g.angleMark(CENTER, 0, t, { color: ANGLE, r: 30, label: "θ", square: false, fill: true });
      g.segment(CENTER, foot, { color: COS, width: 4, term: "cos" });
      g.segment(foot, tip, { color: SIN, width: 4, term: "sin" });
      g.segment(CENTER, tip, { color: C.ink, width: 3 });
      g.along(CENTER, tip, "1", { offset: sin * cos >= 0 ? 14 : -14, size: 15 });
      if (Math.abs(sin) > 0.1) {
        g.label(vec(tip.x, (CENTER.y + tip.y) / 2), "sin θ", { color: SIN, size: 15, align: cos >= 0 ? "left" : "right", dx: cos >= 0 ? 10 : -10 });
      }
      if (Math.abs(cos) > 0.1) {
        g.label(vec((CENTER.x + foot.x) / 2, CENTER.y), "cos θ", { color: COS, size: 15, dy: sin >= 0 ? -16 : 16 });
      }
      g.label(tip, "(cos θ, sin θ)", {
        size: 15,
        bold: true,
        align: cos >= 0 ? "left" : "right",
        dx: cos >= 0 ? 14 : -14,
        dy: sin >= 0 ? 14 : -14,
      });
    },

    readout() {
      const t = theta();
      const { sin, cos } = ratiosOf(t);
      const q = quadrantOf(t);
      return [
        { label: "The angle turned", tex: `\\theta = ${fmt(toDeg(t), 0)}^\\circ` },
        {
          label: `The tip, in quarter ${q} of the turn`,
          tex: `(\\cos\\theta, \\sin\\theta) = (${term("cos", fmt(cos, 2))}, ${term("sin", fmt(sin, 2))})`,
          tone: "good",
        },
      ];
    },
  };
});

/** Axes through the centre and the unit circle itself. */
function drawFrame(g: Draw): void {
  const reach = R + 0.6;
  g.segment(vec(CENTER.x - reach, CENTER.y), vec(CENTER.x + reach, CENTER.y), { color: C.faint, width: 1.5 });
  g.segment(vec(CENTER.x, CENTER.y - reach), vec(CENTER.x, CENTER.y + reach), { color: C.faint, width: 1.5 });
  g.circle(CENTER, R, { color: C.dim, width: 2 });
  g.point(CENTER, { r: 3, color: C.dim });
}

/** The signs of (cos θ, sin θ) in each quarter of the turn, the one θ is in lit. */
function drawSigns(g: Draw, theta: number): void {
  const now = quadrantOf(theta);
  for (let q = 1; q <= 4; q++) {
    const middle = (q - 0.5) * (Math.PI / 2);
    const at: Vec = polar(CENTER, R * 1.3, middle);
    const lit = q === now;
    g.label(at, `(${signOf(Math.cos(middle))}, ${signOf(Math.sin(middle))})`, {
      color: lit ? C.ink : C.dim,
      size: lit ? 16 : 14,
      bold: lit,
    });
  }
}
