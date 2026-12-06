// What it means for a line to be perpendicular to a plane. A line pierces a
// plane at its foot F, and three lines of the plane pass through F, each
// marked with the angle it makes with the line. One right angle among them is
// not enough; only a line standing straight up makes a right angle with all.

import { C, tint } from "../draw.ts";
import { fmt, toRad } from "../geo.ts";
import { lesson } from "../scene.ts";
import { add3, label3, Orbit, p3, point3, polygon3, scale3, segment3, type P3 } from "../solid.ts";
import { dot3, rightAngle3 } from "../kit/solids.ts";
import fencePostSpiritLevelImage from "../../images/fence-post-spirit-level.svg";

const PLANE_HALF = 4.6;
const REACH = 3.2; // how far the line is drawn above F
const SPOKE = 1.9;
const SPOKE_BEARINGS = [0, 60, 120];

const PLANE = C.blue;
const RIGHT = C.green;

export default lesson((s) => {
  const cam = s.orbit(new Orbit(0.5, 0.42, { x: 0, y: -0.6 }));
  const tilt = s.slider({
    label: "tilt",
    at: { x: -7.6, y: -4.3 },
    width: 3.4,
    min: 15,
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
  s.button("Stand it up", () => {
    tilt.value = 90;
  });

  /** The line's direction, rising from F at the plane's centre. */
  const direction = (): P3 => {
    const theta = toRad(tilt.value);
    const phi = toRad(turn.value);
    return p3(Math.cos(theta) * Math.cos(phi), Math.sin(theta), Math.cos(theta) * Math.sin(phi));
  };

  /** Each line of the plane through F, with the angle it makes with the line, in whole degrees. */
  const spokes = (): { u: P3; degrees: number }[] => {
    const d = direction();
    return SPOKE_BEARINGS.map((bearing) => {
      const u = p3(Math.cos(toRad(bearing)), 0, Math.sin(toRad(bearing)));
      const degrees = Math.round((Math.acos(Math.min(1, Math.abs(dot3(d, u)))) * 180) / Math.PI);
      return { u, degrees };
    });
  };

  return {
    idea: {
      title: "Perpendicular to a plane",
      text: "A line is perpendicular to a plane when it makes a right angle with every line of the plane through its foot $F$. The three lines drawn through $F$ show why one right angle is not enough: a leaning line can be square to one of them and still slant against the others. Only the line standing straight up makes $90^\\circ$ with all three, and with every other line through $F$ as well.",
    },
    likes: [
      {
        title: "Checking a tent pole stands straight",
        text: "Look at a tent pole from the front and it can seem perfectly upright while it leans towards you. So you walk round and check it from a second side as well. That is why one right angle is not enough: the pole is only perpendicular to the ground if it is square to every line through its foot, and checking two different directions turns out to settle all the rest.",
      },
    ],
    uses: [
      {
        title: "Setting a fence post plumb",
        text: "Builders check a fence post or a door frame with a spirit level held against two neighbouring faces, not just one. A post can read perfectly vertical on its front face while leaning sideways, just as a line can make one right angle with the plane and still be tilted. Once both faces read level, the post is perpendicular to the ground.",
        tags: ["carpentry", "building", "trade-tricks"],
        image: {
          src: fencePostSpiritLevelImage,
          caption: "A fence post checked with a spirit level on two neighbouring faces: only when both read true is the post at right angles to the ground in every direction.",
          alt: "A square wooden post in the grass with a spirit level on its front face and another on its side face, and a gold vertical line meeting two gold ground lines at right angles.",
        },
      },
    ],

    draw(g) {
      const d = direction();
      const F = p3(0, 0, 0);
      const corners = [
        p3(-PLANE_HALF, 0, PLANE_HALF),
        p3(PLANE_HALF, 0, PLANE_HALF),
        p3(PLANE_HALF, 0, -PLANE_HALF),
        p3(-PLANE_HALF, 0, -PLANE_HALF),
      ];
      // The part of the line under the plane is drawn first, so the sheet tints it.
      const under = (): void => segment3(g, cam, F, scale3(d, -1), { color: tint(g.accent, 0.55), width: 4 });
      const seenFromAbove = cam.pitch > 0;
      if (seenFromAbove) under();
      polygon3(g, cam, corners, { fill: tint(PLANE, 0.13), stroke: tint(PLANE, 0.8), width: 2 });
      if (!seenFromAbove) under();

      for (const { u, degrees } of spokes()) {
        const end = add3(F, scale3(u, SPOKE));
        const right = degrees === 90;
        segment3(g, cam, add3(F, scale3(u, -SPOKE)), end, { color: right ? RIGHT : C.dim, width: 2 });
        label3(g, cam, add3(F, scale3(u, SPOKE + 0.45)), `${degrees}°`, { color: right ? RIGHT : C.ink, size: 13 });
        if (right) rightAngle3(g, cam, F, end, d, { color: RIGHT });
      }

      segment3(g, cam, F, scale3(d, REACH), { color: g.accent, width: 4 });
      point3(g, cam, F, { color: C.ink, label: "F" });
      label3(g, cam, corners[2], "plane", { color: PLANE, size: 13, dx: -30, dy: -12 });
    },

    readout() {
      const angles = spokes().map((spoke) => spoke.degrees);
      const perpendicular = angles.every((a) => a === 90);
      return [
        { label: "Angles with the lines through F", tex: angles.map((a) => `${fmt(a, 0)}^\\circ`).join(",\\ ") },
        {
          label: "Perpendicular to the plane?",
          tex: perpendicular ? "\\text{yes: every angle at } F \\text{ is } 90^\\circ" : "\\text{no}",
          tone: perpendicular ? "good" : "plain",
        },
      ];
    },
  };
});
