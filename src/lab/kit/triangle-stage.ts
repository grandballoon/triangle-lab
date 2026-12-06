// The one triangle each triangle-parts lesson is drawn on (perimeter.ts,
// semiperimeter.ts, medians.ts, centroid.ts, bisectors.ts): its draggable
// corners, kept from flipping or flattening, with the base AB along the
// bottom and the apex C above it, and the sides labelled outside it.

import { C as COLOR, type Draw } from "../draw.ts";
import { add, inBox, mid, perp, project, sub, vec, type Vec } from "../geo.ts";
import type { Handle, Scene } from "../scene.ts";
import type { Corners } from "./triangle-parts.ts";

/** Where each lesson's definition is captioned, under the figure. */
export const CAPTION_AT = vec(0, -4.3);

export interface StageTriangle {
  A: Handle;
  B: Handle;
  C: Handle;
  corners(): Corners;
}

/**
 * The corners. `apex` may hold C somewhere narrower, as the isosceles cases
 * do; it is given where C was pulled, and C is kept above the base either way.
 */
export function stageTriangle(s: Scene, apex: (pulled: Vec, base: { A: Vec; B: Vec }) => Vec = (p) => p): StageTriangle {
  const A = s.point(-4.6, -2.8, { label: "A", constrain: inBox(-7, -2.5, -3.6, -1.4) });
  const B = s.point(4.4, -2.6, { label: "B", constrain: inBox(2.5, 7, -3.6, -1.4) });
  const above = inBox(-5, 5, 1, 3.9);
  const C = s.point(0.6, 3.2, { label: "C", constrain: (p) => above(apex(p, { A, B })) });
  return { A, B, C, corners: () => [A, B, C] };
}

/** C pulled onto the perpendicular bisector of AB, so CA = CB: an apex for `stageTriangle`. */
export function overMidpoint(pulled: Vec, base: { A: Vec; B: Vec }): Vec {
  return project(pulled, mid(base.A, base.B), add(mid(base.A, base.B), perp(sub(base.B, base.A))));
}

/** The sides a, b, c, named as usual for the corners opposite them, each labelled outside the triangle. */
export function labelSides(g: Draw, t: Corners, text: (name: "a" | "b" | "c", length: number) => string, color: string = COLOR.dim): void {
  const [A, B, C] = t;
  g.along(B, C, text("a", Math.hypot(C.x - B.x, C.y - B.y)), { color, offset: -20 });
  g.along(C, A, text("b", Math.hypot(A.x - C.x, A.y - C.y)), { color, offset: -20 });
  g.along(A, B, text("c", Math.hypot(B.x - A.x, B.y - A.y)), { color, offset: -20 });
}
