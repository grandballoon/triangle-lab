// Skew lines: two lines in space that point different ways and still never
// meet. Line m lies in a plane; a second line runs level above it, turned and
// lifted by two sliders. Its shadow in the plane crosses m, but the line
// itself passes over, and the short gold segment between them is the gap.

import { C, tint } from "../draw.ts";
import { fmt, toRad } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import { add3, label3, Orbit, p3, point3, polygon3, scale3, segment3, type P3 } from "../solid.ts";
import { rightAngle3 } from "../kit/solids.ts";
import gameCapsuleCablesImage from "../../images/game-capsule-cables.svg";

const PLANE_HALF = 4.6;
const REACH = 3.6; // how far each line is drawn either side of the middle
const EPS = 1e-6;

const PLANE = C.blue;
const OTHER = C.green;
const GAP = C.gold;

type Kind = "the same line" | "parallel" | "intersecting" | "skew";

export default lesson((s) => {
  const cam = s.orbit(new Orbit(0.5, 0.42, { x: 0, y: -0.4 }));
  const turn = s.slider({
    label: "turn",
    at: { x: -7.6, y: -4.3 },
    width: 3.4,
    min: 0,
    max: 180,
    value: 60,
    step: 15,
    format: (v) => `${v}°`,
  });
  const lift = s.slider({ label: "lift", at: { x: -3.2, y: -4.3 }, width: 3.4, min: 0, max: 1.6, value: 1.2, step: 0.2 });

  const preset = (label: string, t: number, l: number): void => {
    s.button(label, () => {
      turn.value = t;
      lift.value = l;
    });
  };
  preset("Parallel", 0, 1.2);
  preset("Crossing", 60, 0);
  preset("Skew", 60, 1.2);

  // Line m is the x-axis of the plane; our line runs level through P, `lift` above its middle.
  const model = () => {
    const phi = toRad(turn.value);
    const h = lift.value;
    const d = p3(Math.cos(phi), 0, Math.sin(phi));
    const sameDirection = Math.abs(d.z) < EPS;
    const kind: Kind = sameDirection ? (h < EPS ? "the same line" : "parallel") : h < EPS ? "intersecting" : "skew";
    return { h, d, P: p3(0, h, 0), kind };
  };

  return {
    idea: {
      title: "Skew lines",
      text: "Two lines in space can point different ways and still never meet: they are skew. Our line runs level above the plane, so it crosses over line $m$ without touching it, though its dashed shadow in the plane does cross $m$. The gold segment, square to both lines, is the gap between them. Skew lines cannot happen on flat paper, where lines pointing different ways always meet; they need the third direction, up.",
    },
    likes: [
      {
        title: "A road passing over another",
        text: "Where one road crosses another on a bridge, the two point different ways yet never meet, because one runs above the other. They are skew. On a flat map they seem to cross, which is why skew lines cannot happen on flat paper: you need the extra direction, up, to slip one past the other.",
      },
    ],
    uses: [
      {
        title: "Do the two cables touch?",
        text: "Game and physics engines often model rods, limbs and cables as capsules: line segments with a thickness. To test whether two of them collide, the engine finds the closest points of the two segments, which are usually skew in space. If that gap is smaller than the two thicknesses added together, they touch.",
        tags: ["game-design", "computing"],
        image: {
          src: gameCapsuleCablesImage,
          caption: "Two capsules in a game engine: the engine finds the shortest gap between their skew centre lines and compares it with their thicknesses added together.",
          alt: "A game screen with two thick rounded rods, purple and teal, each with a dashed gold centre line, joined by a short solid gold segment between their closest points.",
        },
      },
    ],

    draw(g) {
      const { h, d, P, kind } = model();
      const O = p3(0, 0, 0);
      const corners = [
        p3(-PLANE_HALF, 0, PLANE_HALF),
        p3(PLANE_HALF, 0, PLANE_HALF),
        p3(PLANE_HALF, 0, -PLANE_HALF),
        p3(-PLANE_HALF, 0, -PLANE_HALF),
      ];
      polygon3(g, cam, corners, { fill: tint(PLANE, 0.13), stroke: tint(PLANE, 0.8), width: 2 });

      const m0 = p3(-REACH, 0, 0);
      const m1 = p3(REACH, 0, 0);
      segment3(g, cam, m0, m1, { color: OTHER, width: 4 });
      label3(g, cam, m1, "m", { color: OTHER, dy: 14 });

      const start = add3(P, scale3(d, -REACH));
      const end = add3(P, scale3(d, REACH));
      const drop = (q: P3): P3 => p3(q.x, 0, q.z);
      if (h > EPS) segment3(g, cam, drop(start), drop(end), { color: tint(g.accent, 0.6), width: 2, dash: [8, 6] });

      if (kind === "parallel") {
        g.chevrons(cam.project(m0), cam.project(m1), 1, { color: OTHER });
        g.chevrons(cam.project(start), cam.project(end), 1, { color: g.accent });
      }
      if (kind === "skew") {
        segment3(g, cam, P, O, { color: GAP, width: 4, term: "gap" });
        rightAngle3(g, cam, O, P, m1, { color: GAP }, 0.24);
        rightAngle3(g, cam, P, O, end, { color: GAP }, 0.24);
      }
      if (kind === "intersecting") point3(g, cam, O, { color: C.ink });

      segment3(g, cam, start, end, { color: g.accent, width: 4 });
      label3(g, cam, corners[2], "plane", { color: PLANE, size: 13, dx: -30, dy: -12 });
    },

    readout() {
      const { h, kind } = model();
      return [
        { label: "Our line and m", tex: `\\text{${kind}}`, tone: kind === "skew" ? "good" : "plain" },
        kind === "skew"
          ? { label: "The gap between them", tex: `${term("gap", fmt(h))}` }
          : { label: "The gap between them", tex: kind === "parallel" ? `${fmt(h)}` : "0", tone: "dim" },
      ];
    },
  };
});
