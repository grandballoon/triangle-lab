import { describe, expect, it } from "vitest";
import { richHtml, texHtml } from "./lab/math.ts";
import type { Readout } from "./lab/scene.ts";
import {
  congruenceReadout,
  fortyFiveKey,
  fortyFiveReadouts,
  inequalityReadouts,
  pythagorasKey,
  pythagorasReadouts,
  similarReadouts,
  tableReadouts,
  thirtySixtyKey,
  thirtySixtyReadouts,
  tightness,
  trigReadouts,
} from "./readouts.ts";

/** Every row typesets without a KaTeX warning. */
function typesets(rows: readonly Readout[]): void {
  for (const row of rows) {
    texHtml(row.tex, true);
    if (row.label) richHtml(row.label, true);
  }
}

describe("inequalityReadouts", () => {
  it("checks a real triangle", () => {
    const rows = inequalityReadouts({ name: "right 3·4·5", a: 4, b: 3, c: 5 });
    expect(rows[0]).toEqual({
      label: "right 3·4·5: a real triangle: every sum wins",
      tex: "a = 4.00,\\ b = 3.00,\\ c = 5.00",
    });
    expect(rows.slice(1).map((r) => [r.tex, r.tone])).toEqual([
      ["a + b = 7.00 > 5.00 = c", "good"],
      ["b + c = 8.00 > 4.00 = a", "good"],
      ["c + a = 9.00 > 3.00 = b", "good"],
    ]);
    typesets(rows);
  });

  it("shows equality and a warning when the triangle lies flat", () => {
    const rows = inequalityReadouts({ name: "flat", a: 3, b: 2, c: 5 });
    expect(rows[0].label).toContain("degenerate");
    expect(rows[1]).toMatchObject({ tex: "a + b = 5.00 = 5.00 = c", tone: "warn" });
    typesets(rows);
  });

  it("marks a nearly flat triangle as tight", () => {
    const rows = inequalityReadouts({ name: "thin", a: 3, b: 2.2, c: 5 });
    expect(rows[0].label).toContain("nearly flat");
    expect(rows[1].tone).toBe("plain");
  });
});

describe("tightness", () => {
  it("grades the slack of an inequality", () => {
    expect(tightness(0)).toBe("flat");
    expect(tightness(0.3)).toBe("tight");
    expect(tightness(2)).toBe("slack");
  });
});

describe("pythagorasReadouts", () => {
  it("gives the legs and the hypotenuse they make", () => {
    const rows = pythagorasReadouts(3, 4);
    expect(rows.map((r) => r.tex)).toEqual(["a = 3.00,\\ b = 4.00", "c = \\sqrt{a^2 + b^2} = \\sqrt{25.00} = 5.00"]);
    typesets(rows);
  });

  it("keys the page on the squares on the legs adding up", () => {
    const key = pythagorasKey(3, 4);
    expect(key).toMatchObject({ tex: "a^2 + b^2 = 9.00 + 16.00 = 25.00 = c^2", tone: "good" });
    typesets([key]);
  });
});

describe("congruenceReadout", () => {
  const cell = (twoTriangles: boolean) =>
    congruenceReadout({
      key: twoTriangles ? "SSA" : "SAS",
      givens: [
        { name: "\\angle A", kind: "angle", value: 40 },
        { name: twoTriangles ? "BC" : "AC", kind: "side", value: 3 },
      ],
      twoTriangles,
    });

  it("lists the givens, the base first", () => {
    expect(cell(false).tex).toBe("AB = 4.00,\\quad \\angle A = 40^\\circ,\\quad AC = 3.00");
    typesets([cell(false), cell(true)]);
  });

  it("says what the givens settle", () => {
    expect(cell(false)).toMatchObject({ label: "SAS pins down one triangle", tone: "good" });
    expect(cell(true)).toMatchObject({ label: "SSA: the same givens fit two different triangles", tone: "warn" });
  });
});

describe("similarReadouts", () => {
  it("works each ratio out in every triangle, the learner's first", () => {
    const rows = similarReadouts(30, [4, 2]);
    expect(rows[0].tex).toBe("\\frac{\\text{opp}}{\\text{hyp}} = \\frac{2.00}{4.00} = \\frac{1.00}{2.00} = 0.500");
    expect(rows[3].tex).toBe("90^\\circ,\\quad \\theta = 30.0^\\circ,\\quad 90^\\circ - \\theta = 60.0^\\circ");
    typesets(rows);
  });
});

describe("trigReadouts", () => {
  it("builds the six ratios at A from the sides", () => {
    const rows = trigReadouts({ focus: "A", a: 3, b: 4 });
    expect(rows.map((r) => r.tex).slice(0, 4)).toEqual([
      "\\sin A = \\frac{\\text{opp}}{\\text{hyp}} = \\frac{a}{c} = \\frac{3.00}{5.00} = 0.600",
      "\\cos A = \\frac{\\text{adj}}{\\text{hyp}} = \\frac{b}{c} = \\frac{4.00}{5.00} = 0.800",
      "\\tan A = \\frac{\\text{opp}}{\\text{adj}} = \\frac{a}{b} = \\frac{3.00}{4.00} = 0.750",
      "\\csc A = \\frac{c}{a} = 1.667,\\quad \\sec A = \\frac{c}{b} = 1.250,\\quad \\cot A = \\frac{b}{a} = 1.333",
    ]);
    expect(rows[0].label).toContain("36.9^\\circ");
    typesets(rows);
  });

  it("trades opposite and adjacent at B, where sin B is cos A", () => {
    const rows = trigReadouts({ focus: "B", a: 3, b: 4 });
    expect(rows[0].tex).toBe("\\sin B = \\frac{\\text{opp}}{\\text{hyp}} = \\frac{b}{c} = \\frac{4.00}{5.00} = 0.800");
    expect(rows[4].tex).toBe("\\sin B = \\frac{b}{c} = \\cos A = 0.800");
    expect(rows).toHaveLength(5);
    typesets(rows);
  });
});

describe("fortyFiveReadouts", () => {
  it("finds the hypotenuse, and keys the page on the sides' ratio", () => {
    const rows = fortyFiveReadouts(2);
    expect(rows[0].tex).toBe("\\text{hyp} = \\sqrt{a^2 + a^2} = \\sqrt{8.00} = a\\sqrt{2} = 2.83");
    expect(fortyFiveKey(2).tex).toBe("a : a : a\\sqrt{2} = 2.00 : 2.00 : 2.83 = 1 : 1 : \\sqrt{2}");
    typesets([...rows, ...fortyFiveReadouts(3.4), fortyFiveKey(1.6)]);
  });
});

describe("thirtySixtyReadouts", () => {
  it("finds the long leg, and keys the page on the sides' ratio", () => {
    const rows = thirtySixtyReadouts(1);
    expect(rows[0].tex).toBe("\\text{long leg} = \\sqrt{(2a)^2 - a^2} = \\sqrt{3a^2} = a\\sqrt{3} = 1.73");
    expect(thirtySixtyKey(1).tex).toBe("a : a\\sqrt{3} : 2a = 1.00 : 1.73 : 2.00 = 1 : \\sqrt{3} : 2");
    typesets([...rows, ...thirtySixtyReadouts(1.8), thirtySixtyKey(0.9)]);
  });
});

describe("tableReadouts", () => {
  it("shows exact values on a landmark and lights its row of the table", () => {
    const rows = tableReadouts(30, 30);
    expect(rows[0]).toMatchObject({ tone: "good" });
    expect(rows[0].tex).toBe(
      "\\theta = 30^\\circ:\\quad \\sin = \\tfrac{1}{2},\\ \\cos = \\tfrac{\\sqrt{3}}{2},\\ \\tan = \\tfrac{\\sqrt{3}}{3},\\ " +
        "\\sec = \\tfrac{2\\sqrt{3}}{3},\\ \\csc = 2,\\ \\cot = \\sqrt{3}",
    );
    expect(rows.slice(2).map((r) => r.tone)).toEqual(["plain", "good", "plain", "plain", "plain"]);
    typesets(rows);
  });

  it("shows decimals between landmarks", () => {
    const rows = tableReadouts(37.4, null);
    expect(rows[0].tex).toBe(
      "\\theta = 37.4^\\circ:\\quad \\sin = 0.61,\\ \\cos = 0.79,\\ \\tan = 0.76,\\ \\sec = 1.26,\\ \\csc = 1.65,\\ \\cot = 1.31",
    );
    expect(rows.slice(2).every((r) => r.tone === "plain")).toBe(true);
    typesets(rows);
  });

  it("warns at the flat ends, where some ratios divide by zero", () => {
    for (const end of [0, 90]) {
      const rows = tableReadouts(end, end);
      expect(rows[0].tone).toBe("warn");
      expect(rows[0].tex).toContain("\\text{undefined}");
      typesets(rows);
    }
  });
});

