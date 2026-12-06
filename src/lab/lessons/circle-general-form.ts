// A circle's equation multiplied out. Expanding (x − p)² + (y − q)² = R²
// gives the general form x² + y² + Ax + By + C = 0, where the centre and
// radius no longer show; completing the square in x and in y brings them
// back. The finished figure prints the general form over the circle, labels
// the centre with (−A/2, −B/2), and the key number is the radius it recovers.

import { C, tint } from "../draw.ts";
import { both, dist, fmt, inBox, inRing, snapToGrid } from "../geo.ts";
import { num, pair, par, plane, settle, texPoint, texShiftSquared, texSum } from "../kit/coordinates.ts";
import { lesson, term } from "../scene.ts";
import drilledHoleThreeTouchesImage from "../../images/drilled-hole-three-touches.svg";
import potRimSherdImage from "../../images/pot-rim-sherd.svg";

const RADIUS = C.gold;
// With the centre this near the middle and R at most MAX_R, the whole circle
// stays on the stage.
const MAX_R = 3;
const CENTRE_BOX = both(snapToGrid(1), inBox(-4, 4, -1, 1));

/** `x² + y² − 4x + 2y − 4 = 0` for the canvas, with true minus signs. */
function generalText(A: number, B: number, c: number): string {
  let out = "x² + y²";
  for (const [k, v] of [
    [A, "x"],
    [B, "y"],
    [c, ""],
  ] as const) {
    const size = num(Math.abs(k), 2);
    if (size === "0") continue;
    out += ` ${k < 0 ? "−" : "+"} ${v && size === "1" ? "" : size}${v}`;
  }
  return `${out} = 0`;
}

export default lesson((s) => {
  const O = s.point(1, 0, { label: "O", constrain: CENTRE_BOX });
  // On the lattice wherever that keeps 1 ≤ R ≤ MAX_R, else on the nearer limit.
  const rim = s.point(3, 2, {
    label: "(x, y)",
    color: RADIUS,
    constrain: both(snapToGrid(1), inRing(() => O, 1, MAX_R)),
  });

  let lastO = { x: O.x, y: O.y };

  /** The coefficients of x² + y² + Ax + By + C = 0. */
  const general = (): { A: number; B: number; C: number } => ({
    A: -2 * O.x + 0,
    B: -2 * O.y + 0,
    C: O.x ** 2 + O.y ** 2 - dist(O, rim) ** 2,
  });

  return {
    idea: {
      title: "Reading a circle's general form",
      text: "Multiplying out $(x - p)^2 + (y - q)^2 = R^2$ gives the general form $x^2 + y^2 + Ax + By + C = 0$, printed over the circle, with $A = -2p$, $B = -2q$ and $C = p^2 + q^2 - R^2$; the centre and radius no longer show. Completing the square brings them back: adding $\\tfrac{A^2}{4}$ and $\\tfrac{B^2}{4}$ to both sides folds the left side into two squares. So the centre $O$ is $\\left(-\\tfrac A2, -\\tfrac B2\\right)$ and the radius is $R = \\sqrt{\\tfrac{A^2}{4} + \\tfrac{B^2}{4} - C}$.",
    },

    likes: [
      {
        title: "Repacking a suitcase",
        text: "Multiplying out the circle's equation is like unpacking a suitcase onto the bed: everything is still there, but you can no longer see the shape it came in. Completing the square packs $x^2$ and $Ax$ back into one bundle, $\\left(x + \\tfrac A2\\right)^2$, once you add the one piece, $\\tfrac{A^2}{4}$, that was missing.",
      },
    ],
    uses: [
      {
        title: "Finding the centre of a drilled hole",
        text: "A measuring machine touches the inside of a hole at three points. Each point $(x, y)$ put into $x^2 + y^2 + Ax + By + C = 0$ gives an equation that is linear in $A$, $B$ and $C$, so three touches solve for them quickly. Completing the square then reads off where the hole's centre is and how wide it was drilled.",
        tags: ["machines", "computing"],
        image: {
          src: drilledHoleThreeTouchesImage,
          caption: "A measuring probe touches the inside of a drilled hole at three points, which fix the circle's general form and so its centre and radius.",
          alt: "A grey metal plate with a round hole, seen from above; a white probe arm with a red ball tip touches the hole's edge, two more gold touch points sit on the edge, and a dashed gold circle traces the hole with its centre marked by a gold cross and a dashed radius.",
        },
      },
      {
        title: "Sizing a pot from a broken rim",
        text: "An archaeologist with one curved piece of a pot's rim measures a few points along its edge. Fitting the general form of a circle to them and completing the square gives the radius, and so the size of the whole pot the fragment came from.",
        tags: ["art"],
        image: {
          src: potRimSherdImage,
          caption: "A few points measured along a curved rim fragment fit one circle, and completing the square gives its centre and radius, the size of the whole pot.",
          alt: "A curved terracotta rim fragment with three gold points along its outer edge; a dashed gold circle continues the curve into the full rim, with its centre dotted and a dashed radius labelled r.",
        },
      },
    ],

    draw(g) {
      // The rim point rides along with the centre, keeping the radius.
      rim.x += O.x - lastO.x;
      rim.y += O.y - lastO.y;
      lastO = { x: O.x, y: O.y };
      settle(rim);
      const R = dist(O, rim);
      const { A, B, C: c } = general();

      plane(g);
      g.circle(O, R, { color: g.accent, fill: tint(g.accent, 0.08) });
      g.segment(O, rim, { color: RADIUS });
      g.along(O, rim, `R = ${num(R, 2)}`, { color: RADIUS, offset: rim.x >= O.x ? 16 : -16, term: "R" });
      g.label(O, `(−A/2, −B/2) = ${pair(O)}`, { color: g.accent, dx: -18, dy: -18, align: "right", size: 13 });
      g.label({ x: -7.7, y: 4.5 }, generalText(A, B, c), { color: g.accent, size: 18, bold: true, align: "left" });
    },

    readout() {
      const { A, B, C: c } = general();
      const A4 = (A * A) / 4;
      const B4 = (B * B) / 4;
      return [
        { label: "General form", tex: `${texSum([[1, "x^2"], [1, "y^2"], [A, "x"], [B, "y"], [c, ""]])} = 0` },
        { label: "Coefficients", tex: `A = ${fmt(A)},\\quad B = ${fmt(B)},\\quad C = ${fmt(c, 2)}` },
        {
          label: "Completed squares",
          tex: `${texShiftSquared("x", -A / 2)} + ${texShiftSquared("y", -B / 2)} = ${fmt(A4, 2)} + ${fmt(B4, 2)} - ${par(c, 2)} = ${fmt(A4 + B4 - c, 2)}`,
        },
        {
          label: "Centre",
          tex: `\\left(-\\tfrac{A}{2},\\,-\\tfrac{B}{2}\\right) = ${texPoint({ x: -A / 2, y: -B / 2 })}`,
          tone: "good",
        },
      ];
    },

    key() {
      const { A, B, C: c } = general();
      const R2 = (A * A) / 4 + (B * B) / 4 - c;
      return { label: "Radius", tex: `R = \\sqrt{${fmt(R2, 2)}} = ${term("R", fmt(Math.sqrt(R2), 2))}` };
    },
  };
});
