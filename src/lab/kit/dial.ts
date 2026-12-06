// A dial for reading an angle: one ray fixed along the positive x-axis and a
// point P that swings the other ray all the way round. Shared by the lessons
// that name an angle by its size (angle-kinds) and that count it in different
// units (angle-units).

import { C, type Draw } from "../draw.ts";
import { angleOf, clamp, polar, sub, toDeg, toRad, vec, wrapAngle, type Vec } from "../geo.ts";
import type { Handle, Scene } from "../scene.ts";

export const DIAL_CENTER = vec(0, -0.3);
export const DIAL_RADIUS = 3.4;
/** Where the fixed ray ends. */
export const DIAL_EAST = polar(DIAL_CENTER, DIAL_RADIUS, 0);

const SNAP_EVERY = 15; // degrees: the dial catches on these marks…
const SNAP_WITHIN = 0.8; // …when the ray is this close
const MIN_DEG = 1;
const MAX_DEG = 359;

/** The quarter turns, where the dial is numbered. */
export const QUARTERS = [90, 180, 270, 360] as const;

/** The point P that swings the moving ray, starting `startDeg` round from the fixed one. */
export function dialPoint(s: Scene, startDeg: number): Handle {
  const start = polar(DIAL_CENTER, DIAL_RADIUS, toRad(startDeg));
  return s.point(start.x, start.y, {
    label: "P",
    constrain: (p) => {
      const raw = toDeg(wrapAngle(angleOf(sub(p, DIAL_CENTER))));
      const mark = Math.round(raw / SNAP_EVERY) * SNAP_EVERY;
      const deg = Math.abs(raw - mark) < SNAP_WITHIN ? mark : raw;
      return polar(DIAL_CENTER, DIAL_RADIUS, toRad(clamp(deg, MIN_DEG, MAX_DEG)));
    },
  });
}

/** The angle swept counter-clockwise from the fixed ray round to ray OP, in radians. */
export const sweptTo = (P: Vec): number => wrapAngle(angleOf(sub(P, DIAL_CENTER)));

/**
 * The dial itself: a tick every 10°, longer every 30°, and each quarter turn
 * numbered by `name`, which may give two lines (drawn above and below).
 */
export function drawDial(g: Draw, name: (deg: (typeof QUARTERS)[number]) => readonly [string, string?]): void {
  g.circle(DIAL_CENTER, DIAL_RADIUS, { color: C.faint, width: 1.5 });
  for (let mark = 0; mark < 360; mark += 10) {
    const inner = DIAL_RADIUS - g.px(mark % 30 === 0 ? 12 : 6);
    g.segment(polar(DIAL_CENTER, inner, toRad(mark)), polar(DIAL_CENTER, DIAL_RADIUS, toRad(mark)), { color: C.dim, width: 1.5 });
  }
  for (const q of QUARTERS) {
    const at = polar(DIAL_CENTER, DIAL_RADIUS + g.px(26), toRad(q));
    const drop = q === 360 ? -24 : 0; // keep clear of the fixed ray
    const [first, second] = name(q);
    if (second === undefined) {
      g.label(at, first, { color: C.dim, size: 13, dy: drop });
    } else {
      g.label(at, first, { color: C.dim, size: 13, dy: 9 + drop });
      g.label(at, second, { color: g.accent, size: 13, dy: -9 + drop });
    }
  }
}
