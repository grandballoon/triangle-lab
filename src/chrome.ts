// What a standalone lesson and its page chrome (page.ts) tell each other.
// They are separate module scripts on one page, so they meet here, in a
// module both import and the browser evaluates once.
//
//   - A lesson with live numbers asks for the formula band at start-up and
//     hands it fresh rows each frame; page.ts shows them.
//   - A lesson that hinges on one number asks for the key panel the same
//     way and hands it that number each frame; page.ts shows it large
//     beside the figure, as the lab shell shows a lab lesson's `key`.
//
// The lesson's script comes first in each page's HTML, so by the time
// page.ts builds the chrome it already knows whether to make room for the
// band and the key.

import type { Readout } from "./lab/scene.ts";

let rows: readonly Readout[] | null = null;
let key: Readout | null | undefined;

/**
 * Ask for the formula band along the bottom of the page. Call once, while
 * the lesson's module is first evaluated; the returned function replaces
 * the rows shown.
 */
export function formulaBand(): (next: readonly Readout[]) => void {
  rows ??= [];
  return (next) => {
    rows = next;
  };
}

/** The rows to show in the formula band, or null when the lesson has none. */
export const formulaRows = (): readonly Readout[] | null => rows;

/**
 * Ask for the key number beside the figure. Call once, while the lesson's
 * module is first evaluated; the returned function replaces the number shown.
 */
export function keyNumber(): (next: Readout) => void {
  key ??= null;
  return (next) => {
    key = next;
  };
}

/** Whether the lesson asked for a key number. */
export const hasKey = (): boolean => key !== undefined;

/** The key number to show, or null before the lesson has handed one over. */
export const keyRow = (): Readout | null => key ?? null;
