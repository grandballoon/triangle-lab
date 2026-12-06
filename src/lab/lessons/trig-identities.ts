// The Pythagorean identities, all from one right triangle and two
// enlargements of it, drawn together about the corner A: with hypotenuse 1
// the legs are sin A and cos A, so sin² + cos² = 1 (the bar stacks the two
// squares into one unit); enlarged until the adjacent leg is 1 it gives
// tan² + 1 = sec², and until the opposite leg is 1, 1 + cot² = csc².

import { C, tint } from "../draw.ts";
import { add, dist, fmt, toDeg, toRad, vec, type Vec } from "../geo.ts";
import { inSector, sq } from "../kit/triangles-measure.ts";
import { lesson, term, type Readout } from "../scene.ts";
import framingSquareRafterRunImage from "../../images/framing-square-rafter-run.svg";
import gameDiagonalSpeedImage from "../../images/game-diagonal-speed.svg";
import guardViewConeImage from "../../images/guard-view-cone.svg";

const A = vec(-4.5, -3);
const UNIT = 3.6; // stage units in the length called 1

const SIN = C.gold;
const COS = C.blue;
const ANGLE = C.pink;
const BY_COS = C.violet; // the triangle scaled until its adjacent leg is 1
const BY_SIN = C.green; // the triangle scaled until its opposite leg is 1

const BAR = { left: 3.4, y: 3.3, height: 0.36 };

export default lesson((s) => {
  // The range keeps both rescaled triangles on the stage.
  const B = s.point(A.x + UNIT * 0.8, A.y + UNIT * 0.6, {
    label: "B",
    constrain: inSector(A, UNIT, UNIT, toRad(25), toRad(62)),
  });

  const measure = () => {
    const foot = vec(B.x, A.y);
    const sin = dist(B, foot) / UNIT;
    const cos = dist(A, foot) / UNIT;
    return { foot, sin, cos, angle: Math.atan2(sin, cos) };
  };

  return {
    idea: {
      title: "Pythagoras in three similar triangles",
      text: "With hypotenuse $1$, the leg opposite $A$ is $\\sin A$ long and the leg beside it is $\\cos A$, so the Pythagorean theorem reads $\\sin^2 A + \\cos^2 A = 1$: the bar stacks the two squares into one unit. Enlarged until the leg beside $A$ is $1$, the same triangle has legs $1$ and $\\tan A$ and hypotenuse $\\sec A$, giving $\\tan^2 A + 1 = \\sec^2 A$. Enlarged until the leg opposite $A$ is $1$, it has legs $\\cot A$ and $1$ and hypotenuse $\\csc A$, giving $1 + \\cot^2 A = \\csc^2 A$.",
    },

    likes: [
      {
        title: "A ladder sliding down a wall",
        text: "Picture a ladder exactly 1 metre long. Its top is $\\sin A$ up the wall and its foot is $\\cos A$ out from it, where $A$ is the angle with the ground. As it slides, one grows while the other shrinks, but the ladder's length never changes, so $\\sin^2 A + \\cos^2 A$ always comes back to 1.",
      },
      {
        title: "Measuring in a different unit",
        text: "Measure a room in metres or in feet and every length changes, yet the room is the same shape. Rescaling the triangle so one leg is 1 is just choosing that leg as the unit, and Pythagoras still holds: that is where $\\tan^2 A + 1 = \\sec^2 A$ comes from.",
      },
    ],

    uses: [
      {
        title: "Fixing diagonal speed in games",
        text: "If a game moves a character 1 step right and 1 step up each frame for a diagonal, it actually travels $\\sqrt2 \\approx 1.41$ steps, faster than in a straight line. Games fix this by moving $\\cos A$ across and $\\sin A$ up for a direction $A$. Because $\\sin^2 A + \\cos^2 A = 1$, the step is exactly 1 in every direction.",
        tags: ["game-design"],
        image: {
          src: gameDiagonalSpeedImage,
          caption: "Diagonal movement in a game: a step of 1 across and 1 up goes about 1.41, too far, while a step of cos A across and sin A up lands on the circle of radius 1 in every direction.",
          alt: "A screen with a round character at the corner of a dashed red unit square. A red arrow to the square's far corner is labelled 1.41 and reaches beyond a dashed gold quarter circle; a shorter teal arrow ends on the circle, with a dashed gold right triangle under it and 1 marked along it.",
        },
      },
      {
        title: "Rafter length per foot of run",
        text: "A carpenter's framing square has a table giving the length of a rafter for every foot it spans horizontally. For a roof that rises 6 inches per foot, $\\tan A = \\tfrac{6}{12}$, and $\\sec^2 A = 1 + \\tan^2 A = 1.25$. So each foot of run needs $12\\sqrt{1.25} \\approx 13.4$ inches of rafter, the number printed on the square.",
        tags: ["carpentry", "building", "trade-tricks"],
        image: {
          src: framingSquareRafterRunImage,
          caption: "A framing square under a rafter that rises 6 inches per foot: the 12 and 6 legs make a hypotenuse of 12√1.25, about 13.4 inches of rafter for every foot of run.",
          alt: "A steel framing square set under a sloping wooden rafter, its blade marked 12 and its tongue marked 6. A dashed gold right triangle fills the space between, with 13.4 along the rafter's edge.",
        },
      },
      {
        title: "Can the guard see the player?",
        text: "A game gives a guard a view $45^\\circ$ either side of the way it faces. It stores that direction, and the direction to the player, as steps of length $1$, $(\\cos A, \\sin A)$ and $(\\cos B, \\sin B)$, which $\\sin^2 + \\cos^2 = 1$ makes certain. Then $\\cos A \\cos B + \\sin A \\sin B$ is the cosine of the angle between them, and the guard sees the player when it is at least $\\cos 45^\\circ \\approx 0.71$. A player $30^\\circ$ to one side gives $\\cos 30^\\circ \\approx 0.87$, so the guard sees them, without the game ever working out an angle.",
        tags: ["game-design"],
        image: {
          src: guardViewConeImage,
          caption: "A guard's view cone in a game: the cosine of the angle between where the guard faces and where the player stands decides whether the player is seen.",
          alt: "A top-down game screen with a red guard facing right inside a dashed gold cone 45° either side. A teal player stands inside the cone, joined to the guard by a dashed gold line 30° from the guard's facing arrow.",
        },
      },
    ],

    draw(g) {
      const { foot, sin, cos } = measure();
      // The same triangle about A, enlarged by `k`.
      const enlarged = (k: number): [Vec, Vec, Vec] => [
        A,
        add(A, vec(UNIT * cos * k, 0)),
        add(A, vec(UNIT * cos * k, UNIT * sin * k)),
      ];

      // The larger enlargement first, so the smaller sits on top of it.
      const enlargements = [
        { k: 1 / sin, color: BY_SIN, labels: ["cot A", "1", "csc A"], offsets: [-52, -16, 52] },
        { k: 1 / cos, color: BY_COS, labels: ["1", "tan A", "sec A"], offsets: [-34, -26, 34] },
      ].sort((p, q) => q.k - p.k);
      for (const { k, color, labels, offsets } of enlargements) {
        const [, base, top] = enlarged(k);
        g.polygon([A, base, top], { fill: tint(color, 0.1), color, width: 2.5 });
        g.angle(A, base, top, { color, r: 14, width: 2 });
        g.along(A, base, labels[0], { color, offset: offsets[0], size: 15 });
        g.along(base, top, labels[1], { color, offset: offsets[1], size: 15 });
        g.along(A, top, labels[2], { color, offset: offsets[2], size: 15 });
      }

      g.polygon([A, foot, B], { fill: "rgba(255, 255, 255, 0.05)", stroke: null });
      g.segment(A, B, { color: C.ink });
      g.segment(A, foot, { color: COS, width: 4, term: "cos" });
      g.segment(foot, B, { color: SIN, width: 4, term: "sin" });
      g.angle(A, foot, B, { color: C.ink, r: 16, width: 2 });
      g.angle(foot, A, B, { color: ANGLE, fill: true, r: 40, label: "A" });

      g.along(A, B, "1", { offset: 16, size: 16 });
      g.along(A, foot, "cos A", { color: COS, offset: -16, size: 15 });
      g.label(vec(foot.x, (foot.y + B.y) / 2), "sin A", {
        color: SIN,
        align: "left",
        dx: 10,
        size: 15,
      });
      g.point(A, { r: 4 });
      g.label(A, "A", { dx: -15, dy: -4, bold: true });

      {
        const at = (t: number, dy = 0): Vec => vec(BAR.left + UNIT * t, BAR.y + dy);
        const split = sq(sin);
        g.polygon([at(0), at(split), at(split, BAR.height), at(0, BAR.height)], {
          fill: tint(SIN, 0.7), stroke: null,
        });
        g.polygon([at(split), at(1), at(1, BAR.height), at(split, BAR.height)], {
          fill: tint(COS, 0.7), stroke: null,
        });
        g.label(at(split / 2, BAR.height), "sin²A", { color: SIN, dy: 14, size: 14 });
        g.label(at((1 + split) / 2), "cos²A", { color: COS, dy: -14, size: 14 });
        g.label(at(1, BAR.height / 2), "= 1", { align: "left", dx: 10 });
      }
    },

    readout() {
      const { sin, cos, angle } = measure();
      const tan = sin / cos;
      const cot = cos / sin;
      const rows: Readout[] = [
        {
          label: "The legs, with hypotenuse $1$",
          tex: `A = ${fmt(toDeg(angle))}^\\circ:\\quad \\sin A = ${term("sin", fmt(sin, 3))},\\quad \\cos A = ${term("cos", fmt(cos, 3))}`,
        },
        {
          label: "Enlarged by $\\frac{1}{\\cos A}$",
          tex: `\\tan^2 A + 1 = ${fmt(sq(tan) + 1, 2)},\\quad \\sec^2 A = ${fmt(1 / sq(cos), 2)}`,
          tone: "good",
        },
        {
          label: "Enlarged by $\\frac{1}{\\sin A}$",
          tex: `1 + \\cot^2 A = ${fmt(1 + sq(cot), 2)},\\quad \\csc^2 A = ${fmt(1 / sq(sin), 2)}`,
          tone: "good",
        },
      ];
      return rows;
    },

    key() {
      const { sin, cos } = measure();
      return {
        label: "Pythagorean identity",
        tex: `\\sin^2 A + \\cos^2 A = (${term("sin", fmt(sin, 3))})^2 + (${term("cos", fmt(cos, 3))})^2 = ${fmt(sq(sin) + sq(cos), 3)}`,
        tone: "good",
      };
    },
  };
});
