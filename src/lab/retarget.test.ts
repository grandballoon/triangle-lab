// The search that moves a figure so one of its numbers reads a typed value,
// against plain functions standing for a figure's numbers, and against a
// real lesson through figure-numbers.ts.

import { describe, expect, it } from "vitest";
import { numberMovable, solveNumber } from "./figure-numbers.ts";
import build from "./lessons/exterior-angle.ts";
import { exactly } from "./geo.ts";
import { numberAt } from "./numbers.ts";
import { movable, parseTyped, solve, toleranceOf, type Measure } from "./retarget.ts";
import { Scene } from "./scene.ts";

/** A figure of two free points whose number is `f` of their coordinates. */
const free = (f: (x: readonly number[]) => number): Measure => (x) => ({ x: [...x], value: f(x) });

const groups = { single: [{ dims: [0, 1] }, { dims: [2, 3] }], combined: [{ dims: [0, 1, 2, 3] }] };

describe("solve", () => {
  it("reaches a target by moving one point, the one that moves least", () => {
    // The distance between the points; either can move, by the same amount.
    const measure = free(([ax, ay, bx, by]) => Math.hypot(bx - ax, by - ay));
    const x = solve({ measure, x0: [0, 0, 3, 4], ...groups, target: 10, tolerance: 0.05 })!;
    expect(Math.hypot(x[2] - x[0], x[3] - x[1])).toBeCloseTo(10, 2);
    // One of the two stayed put.
    expect(x.slice(0, 2).every((v, i) => v === [0, 0][i]) || x.slice(2).every((v, i) => v === [3, 4][i])).toBe(true);
  });

  it("moves several points when no one alone can reach the target", () => {
    // Each coordinate is held to [-1, 1]; the sum of all four reaches 3.5 only together.
    const clamp = (v: number): number => Math.max(-1, Math.min(1, v));
    const measure: Measure = (x) => {
      const held = x.map(clamp);
      return { x: held, value: held.reduce((s, v) => s + v, 0) };
    };
    const x = solve({ measure, x0: [0, 0, 0, 0], ...groups, target: 3.5, tolerance: 0.005 })!;
    expect(x.reduce((s, v) => s + v, 0)).toBeCloseTo(3.5, 2);
  });

  it("gives up on a target no figure reaches", () => {
    const measure = free(([ax, ay]) => Math.sin(ax) + Math.cos(ay));
    expect(solve({ measure, x0: [0, 0, 0, 0], ...groups, target: 5, tolerance: 0.05 })).toBeNull();
  });

  it("follows a number the figure rounds, by probing wider", () => {
    const measure = free(([ax]) => Math.round(ax * 10));
    const x = solve({ measure, x0: [0, 0, 0, 0], ...groups, target: 42, tolerance: 0.5 })!;
    expect(Math.round(x[0] * 10)).toBe(42);
  });

  it("picks the step of a stepped handle whose number is nearest", () => {
    const measure = free(([ax]) => ax * 3);
    const samples = [0, 1, 2, 3, 4].map((v) => [v, 0]);
    const x = solve({ measure, x0: [0, 0, 0, 0], single: [{ dims: [0, 1], samples }], combined: [], target: 9, tolerance: 0.5 })!;
    expect(x[0]).toBe(3);
  });

  it("refuses a number that does not read the same way once moved", () => {
    const measure: Measure = (x) => (x[0] > 1 ? null : { x: [...x], value: x[0] });
    expect(solve({ measure, x0: [0, 0, 0, 0], ...groups, target: 2, tolerance: 0.05 })).toBeNull();
  });
});

describe("movable", () => {
  it("tells a number the figure changes from one it holds", () => {
    expect(movable({ measure: free(([ax]) => ax), x0: [0, 0, 0, 0], ...groups })).toBe(true);
    expect(movable({ measure: free(() => 180), x0: [0, 0, 0, 0], ...groups })).toBe(false);
  });
});

describe("parseTyped and toleranceOf", () => {
  it("reads what a reader types, with a comma, a degree sign or a typeset minus", () => {
    expect(parseTyped(" 37.5 ")).toBe(37.5);
    expect(parseTyped("37,5°")).toBe(37.5);
    expect(parseTyped("−2")).toBe(-2);
    expect(parseTyped(".5")).toBe(0.5);
    expect(parseTyped("abc")).toBeNull();
    expect(parseTyped("")).toBeNull();
  });

  it("holds a value to half its last written place", () => {
    expect(toleranceOf("40")).toBe(0.5);
    expect(toleranceOf("40", "37.4")).toBeCloseTo(0.05);
    expect(toleranceOf("40.25", "37.4")).toBeCloseTo(0.005);
  });
});

describe("a lesson's numbers", () => {
  const fresh = () => {
    const scene = new Scene("#38d9a9");
    return { scene, view: build(scene) };
  };
  const frame = { time: 0, hands: [] };
  const key = { panel: "key", row: 0, slot: 0 } as const;

  it("moves the triangle so its exterior angle reads what was typed", () => {
    const { scene, view } = fresh();
    const before = scene.handles.map((h) => ({ x: h.x, y: h.y }));
    const to = solveNumber(scene, view, frame, key, 120, 0.5)!;
    expect(to).not.toBeNull();
    // Nothing moved yet: the caller moves the handles.
    expect(scene.handles.map((h) => ({ x: h.x, y: h.y }))).toEqual(before);
    to.handles.forEach((h, i) => h.set(to.at[i]));
    expect(exactly(() => numberAt(view.key!(frame).tex, 0))).toBeCloseTo(120, 1);
    expect(view.key!(frame).tex).toContain("120^\\circ");
  });

  it("refuses an exterior angle no triangle has, and leaves the figure be", () => {
    const { scene, view } = fresh();
    const before = scene.handles.map((h) => ({ x: h.x, y: h.y }));
    expect(solveNumber(scene, view, frame, key, 200, 0.5)).toBeNull();
    expect(scene.handles.map((h) => ({ x: h.x, y: h.y }))).toEqual(before);
  });

  it("knows the angle sum holds however the triangle moves", () => {
    const { scene, view } = fresh();
    // "α + β + γ = 180°": its last number is the sum.
    const sum = { panel: "band", row: 1, slot: 0 } as const;
    expect(numberMovable(scene, view, frame, sum)).toBe(false);
    expect(numberMovable(scene, view, frame, key)).toBe(true);
  });
});
