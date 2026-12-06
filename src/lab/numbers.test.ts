import { describe, expect, it } from "vitest";
import { markSlots, numberAt, sameShape, splitNumbers } from "./numbers.ts";

describe("splitNumbers", () => {
  it("cuts a formula at its numbers and degree signs, but not inside command names or term ids", () => {
    expect(splitNumbers("\\htmlData{term=side2}{4.5} + \\tfrac12 x = 30^\\circ")).toEqual({
      text: ["\\htmlData{term=side2}{", "} + \\tfrac", " x = ", ""],
      numbers: ["4.5", "12", "30^\\circ"],
    });
  });
});

describe("markSlots", () => {
  it("marks each number with its place, but leaves a bare script or fraction argument whole", () => {
    expect(markSlots("a = 4.5, x^2 + \\tfrac12 = 30^\\circ")).toBe(
      "a = \\htmlData{slot=0}{4.5}, x^2 + \\tfrac12 = \\htmlData{slot=3}{30^\\circ}",
    );
  });
});

describe("numberAt", () => {
  it("reads a number by its place, with its own minus sign but not a subtraction's", () => {
    expect(numberAt("a = -3.5, b = 7 - 2", 0)).toBe(-3.5);
    expect(numberAt("a = -3.5, b = 7 - 2", 2)).toBe(2);
    expect(numberAt("30^\\circ", 0)).toBe(30);
    expect(numberAt("x", 0)).toBeNull();
  });
});

describe("sameShape", () => {
  it("compares formulas but for their numbers and their numbers' signs", () => {
    expect(sameShape("a = 3.1", "a = 3.14159")).toBe(true);
    expect(sameShape("m = 2", "m = -2")).toBe(true);
    expect(sameShape("a = 3", "b = 3")).toBe(false);
    expect(sameShape("7 - 2", "7 + 2")).toBe(false);
  });
});
