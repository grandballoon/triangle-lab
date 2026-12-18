import { describe, expect, it } from "vitest";
import { DEFAULT_FLAGS, formatOverrides, parseOverrides, resolveFlags, type Flags } from "./flags.ts";

const OFF: Flags = { explain: false, likes: false, uses: false };

describe("parseOverrides", () => {
  it("turns a named flag on and a minus-named one off", () => {
    expect(parseOverrides("explain")).toEqual({ explain: true });
    expect(parseOverrides("-explain")).toEqual({ explain: false });
  });

  it("drops names that are not flags, and blanks", () => {
    expect(parseOverrides(" explain , nonsense,,-other ")).toEqual({ explain: true });
    expect(parseOverrides("")).toEqual({});
    expect(parseOverrides("toString")).toEqual({});
  });

  it("reads back what formatOverrides writes", () => {
    expect(parseOverrides(formatOverrides({ explain: false }))).toEqual({ explain: false });
    expect(parseOverrides(formatOverrides({ explain: true }))).toEqual({ explain: true });
  });
});

describe("resolveFlags", () => {
  it("is the defaults with nothing stored and nothing asked", () => {
    expect(resolveFlags(OFF, null, null)).toEqual({ flags: OFF, store: null });
  });

  it("keeps the stored overrides when the address has none", () => {
    expect(resolveFlags(OFF, "explain", null)).toEqual({ flags: { ...OFF, explain: true }, store: "explain" });
  });

  it("takes the address's overrides over the stored ones, and stores them", () => {
    expect(resolveFlags(OFF, "explain", "-explain")).toEqual({ flags: OFF, store: "-explain" });
    expect(resolveFlags(OFF, null, "explain")).toEqual({ flags: { ...OFF, explain: true }, store: "explain" });
  });

  it("clears the stored overrides on an empty ?flags=", () => {
    expect(resolveFlags(OFF, "explain", "")).toEqual({ flags: OFF, store: null });
  });

  it("stores only names that are flags", () => {
    expect(resolveFlags(OFF, null, "nonsense,explain")).toEqual({ flags: { ...OFF, explain: true }, store: "explain" });
  });
});

describe("the defaults", () => {
  it("hide the Explain tab, what a lesson is like, and its uses", () => {
    expect(DEFAULT_FLAGS).toEqual({ explain: false, likes: false, uses: false });
  });
});
