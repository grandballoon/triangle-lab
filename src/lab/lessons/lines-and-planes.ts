// The three ways a line can sit against a plane: in it, through it at one
// point, or alongside it without ever touching. One line, steered by three
// sliders, shows whichever it is. Where it pierces the plane its foot F is
// marked; where it runs parallel, its shadow in the plane runs beside it.

import { C, tint } from "../draw.ts";
import { toRad } from "../geo.ts";
import { lesson } from "../scene.ts";
import { add3, label3, Orbit, p3, point3, polygon3, scale3, segment3 } from "../solid.ts";
import ceilingCableTrayImage from "../../images/ceiling-cable-tray.svg";

const PLANE_HALF = 4.6;
const REACH = 3; // how far the line is drawn either side of P
const EPS = 1e-6;

const PLANE = C.blue;
const SHADOW = C.gold;

export default lesson((s) => {
  const cam = s.orbit(new Orbit(0.5, 0.42, { x: 0, y: -0.2 }));
  const tilt = s.slider({
    label: "tilt",
    at: { x: -7.6, y: -4.3 },
    width: 3.4,
    min: 0,
    max: 90,
    value: 45,
    step: 15,
    format: (v) => `${v}°`,
  });
  const turn = s.slider({
    label: "turn",
    at: { x: -3.2, y: -4.3 },
    width: 3.4,
    min: 0,
    max: 180,
    value: 30,
    step: 15,
    format: (v) => `${v}°`,
  });
  const lift = s.slider({ label: "lift", at: { x: 1.2, y: -4.3 }, width: 3.4, min: 0, max: 1.2, value: 1, step: 0.2 });

  const preset = (label: string, t: number, l: number): void => {
    s.button(label, () => {
      tilt.value = t;
      lift.value = l;
    });
  };
  preset("In the plane", 0, 0);
  preset("Through it", 45, 1);
  preset("Parallel", 0, 1);

  // The line passes through P, held `lift` above the plane's centre.
  const model = () => {
    const theta = toRad(tilt.value);
    const phi = toRad(turn.value);
    const h = lift.value;
    const d = p3(Math.cos(theta) * Math.cos(phi), Math.sin(theta), Math.cos(theta) * Math.sin(phi));
    const P = p3(0, h, 0);
    const rises = d.y > EPS;
    // Where the line pierces the plane y = 0, when it does so at one point.
    const F = rises ? add3(P, scale3(d, -h / d.y)) : null;
    const inPlane = !rises && h < EPS;
    return { d, P, F, inPlane };
  };

  return {
    idea: {
      title: "A line and a plane",
      text: "A line and a plane meet in one of three ways. The line can lie in the plane, it can pierce the plane at exactly one point $F$, or it can run alongside the plane without ever touching it, and then it is parallel to the plane, side by side with its own shadow. However the line is tilted, turned or lifted, it is always one of the three.",
    },
    likes: [
      {
        title: "A pencil and a sheet of paper",
        text: "Lay a pencil flat on a sheet of paper and it lies in the paper's plane. Push it through the sheet and it pierces the paper at one hole, however it leans. Hold it level above the sheet and it never touches, however far it runs: it is parallel to the sheet. There is no fourth way to hold it.",
      },
    ],
    uses: [
      {
        title: "Running a cable along a ceiling",
        text: "An electrician running a cable tray under a ceiling keeps it parallel to the ceiling, the same drop below it all along, so it never dips into a light fitting or rises into the plaster. A tray that tilts even slightly is a line that will meet the ceiling's plane somewhere, if only far beyond the room.",
        tags: ["electrical", "building"],
        image: {
          src: ceilingCableTrayImage,
          caption: "A cable tray hung the same drop below the ceiling all along is a line parallel to the ceiling's plane, so it never meets it.",
          alt: "A cable tray carrying a red cable hung on rods below a ceiling, with gold arrows showing the same drop d at two places, and a light fitting hanging below.",
        },
      },
    ],

    draw(g) {
      const { d, P, F, inPlane } = model();
      const corners = [
        p3(-PLANE_HALF, 0, PLANE_HALF),
        p3(PLANE_HALF, 0, PLANE_HALF),
        p3(PLANE_HALF, 0, -PLANE_HALF),
        p3(-PLANE_HALF, 0, -PLANE_HALF),
      ];
      // Whatever is under the plane is drawn first, so the sheet tints it.
      const below = F ? add3(F, scale3(d, -1)) : null;
      const seenFromAbove = cam.pitch > 0;
      const under = (): void => {
        if (F && below) segment3(g, cam, F, below, { color: tint(g.accent, 0.55), width: 4 });
      };
      if (seenFromAbove) under();
      polygon3(g, cam, corners, { fill: tint(PLANE, 0.13), stroke: tint(PLANE, 0.8), width: 2 });
      if (!seenFromAbove) under();

      const start = add3(P, scale3(d, -REACH));
      const end = add3(P, scale3(d, REACH));
      if (!F && !inPlane) {
        // A parallel line runs beside its shadow straight below it in the plane.
        const drop = (q: typeof P) => p3(q.x, 0, q.z);
        segment3(g, cam, drop(start), drop(end), { color: SHADOW, width: 2, dash: [8, 6] });
        g.chevrons(cam.project(drop(start)), cam.project(drop(end)), 1, { color: SHADOW });
        g.chevrons(cam.project(start), cam.project(end), 1, { color: g.accent });
        for (const q of [start, end]) segment3(g, cam, q, drop(q), { color: C.faint, width: 1.5, dash: [3, 5] });
      }

      // The part of the line on or above the plane.
      segment3(g, cam, F ?? start, end, { color: g.accent, width: 4 });

      if (F) point3(g, cam, F, { color: C.ink, label: "F" });
      point3(g, cam, P, { color: g.accent, label: "P" });
      label3(g, cam, corners[2], "plane", { color: PLANE, size: 13, dx: -30, dy: -12 });
    },

    readout() {
      const { F, inPlane } = model();
      const meets = inPlane
        ? "\\text{the line lies in the plane}"
        : F
          ? "\\text{they meet at one point, } F"
          : "\\text{parallel: they never meet}";
      return [
        { label: "Line and plane", tex: meets, tone: "good" },
        { label: "Angle between them", tex: `${tilt.value}^\\circ` },
      ];
    },
  };
});
