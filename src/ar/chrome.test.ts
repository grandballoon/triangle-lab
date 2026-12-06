// @vitest-environment jsdom
//
// The AR page's chrome against a DOM stand-in: the idea card shows the
// lesson's idea, the pose panel's sliders write the
// pose and follow it, and the lab page links to AR only for the lessons the
// AR page takes.

import { describe, expect, it } from "vitest";
import type { Idea } from "../lab/scene.ts";
import { IdeaCard } from "./card.ts";
import { dials } from "./dials.ts";
import { arLessons, arSlugOf } from "./lessons.ts";
import { mountArLink } from "./link.ts";
import { PosePanel, type PanelState } from "./panel.ts";
import { initialPose, type Pose } from "./pose.ts";

const el = <T extends HTMLElement>(tag: string): T => document.createElement(tag) as T;

describe("IdeaCard", () => {
  const idea: Idea = { title: "The tangent–chord angle", text: "The angle $\\theta$ is half the arc $AB$." };

  function mount() {
    const parts = {
      root: el("section"),
      toggle: el<HTMLButtonElement>("button"),
      body: el("div"),
      title: el("h2"),
      text: el("p"),
      readouts: el("div"),
    };
    const card = new IdeaCard(parts);
    card.show(idea);
    return { parts, card };
  }

  it("starts open, and folds to its caret and back", () => {
    const { parts } = mount();
    expect(parts.body.hidden).toBe(false);
    expect(parts.toggle.getAttribute("aria-expanded")).toBe("true");
    parts.toggle.click();
    expect(parts.body.hidden).toBe(true);
    expect(parts.root.classList.contains("folded")).toBe(true);
    expect(parts.toggle.getAttribute("aria-label")).toBe("Show the idea");
    parts.toggle.click();
    expect(parts.body.hidden).toBe(false);
    expect(parts.root.classList.contains("folded")).toBe(false);
  });

  it("shows the lesson's idea, typeset", () => {
    const { parts } = mount();
    expect(parts.title.textContent).toBe(idea.title);
    expect(parts.text.innerHTML).not.toBe("");
  });

  it("typesets the formulas, and leaves them be while they hold still", () => {
    const { parts, card } = mount();
    card.readouts([{ label: "Half the arc", tex: "\\tfrac12 = 1", tone: "good" }]);
    const row = parts.readouts.firstElementChild!;
    expect(row.className).toContain("tone-good");
    expect(row.querySelector(".katex")).not.toBeNull();
    card.readouts([{ label: "Half the arc", tex: "\\tfrac12 = 1", tone: "good" }]);
    expect(parts.readouts.firstElementChild).toBe(row);
  });
});

describe("PosePanel", () => {
  function mount() {
    const root = el("section");
    const toggle = el<HTMLButtonElement>("button");
    const body = el("div");
    root.hidden = true;
    let state: PanelState = {
      pose: initialPose({ width: 1200, height: 800 }, { width: 960, height: 600 }),
      mode: "move",
      backing: 1,
    };
    const panel = new PosePanel(
      root,
      toggle,
      body,
      {
        pose: (change: (p: Pose) => Pose) => (state = { ...state, pose: change(state.pose) }),
        mode: (mode) => (state = { ...state, mode }),
        backing: (backing) => (state = { ...state, backing }),
        face: () => {},
        reset: () => {},
      },
      false,
    );
    panel.show(state);
    return { root, toggle, body, panel, get: () => state };
  }

  it("starts folded when asked, and unfolds from its header", () => {
    const { root, toggle, body } = mount();
    expect(root.hidden).toBe(false);
    expect(body.hidden).toBe(true);
    toggle.click();
    expect(body.hidden).toBe(false);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
  });

  it("writes a slider into the pose, and follows the pose otherwise", () => {
    const { body, panel, get } = mount();
    const inputs = [...body.querySelectorAll<HTMLInputElement>("input[type=range]")];
    // A slider for each dial, and the sheet's.
    expect(inputs).toHaveLength(dials.length + 1);
    const tilt = inputs[dials.findIndex((d) => d.key === "tilt")];
    expect(Number(tilt.value)).toBeCloseTo(30);
    tilt.value = "-20";
    tilt.dispatchEvent(new Event("input"));
    expect(get().pose.tilt).toBeCloseTo((-20 * Math.PI) / 180);
    tilt.dispatchEvent(new Event("change"));
    panel.show({ ...get(), pose: { ...get().pose, tilt: 0.5 } });
    expect(Number(tilt.value)).toBeCloseTo((0.5 * 180) / Math.PI, 0);
  });

  it("picks what dragging does", () => {
    const { body, panel, get } = mount();
    const chips = [...body.querySelectorAll<HTMLButtonElement>(".chip")];
    chips.find((c) => c.textContent === "Lean")!.click();
    expect(get().mode).toBe("lean");
    panel.show(get());
    expect(chips.find((c) => c.textContent === "Lean")!.getAttribute("aria-pressed")).toBe("true");
  });

  it("fades the sheet behind the figure, down to nothing, and follows it otherwise", () => {
    const { body, panel, get } = mount();
    const sheet = [...body.querySelectorAll<HTMLInputElement>("input[type=range]")].at(-1)!;
    expect(sheet.closest("label")!.textContent).toContain("Sheet");
    expect(Number(sheet.value)).toBe(100);
    sheet.value = "0";
    sheet.dispatchEvent(new Event("input"));
    expect(get().backing).toBe(0);
    expect(sheet.closest("label")!.textContent).toContain("0%");
    sheet.dispatchEvent(new Event("change"));
    panel.show({ ...get(), backing: 0.4 });
    expect(Number(sheet.value)).toBe(40);
  });
});

describe("dials", () => {
  it("read back what they write", () => {
    const pose = initialPose({ width: 1200, height: 800 }, { width: 960, height: 600 });
    for (const dial of dials) {
      const v = (dial.min + dial.max) / 3;
      expect(dial.read(dial.write(pose, v))).toBeCloseTo(v);
    }
  });
});

describe("the way into AR", () => {
  it("is shown on the lab page only for the lessons the AR page takes", () => {
    const topbar = el("header");
    const show = mountArLink(topbar);
    const link = topbar.querySelector<HTMLAnchorElement>(".nav-ar")!;
    show("tangent-chord");
    expect(link.hidden).toBe(false);
    expect(link.getAttribute("href")).toBe("ar.html?lesson=tangent-chord");
    show("inscribed-angle");
    expect(link.hidden).toBe(true);
  });

  it("opens the lesson asked for, the first by default, and no other", () => {
    expect(arSlugOf("?lesson=tangent-chord")).toBe("tangent-chord");
    expect(arSlugOf("")).toBe(arLessons[0]);
    expect(arSlugOf("?lesson=inscribed-angle")).toBeNull();
  });
});
