// Prisms and cylinders, unrolled. In a right prism every side face is a
// rectangle of height h standing on one side of the base; cut down one edge
// and laid flat in a row they make one rectangle, perimeter by height. A
// cylinder's wall unrolls the same way, 2πr wide. The figure opens fully
// unrolled, with both sides of the rectangle marked; the slider rolls it up.

import { C, tint } from "../draw.ts";
import { clamp, fmt, TAU } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import { faces, Orbit, p3, path3, segment3, type Face } from "../solid.ts";
import { glass, outlineRulings } from "../kit/solids.ts";
import tinLabelUnrolledImage from "../../images/tin-label-unrolled.svg";

const BASES = ["triangle", "square", "hexagon", "circle"] as const;
const SIDES: Record<(typeof BASES)[number], number> = { triangle: 3, square: 4, hexagon: 6, circle: 72 };

const CUT = C.pink;
const AROUND = C.gold;

/**
 * The outline of the base as a chain of `n` segments of length `step` in the
 * xz-plane: curled into a closed regular polygon at `u = 0`, laid out straight
 * at `u = 1`, with every joint opened by the same share in between. The middle
 * of the chain stays put at the back; the two ends meet at the front.
 */
function chain(n: number, step: number, u: number): { x: number; z: number }[] {
  const bend = ((1 - u) * TAU) / n;
  const pts = [{ x: 0, z: 0 }];
  for (let i = 0; i < n; i++) {
    const heading = (i - (n - 1) / 2) * bend;
    const last = pts[i];
    pts.push({ x: last.x + step * Math.cos(heading), z: last.z + step * Math.sin(heading) });
  }
  // Pin the chain's midpoint where it sits on the closed polygon.
  const odd = n % 2 === 1;
  const a = pts[Math.floor(n / 2)];
  const b = pts[Math.ceil(n / 2)];
  const back = odd ? step / (2 * Math.tan(Math.PI / n)) : step / (2 * Math.sin(Math.PI / n));
  const shift = { x: -(a.x + b.x) / 2, z: -back - (a.z + b.z) / 2 };
  return pts.map((p) => ({ x: p.x + shift.x, z: p.z + shift.z }));
}

export default lesson((s) => {
  const cam = s.orbit(new Orbit(0.45, 0.36, { x: 0, y: 0.6 }));
  const radius = s.slider({ label: "r =", at: { x: -7.6, y: -4.3 }, width: 3.4, min: 0.8, max: 1.4, value: 1.2, step: 0.1 });
  const height = s.slider({ label: "h =", at: { x: -3.2, y: -4.3 }, width: 3.4, min: 2.2, max: 3.6, value: 3, step: 0.2 });
  const unroll = s.slider({
    label: "unroll",
    at: { x: 1.2, y: -4.3 },
    width: 3.4,
    min: 0,
    max: 1,
    value: 1,
    format: (v) => `${Math.round(v * 100)}%`,
  });
  const base = s.choice("Base", BASES, "hexagon");

  const model = () => {
    const round = base.value === "circle";
    const n = SIDES[base.value];
    const r = radius.value;
    const h = height.value;
    // A polygon is inscribed in the circle of radius r; the circle itself is
    // drawn as many short chords whose lengths add up to exactly 2πr.
    const step = round ? (TAU * r) / n : 2 * r * Math.sin(Math.PI / n);
    return { round, n, h, step, perimeter: n * step };
  };

  return {
    idea: {
      title: "Unrolling the wall",
      text: "Cut down one edge and laid flat, the wall of a right prism is a single rectangle: its side faces, each a rectangle of height $h$ standing on one side of the base, line up into a row as wide as the base's perimeter $p$. So the lateral area is $ph$. A cylinder's wall unrolls the same way into a rectangle $2\\pi r$ wide, so its lateral area is $2\\pi rh$.",
    },
    likes: [
      {
        title: "Wallpapering a round pillar",
        text: "To paper a round pillar you cut one strip of wallpaper as tall as the pillar and as wide as the distance round it, then wrap it on. Flat on the pasting table it is an ordinary rectangle. The paper does not stretch, so the area of the pillar's wall is just the area of that rectangle, height times the distance round.",
      },
    ],
    uses: [
      {
        title: "Printing a label for a tin",
        text: "A tin $7.4$ cm across needs a label as wide as its circumference, $2\\pi \\cdot 3.7 \\approx 23.2$ cm, plus a little overlap for the glue. The label's height is the tin's height. This is the unrolled wall, a rectangle $2\\pi r$ by $h$, cut from a flat sheet.",
        tags: ["home"],
        image: {
          src: tinLabelUnrolledImage,
          caption: "A tin's label unrolled: a rectangle as wide as the tin's circumference, about 23.2 cm for a 7.4 cm tin, and as tall as the tin, plus a strip for the glue.",
          alt: "A red-labelled tin marked 7.4 across beside its flat red label marked 23.2 along the bottom, with a cream glue strip at one end.",
        },
      },
    ],

    draw(g) {
      const { round, n, h, step } = model();
      const u = unroll.value;
      const wall = chain(n, step, u);
      const closed = chain(n, step, 0).slice(0, n);
      const bottom = wall.map((p) => p3(p.x, -h / 2, p.z));
      const top = wall.map((p) => p3(p.x, h / 2, p.z));

      const pane = glass(g.accent);
      const list: Face[] = bottom.slice(0, n).map((p, i) => ({
        pts: [p, bottom[i + 1], top[i + 1], top[i]],
        ...pane,
        stroke: round ? null : pane.stroke,
        term: "wall",
        feature: "area" as const,
      }));
      if (u < 1) {
        for (const y of [-h / 2, h / 2]) {
          list.push({ pts: closed.map((p) => p3(p.x, y, p.z)), ...pane, alpha: 1 - u });
        }
      }
      faces(g, cam, list);

      if (round) {
        const edge = { color: tint(g.accent, 0.9), width: 2 };
        path3(g, cam, top, edge);
        for (const i of outlineRulings(cam, bottom, top)) segment3(g, cam, bottom[i], top[i], edge);
      }
      // The base's perimeter, which unrolls into the bottom of the rectangle.
      path3(g, cam, bottom, { color: AROUND, width: 3, term: "around" });
      for (const i of [0, n]) segment3(g, cam, bottom[i], top[i], { color: CUT, width: 3, term: "height" });

      const flat = clamp((u - 0.8) / 0.2, 0, 1);
      if (flat > 0) {
        g.along(cam.project(bottom[0]), cam.project(bottom[n]), round ? "2πr" : "perimeter p", {
          color: AROUND,
          offset: -18,
          alpha: flat,
        });
        g.along(cam.project(bottom[n]), cam.project(top[n]), "h", { color: CUT, offset: -14, alpha: flat });
      }
    },

    readout() {
      const { round, n, h, step, perimeter } = model();
      return [
        {
          label: round ? "Circumference" : "Perimeter",
          tex: round
            ? `p = 2\\pi r = ${term("around", fmt(perimeter, 2))}`
            : `p = ${n} \\cdot ${fmt(step, 2)} = ${term("around", fmt(perimeter, 2))}`,
        },
        { label: "Height", tex: `h = ${term("height", fmt(h))}` },
      ];
    },

    key() {
      const { round, h, perimeter } = model();
      return {
        label: "Lateral area",
        tex: `${round ? "2\\pi rh" : "ph"} = ${fmt(perimeter, 2)} \\cdot ${fmt(h)} = ${term("wall", fmt(perimeter * h, 2))}`,
      };
    },
  };
});
