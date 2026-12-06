// Moving a figure so one of its numbers reads a value the reader typed.
//
// A number in the formula band is some function of where the figure's
// handles are, which only the lesson knows how to work out. This module does
// not need to know it: it is handed `measure`, which puts the handles at
// given coordinates (each landing where its constraint allows) and reads the
// number back, and searches for coordinates that make the number the target,
// moving the figure as little as it can.
//
// Pure: everything it learns about the figure comes through `measure`, so a
// test hands it a plain function.

/** Where the handles landed for asked coordinates, and the number they give; null when it is no longer there. */
export type Measure = (x: readonly number[]) => { x: number[]; value: number } | null;

/** Coordinates that may move together: one handle's two, or every handle's. */
export interface Group {
  /** Indices into the coordinates. */
  dims: readonly number[];
  /**
   * Every place the group can be, for a handle that moves in steps (a
   * slider snapping to whole values), whose number a smooth search cannot
   * follow; each sample gives the group's coordinates in `dims` order.
   */
  samples?: readonly (readonly number[])[];
}

export interface Problem {
  measure: Measure;
  /** Where the handles are now. */
  x0: readonly number[];
  /**
   * The ways the figure may move, tried as given: every group of one handle
   * first, the one that moves least winning, and only if none can reach the
   * target, the groups of several.
   */
  single: readonly Group[];
  combined: readonly Group[];
  target: number;
  /** How near the target counts as reaching it: half the last place the reader typed or the band printed. */
  tolerance: number;
}

/** Most Gauss–Newton steps a group gets. */
const MAX_ITERATIONS = 60;
/** Longest move one step may make, in stage units, so a far target is reached by walking rather than leaping. */
const MAX_STEP = 3;
/** Probe sizes, in stage units, for a number that does not change under the smallest (one rounded by the lesson). */
const PROBES = [1e-4, 1e-2, 0.1, 0.5];

/** Coordinates that make the number `target`, moving the figure least, or null when no way of moving it can. */
export function solve(p: Problem): number[] | null {
  const best = (groups: readonly Group[]): number[] | null => {
    let found: number[] | null = null;
    let moved = Infinity;
    for (const group of groups) {
      const x = group.samples ? scan(p, group) : descend(p, group);
      if (!x) continue;
      const d = distance(x, p.x0);
      if (d < moved) {
        found = x;
        moved = d;
      }
    }
    return found;
  };
  return best(p.single) ?? best(p.combined);
}

/**
 * Whether any way of moving the figure changes the number at all: a number
 * that holds however the figure moves (an angle sum, a constant) is not
 * the reader's to set.
 */
export function movable(p: Omit<Problem, "target" | "tolerance">): boolean {
  const start = p.measure(p.x0);
  if (!start) return false;
  return [...p.single, ...p.combined].some((group) => {
    if (group.samples) {
      return group.samples.some((sample) => {
        const m = p.measure(place(start.x, group.dims, sample));
        return m !== null && m.value !== start.value;
      });
    }
    return gradient(p.measure, start.x, start.value, group.dims).some((g) => g !== 0);
  });
}

/** Try each place a stepped group can be, keeping the one whose number is nearest the target. */
function scan(p: Problem, group: Group): number[] | null {
  let best: { x: number[]; error: number; moved: number } | null = null;
  for (const sample of group.samples ?? []) {
    const m = p.measure(place(p.x0, group.dims, sample));
    if (!m) continue;
    const error = Math.abs(m.value - p.target);
    const moved = distance(m.x, p.x0);
    if (!best || error < best.error - 1e-12 || (Math.abs(error - best.error) <= 1e-12 && moved < best.moved)) {
      best = { x: m.x, error, moved };
    }
  }
  return best && best.error <= p.tolerance ? best.x : null;
}

/** Gauss–Newton on the group's coordinates, each step the least move that would reach the target were the number linear. */
function descend(p: Problem, group: Group): number[] | null {
  const start = p.measure(p.x0);
  if (!start) return null;
  let x = start.x;
  let error = p.target - start.value;
  // Aim well inside the tolerance, so the number the band prints is the one typed.
  const aim = p.tolerance / 10;
  for (let i = 0; i < MAX_ITERATIONS && Math.abs(error) > aim; i++) {
    const grad = gradient(p.measure, x, p.target - error, group.dims);
    const norm2 = grad.reduce((s, g) => s + g * g, 0);
    if (norm2 < 1e-18) break;
    let step = grad.map((g) => (error * g) / norm2);
    const length = Math.hypot(...step);
    if (length > MAX_STEP) step = step.map((s) => (s * MAX_STEP) / length);
    let taken = false;
    for (let t = 1; t > 1e-4; t /= 2) {
      const next = p.measure(place(x, group.dims, group.dims.map((d, k) => x[d] + t * step[k])));
      if (next && Math.abs(p.target - next.value) < Math.abs(error)) {
        x = next.x;
        error = p.target - next.value;
        taken = true;
        break;
      }
    }
    if (!taken) break;
  }
  return Math.abs(error) <= p.tolerance ? x : null;
}

/**
 * How the number changes with each of `dims` at `x`, by central differences
 * over where the handles actually landed; a probe that changes nothing
 * (the lesson rounds the number) is tried again wider.
 */
function gradient(measure: Measure, x: readonly number[], value: number, dims: readonly number[]): number[] {
  return dims.map((d) => {
    for (const h of PROBES) {
      const up = measure(place(x, [d], [x[d] + h]));
      const down = measure(place(x, [d], [x[d] - h]));
      const hi = up ?? { x: [...x], value };
      const lo = down ?? { x: [...x], value };
      const run = hi.x[d] - lo.x[d];
      if (Math.abs(run) < 1e-12) continue;
      const slope = (hi.value - lo.value) / run;
      if (slope !== 0) return slope;
    }
    return 0;
  });
}

/** `x` with the coordinates in `dims` set to `values`. */
function place(x: readonly number[], dims: readonly number[], values: readonly number[]): number[] {
  const out = [...x];
  dims.forEach((d, k) => (out[d] = values[k]));
  return out;
}

const distance = (a: readonly number[], b: readonly number[]): number => Math.hypot(...a.map((v, i) => v - b[i]));

/**
 * The value a reader typed, or null when it is not a number. A comma may
 * stand for the decimal point, and a trailing degree sign is allowed.
 */
export function parseTyped(text: string): number | null {
  const cleaned = text.trim().replace(/°$/, "").replace(",", ".").replace(/^−/, "-");
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(cleaned)) return null;
  return Number(cleaned);
}

/** Half the last decimal place written in any of `texts`: how near a value must land to read as written. */
export function toleranceOf(...texts: string[]): number {
  const places = Math.max(0, ...texts.map((t) => /\.(\d+)/.exec(t)?.[1].length ?? 0));
  return 0.5 * 10 ** -places;
}
