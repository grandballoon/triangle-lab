// Measuring round a triangle's edge, for the triangle-parts lessons
// (perimeter.ts, semiperimeter.ts), as pure functions of points: the way
// all the way round, the point any distance along it, and the edge from A
// to that point.

import { clamp, dist, lerp, type Vec } from "../geo.ts";

/** A triangle's corners, walked A → B → C → A. */
export type Corners = readonly [Vec, Vec, Vec];

/** The three sides in walking order: from each corner to the next. */
export function sides(t: Corners): [Vec, Vec][] {
  return [
    [t[0], t[1]],
    [t[1], t[2]],
    [t[2], t[0]],
  ];
}

/** How far it is all the way round. */
export function perimeterOf(t: Corners): number {
  return sides(t).reduce((sum, [p, q]) => sum + dist(p, q), 0);
}

/** The point `d` along the edge from A, walking A → B → C → A; clamped to the walk. */
export function edgeAt(t: Corners, d: number): Vec {
  let left = clamp(d, 0, perimeterOf(t));
  for (const [p, q] of sides(t)) {
    const len = dist(p, q);
    if (left <= len) return len === 0 ? p : lerp(p, q, left / len);
    left -= len;
  }
  return t[0];
}

/** The edge from A to `d` along it: the corners passed, then the point reached. */
export function walkedPath(t: Corners, d: number): Vec[] {
  const path: Vec[] = [t[0]];
  let left = clamp(d, 0, perimeterOf(t));
  for (const [p, q] of sides(t)) {
    const len = dist(p, q);
    if (left <= len) {
      path.push(len === 0 ? p : lerp(p, q, left / len));
      return path;
    }
    path.push(q);
    left -= len;
  }
  return path;
}
