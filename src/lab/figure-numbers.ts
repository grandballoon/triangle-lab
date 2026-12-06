// A lab lesson's numbers as things the reader can set: the bridge between
// the formula panels' numbers (number-edit.ts) and the search that moves the
// figure to make one read a value (retarget.ts).
//
// It turns a number's place in a panel into a `Measure` over the lesson's
// handles: put them at given coordinates, each where its constraint lets it
// land, and read that number back from the lesson's own formula, printed in
// full (geo.ts `exactly`). The handles are put back as they were before
// either function returns; the caller moves them, as it sees fit, to the
// coordinates `solveNumber` found.

import { exactly, type Vec } from "./geo.ts";
import { numberAt, sameShape } from "./numbers.ts";
import { movable, solve, type Group, type Measure } from "./retarget.ts";
import type { Frame, Handle, LessonView, Readout, Scene } from "./scene.ts";

/** Which number of which panel: the row's place in its panel, and the number's in its row. */
export interface NumberPlace {
  panel: "band" | "key";
  row: number;
  slot: number;
}

interface Search {
  handles: Handle[];
  measure: Measure;
  x0: number[];
  single: Group[];
  combined: Group[];
}

/**
 * How to read the number at `place` with the handles anywhere, and the ways
 * the figure may move to change it: each handle alone (a slider through each
 * value it can take), then all of them together. Null when the panel has no
 * such row.
 */
function search(scene: Scene, view: LessonView, frame: Frame, place: NumberPlace): Search | null {
  const rowOf = (): Readout | undefined => (place.panel === "key" ? view.key?.(frame) : view.readout?.(frame)[place.row]);
  const shape = exactly(rowOf)?.tex;
  if (shape === undefined) return null;
  const handles = scene.handles.filter((h) => h.enabled);
  const x0 = handles.flatMap((h) => [h.x, h.y]);
  const measure: Measure = (x) => {
    handles.forEach((h, i) => h.set({ x: x[2 * i], y: x[2 * i + 1] }));
    const tex = exactly(rowOf)?.tex;
    const value = tex !== undefined && sameShape(tex, shape) ? numberAt(tex, place.slot) : null;
    return value === null ? null : { x: handles.flatMap((h) => [h.x, h.y]), value };
  };
  const single: Group[] = handles.map((h, i) => {
    const dims = [2 * i, 2 * i + 1];
    const slider = scene.sliders.find((s) => s.knob === h);
    if (!slider) return { dims };
    return {
      dims,
      samples: slider.values().map((v) => {
        const p = slider.pointFor(v);
        return [p.x, p.y];
      }),
    };
  });
  const combined: Group[] = handles.length > 1 ? [{ dims: x0.map((_, d) => d) }] : [];
  return { handles, measure, x0, single, combined };
}

/** Put the handles back where `s` found them. */
function restore(s: Search): void {
  s.handles.forEach((h, i) => h.set({ x: s.x0[2 * i], y: s.x0[2 * i + 1] }));
}

/** Whether any way of moving the figure changes the number at `place`. */
export function numberMovable(scene: Scene, view: LessonView, frame: Frame, place: NumberPlace): boolean {
  const s = search(scene, view, frame, place);
  if (!s) return false;
  const can = movable(s);
  restore(s);
  return can;
}

/**
 * Where to put the handles so the number at `place` reads `value`, to
 * within `tolerance`, moving the figure least; null when nothing can.
 */
export function solveNumber(
  scene: Scene,
  view: LessonView,
  frame: Frame,
  place: NumberPlace,
  value: number,
  tolerance: number,
): { handles: Handle[]; at: Vec[] } | null {
  const s = search(scene, view, frame, place);
  if (!s) return null;
  const found = solve({ ...s, target: value, tolerance });
  restore(s);
  return found ? { handles: s.handles, at: s.handles.map((_, i) => ({ x: found[2 * i], y: found[2 * i + 1] })) } : null;
}
