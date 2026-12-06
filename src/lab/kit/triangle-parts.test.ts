// Measuring round a triangle's edge.

import { describe, expect, it } from "vitest";
import { vec } from "../geo.ts";
import { edgeAt, perimeterOf, walkedPath, type Corners } from "./triangle-parts.ts";

// A 3-4-5 right triangle: AB = 3, BC = 5, CA = 4.
const T: Corners = [vec(0, 0), vec(3, 0), vec(0, 4)];

describe("the edge of a triangle", () => {
  it("measures the way round, and finds the point any distance along it", () => {
    expect(perimeterOf(T)).toBe(12);
    expect(edgeAt(T, 0)).toEqual(vec(0, 0));
    expect(edgeAt(T, 1.5)).toEqual(vec(1.5, 0));
    expect(edgeAt(T, 5.5)).toEqual(vec(1.5, 2));
    expect(edgeAt(T, 10)).toEqual(vec(0, 2));
    expect(edgeAt(T, 99)).toEqual(vec(0, 0));
  });

  it("traces the edge from A to any distance along it, corner by corner", () => {
    expect(walkedPath(T, 1)).toEqual([vec(0, 0), vec(1, 0)]);
    expect(walkedPath(T, 5.5)).toEqual([vec(0, 0), vec(3, 0), vec(1.5, 2)]);
    expect(walkedPath(T, 12)).toEqual([vec(0, 0), vec(3, 0), vec(0, 4), vec(0, 0)]);
  });
});
