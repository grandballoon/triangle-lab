// @vitest-environment jsdom
//
// The page around a lesson, driven through a DOM stand-in: the shell loads a
// lesson and fills its panels, a pointer drag moves a handle, a number typed
// into a formula moves the figure, and a hand — which reaches the page only
// as synthetic pointer events — can do the same and can press buttons.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HandsPanel } from "../hands/panel.ts";
import { PointerBridge } from "../hands/pointerBridge.ts";
import { SettingsStore } from "../hands/settings.ts";
import { railInset } from "../curriculum.ts";
import { chapters, lessons } from "../lessons.ts";
import { mountPager } from "../pager.ts";
import { toScreen, type View } from "./draw.ts";
import { angleAt, dist, fmt, inBox, toDeg } from "./geo.ts";
import { IDEA_TAB, IdeaColumn, LIKES_HEADING, USES_HEADING, USES_TAB, whenIdeaColumn } from "./idea.ts";
import { lesson, term, type Asides, type LessonBuilder, type LessonView, type Scene } from "./scene.ts";
import { Shell, type ShellElements } from "./shell.ts";

let frames: FrameRequestCallback[] = [];
let clock = 0;

/** Run the animation frames queued so far, `ms` later. */
function tick(ms = 16): void {
  clock += ms;
  const due = frames;
  frames = [];
  for (const f of due) f(clock);
}

function page(): ShellElements {
  document.body.innerHTML = `
    <canvas id="stage"></canvas>
    <span id="eyebrow"></span><h1 id="title"></h1><div id="controls"></div>
    <aside id="key" hidden></aside>
    <aside id="column"><div id="column-body"></div></aside>
    <section id="formulas"><div id="readouts"></div></section>
    <svg id="leader"></svg>`;
  const el = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
  return {
    canvas: el("stage"),
    eyebrow: el("eyebrow"),
    title: el("title"),
    controls: el("controls"),
    formulas: el("formulas"),
    readouts: el("readouts"),
    key: el("key"),
    column: el("column"),
    body: el("column-body"),
    leader: document.getElementById("leader") as unknown as SVGSVGElement,
  };
}

beforeEach(() => {
  frames = [];
  clock = 0;
  vi.stubGlobal("requestAnimationFrame", (f: FrameRequestCallback) => frames.push(f));
  vi.spyOn(performance, "now").mockImplementation(() => clock);
  // jsdom has no canvas; any object that swallows calls will do.
  const ctx = new Proxy({}, { get: () => () => undefined, set: () => true });
  HTMLCanvasElement.prototype.getContext = (() => ctx) as never;
});

/**
 * A lesson made for these tests, so they hang on nothing a real lesson may
 * change: a triangle whose apex C stays above its base AB, its angles and
 * base length in the band, and the angle at C as its key number.
 */
const triangle: LessonBuilder = lesson((s) => {
  const A = s.point(-4, -2, { label: "A", constrain: inBox(-6, -2, -3, -1) });
  const B = s.point(4, -2, { label: "B", constrain: inBox(2, 6, -3, -1) });
  const C = s.point(0, 3, { label: "C", constrain: inBox(-5, 5, 1, 4.5) });
  const angles = () => ({ a: toDeg(angleAt(B, A, C)), b: toDeg(angleAt(A, B, C)), c: toDeg(angleAt(A, C, B)) });
  const deg = (id: string, v: number): string => term(id, `${fmt(v)}^\\circ`);
  return {
    idea: { title: "Three angles, one sum", text: "The angles at $A$, $B$ and $C$ always add up to $180^\\circ$." },
    likes: [],
    uses: [],
    draw(g) {
      g.polygon([A, B, C]);
      g.angle(B, A, C, { label: true, term: "a" });
      g.angle(C, B, A, { label: true, term: "b" });
      g.angle(A, C, B, { label: true, term: "c" });
      g.along(A, B, fmt(dist(A, B)));
      // The angle sum, printed on the figure, so it is linked though no shape changes it.
      g.label({ x: 0, y: -4 }, "180°");
    },
    readout() {
      const { a, b, c } = angles();
      return [
        { label: "Angles", tex: `${deg("a", a)} + ${deg("b", b)} + ${deg("c", c)} = ${fmt(a + b + c)}^\\circ` },
        { label: "Base", tex: `AB = ${fmt(dist(A, B))}` },
      ];
    },
    key() {
      return { label: "Angle at C", tex: `\\angle C = ${deg("c", angles().c)}` };
    },
  };
});

function loaded(build: LessonBuilder = triangle): { shell: Shell; el: ShellElements; scene: Scene } {
  const el = page();
  const shell = new Shell(el, () => []);
  let scene!: Scene;
  shell.load({ eyebrow: "Angles", title: "Angles of a Triangle", accent: "#f472b6" }, (s) => {
    scene = s;
    return build(s);
  });
  tick();
  return { shell, el, scene };
}

/** `triangle` with its idea, asides or anything else changed. */
const withTriangle = (more: Partial<LessonView>): LessonBuilder => (s) => ({ ...triangle(s), ...more });

/** Where the shell puts a stage point, mirroring its layout for this window. */
function screenOf(shell: Shell, p: { x: number; y: number }): { x: number; y: number } {
  return toScreen((shell as unknown as { viewNow: View }).viewNow, p);
}

const pointer = (type: string, at: { x: number; y: number }, pointerType = "mouse"): PointerEvent =>
  new PointerEvent(type, { bubbles: true, clientX: at.x, clientY: at.y, pointerId: 7, pointerType });

describe("Shell", () => {
  it("shows the lesson's title, its idea whole, live formulas and its key number", () => {
    const { el } = loaded();
    expect(el.title.textContent).toBe("Angles of a Triangle");
    expect(el.body.querySelectorAll(".idea")).toHaveLength(1);
    expect(el.body.querySelector(".idea-title")!.textContent).toBe("Three angles, one sum");
    expect(el.body.querySelector(".idea-text .katex")).not.toBeNull();
    expect(el.body.querySelector(".step, .step-count")).toBeNull();
    expect(el.readouts.children).toHaveLength(2);
    expect(el.readouts.textContent).toContain("180");
    expect(el.key.hidden).toBe(false);
    expect(el.key.querySelector(".readout-label")!.textContent).toBe("Angle at C");
  });

  it("hides the key number for a lesson without one", () => {
    const { el } = loaded(withTriangle({ key: undefined }));
    expect(el.key.hidden).toBe(true);
    expect(el.key.children).toHaveLength(0);
  });

  it("says which idea is on show", () => {
    expect(new Shell(page(), () => []).currentIdea()).toBeNull();
    expect(loaded().shell.currentIdea()).toEqual({ title: "Three angles, one sum" });
  });

  it("shows the idea for the part a control picks, and follows it as the pick changes", () => {
    const el = page();
    const shell = new Shell(el, () => []);
    shell.load({ eyebrow: "Circles", title: "Parts", accent: "#38d9a9" }, (s) => {
      const part = s.choice("Part", ["radius", "chord"] as const);
      return { ...triangle(s), idea: () => ({ title: part.value, text: `A ${part.value}.` }) };
    });
    tick();
    expect(el.body.querySelector(".idea-title")!.textContent).toBe("radius");
    el.controls.querySelectorAll<HTMLButtonElement>(".chip")[1].click();
    tick();
    expect(el.body.querySelector(".idea-title")!.textContent).toBe("chord");
    expect(shell.currentIdea()).toEqual({ title: "chord" });
  });

  it("lists what a lesson's idea is like after the idea, folded", () => {
    const { el } = loaded(withTriangle({ likes: [{ title: "A walk round the block", text: "You turn $360^\\circ$ to face the way you set off." }] }));
    const asides = el.body.querySelectorAll(".aside");
    expect(asides).toHaveLength(1);
    const [likes] = asides;
    expect(likes.querySelector("summary h2")!.textContent).toBe(LIKES_HEADING);
    expect(likes.querySelector("h3")!.textContent).toBe("A walk round the block");
    expect((likes as HTMLDetailsElement).open).toBe(false);
    expect(likes.querySelector(".katex")).not.toBeNull();
    expect(el.body.lastElementChild).toBe(likes);
    expect(likes.previousElementSibling!.className).toBe("idea");
  });

  it("opens on the idea, with the lesson's uses under the next tab, each with its topics linking to the gallery", () => {
    const { el } = loaded(withTriangle({ uses: [{ title: "Surveying", text: "Turns add to $360^\\circ$.", tags: ["navigation", "carpentry"] }] }));
    const tabs = [...el.column.querySelectorAll<HTMLButtonElement>(".column-tab")];
    expect(tabs.map((t) => [t.textContent, t.getAttribute("aria-selected")])).toEqual([[IDEA_TAB, "true"], [USES_TAB, "false"]]);
    expect(el.column.hasAttribute("data-pane")).toBe(false);
    const pane = el.column.querySelector<HTMLElement>(".uses-pane")!;
    expect(pane.hidden).toBe(true);
    tabs[1].click();
    expect(pane.hidden).toBe(false);
    expect(el.column.hasAttribute("data-pane")).toBe(true);
    expect(pane.querySelector("h2")!.textContent).toBe(USES_HEADING);
    expect(pane.querySelector("h3")!.textContent).toBe("Surveying");
    expect(pane.querySelector(".katex")).not.toBeNull();
    // Topics in the order of TOPICS, whatever order the lesson wrote them in.
    expect([...pane.querySelectorAll<HTMLAnchorElement>(".topic-chip")].map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
      ["Carpentry", "uses.html?topic=carpentry"],
      ["Maps, surveying and navigation", "uses.html?topic=navigation"],
    ]);
    expect(pane.querySelector<HTMLAnchorElement>(".uses-more")!.getAttribute("href")).toBe("uses.html");
    expect(el.body.querySelector(".uses-pane, .aside-figure")).toBeNull();
  });

  it("shows neither what a lesson is like nor its uses, and no tabs, when the page has them hidden", () => {
    const el = page();
    const shell = new Shell(el, () => [], () => 0, { likes: false, uses: false });
    const asides = {
      likes: [{ title: "A walk round the block", text: "You turn." }],
      uses: [{ title: "Surveying", text: "Turns add up.", tags: [] }],
    };
    shell.load({ eyebrow: "Angles", title: "Angles of a Triangle", accent: "#f472b6" }, withTriangle(asides));
    tick();
    expect(el.body.querySelector(".aside")).toBeNull();
    expect(el.column.querySelector(".column-tabs, .uses-pane")).toBeNull();
    expect(el.body.querySelector(".idea")).not.toBeNull();
  });

  it("shows the uses but not what a lesson is like, when only that is hidden", () => {
    const column = document.createElement("aside");
    const host = document.createElement("div");
    column.append(host);
    const ideas = new IdeaColumn(host, { likes: false, uses: true });
    ideas.show({ title: "Idea", text: "Look." }, { likes: [{ title: "Like", text: "This." }], uses: [{ title: "Use", text: "That.", tags: [] }] });
    expect(host.querySelector(".aside")).toBeNull();
    expect([...column.querySelectorAll(".column-tab")].map((t) => t.textContent)).toEqual([IDEA_TAB, USES_TAB]);
  });

  it("opens each lesson on its idea, even after its uses were read, and has no Uses tab for a lesson without any", () => {
    const el = page();
    const shell = new Shell(el, () => []);
    const withUses = withTriangle({ uses: [{ title: "Surveying", text: "Turns.", tags: ["navigation"] }] });
    shell.load({ eyebrow: "Angles", title: "T", accent: "#f472b6" }, withUses);
    const [idea, uses] = el.column.querySelectorAll<HTMLButtonElement>(".column-tab");
    expect(idea.getAttribute("aria-selected")).toBe("true");
    uses.click();
    expect(el.column.hasAttribute("data-pane")).toBe(true);
    shell.load({ eyebrow: "Angles", title: "U", accent: "#f472b6" }, withUses);
    expect(idea.getAttribute("aria-selected")).toBe("true");
    expect(el.column.hasAttribute("data-pane")).toBe(false);
    expect(el.column.querySelectorAll(".column-tab")).toHaveLength(2);

    shell.load({ eyebrow: "Angles", title: "W", accent: "#f472b6" }, withTriangle({ uses: [] }));
    expect(uses.hidden).toBe(true);
    expect(el.column.hasAttribute("data-pane")).toBe(false);
  });

  it("shows a use's recommended picture under its text, captioned, and none for a use without one", () => {
    const { el } = loaded(
      withTriangle({
        uses: [
          { title: "Trusses", text: "Rigid.", tags: ["building"], image: { src: "/assets/truss.jpg", caption: "A roof truss.", alt: "Timber triangles." } },
          { title: "Ramps", text: "Sloped.", tags: ["building"], image: { src: "/assets/ramp.jpg", caption: "A ramp at a door." } },
          { title: "Surveying", text: "Angles.", tags: ["navigation"] },
        ],
      }),
    );
    const items = el.column.querySelectorAll(".uses-pane .aside-item");
    const figures = [...items].map((item) => {
      const figure = item.querySelector("figure.aside-figure");
      const img = figure?.querySelector("img");
      return (
        figure && {
          afterText: figure.previousElementSibling?.tagName,
          src: img?.getAttribute("src"),
          alt: img?.getAttribute("alt"),
          loading: img?.getAttribute("loading"),
          caption: figure.querySelector("figcaption")?.textContent,
        }
      );
    });
    expect(figures).toEqual([
      { afterText: "P", src: "/assets/truss.jpg", alt: "Timber triangles.", loading: "lazy", caption: "A roof truss." },
      { afterText: "P", src: "/assets/ramp.jpg", alt: "", loading: "lazy", caption: "A ramp at a door." },
      null,
    ]);
  });

  it("shows the idea's subtitle under its title, and none for an idea without one", () => {
    const sub = (el: ShellElements) => el.body.querySelector(".idea-subtitle");
    const { el } = loaded(withTriangle({ idea: { title: "T", subtitle: "Proves SSS", text: "Text." } }));
    expect(sub(el)!.textContent).toBe("Proves SSS");
    expect(sub(el)!.previousElementSibling!.className).toBe("idea-title");
    expect(sub(loaded().el)).toBeNull();
  });

  it("leaves out an aside a lesson gives nothing for", () => {
    const { el } = loaded(withTriangle({ likes: [] }));
    expect(el.body.querySelectorAll(".aside")).toHaveLength(0);
  });

  it("leads from a hovered formula term to its marks on the figure", () => {
    const el = page();
    const shell = new Shell(el, () => []);
    shell.load({ eyebrow: "Angles", title: "T", accent: "#f472b6" }, () => ({
      idea: { title: "One", text: "Look at $A$." },
      likes: [],
      uses: [],
      draw: (g) => g.point({ x: 1, y: 1 }, { term: "apex" }),
      readout: () => [{ tex: `${term("apex", "A")} + 1` }],
    }));
    tick();
    const lines = () => [...el.leader.querySelectorAll("line")].filter((l) => l.style.display !== "none");
    expect(lines()).toHaveLength(0);

    const apex = el.readouts.querySelector<HTMLElement>("[data-term='apex']")!;
    apex.dispatchEvent(pointer("pointermove", { x: 0, y: 0 }));
    tick();
    expect(lines()).toHaveLength(1);
    const end = screenOf(shell, { x: 1, y: 1 });
    expect(Number(lines()[0].getAttribute("x2"))).toBeCloseTo(end.x);
    expect(Number(lines()[0].getAttribute("y2"))).toBeCloseTo(end.y);
    expect(el.readouts.querySelector(".term-focus")).not.toBeNull();

    // The same symbol in the idea stands for the lesson's term.
    el.body.querySelector("[data-term='pt:A']")!.dispatchEvent(pointer("pointermove", { x: 0, y: 0 }));
    tick();
    expect(lines()).toHaveLength(1);
    expect(Number(lines()[0].getAttribute("x2"))).toBeCloseTo(end.x);

    el.canvas.dispatchEvent(pointer("pointermove", { x: 0, y: 0 }));
    tick();
    expect(lines()).toHaveLength(0);
  });

  it("leads from names and numbers in the idea and formulas to the figure, unless it does not show them", () => {
    const el = page();
    const shell = new Shell(el, () => []);
    const A = { x: -2, y: 0 };
    const B = { x: 2, y: 0 };
    shell.load({ eyebrow: "Lines", title: "T", accent: "#f472b6" }, () => ({
      idea: { title: "One", text: "Side $AB$ is not $CD$." },
      likes: [],
      uses: [],
      draw: (g) => {
        g.segment(A, B);
        g.along(A, B, "4");
        g.point(A, { label: "A" });
        g.point(B, { label: "B" });
      },
      readout: () => [{ tex: "AB = 4,\\ x = 9" }],
    }));
    tick();
    const lines = () => [...el.leader.querySelectorAll("line")].filter((l) => l.style.display !== "none");
    const at = (host: HTMLElement, id: string) => host.querySelector<HTMLElement>(`[data-term='${id}']`)!;

    at(el.body, "seg:A.B").dispatchEvent(pointer("pointermove", { x: 0, y: 0 }));
    tick();
    expect(lines()).toHaveLength(1);
    const middle = screenOf(shell, { x: 0, y: 0 });
    expect(Number(lines()[0].getAttribute("x2"))).toBeCloseTo(middle.x);
    expect(Number(lines()[0].getAttribute("y2"))).toBeCloseTo(middle.y);
    expect(at(el.body, "seg:A.B").classList.contains("term-focus")).toBe(true);

    at(el.readouts, "num:4").dispatchEvent(pointer("pointermove", { x: 0, y: 0 }));
    tick();
    expect(lines()).toHaveLength(1);

    // Nothing on the figure is CD or 9: not underlined, not lit, no leader.
    for (const [host, id] of [[el.body, "seg:C.D"], [el.readouts, "num:9"]] as const) {
      at(host, id).dispatchEvent(pointer("pointermove", { x: 0, y: 0 }));
      tick();
      expect(lines()).toHaveLength(0);
      expect(at(host, id).className).toBe("enclosing");
    }
    expect(at(el.body, "seg:A.B").classList.contains("term-linked")).toBe(true);
  });

  it("lights the hovered feature on the figure, and only its other mentions in the idea and formulas", () => {
    const styles: string[] = [];
    const recording = new Proxy({} as Record<string, unknown>, {
      get: (store, name: string) => (name in store ? store[name] : () => undefined),
      set: (store, name: string, value) => {
        if (name === "strokeStyle" || name === "fillStyle") styles.push(String(value));
        store[name] = value;
        return true;
      },
    });
    HTMLCanvasElement.prototype.getContext = (() => recording) as never;
    const el = page();
    const A = { x: -2, y: 0 };
    const B = { x: 2, y: 0 };
    const C = { x: 0, y: 2 };
    const shell = new Shell(el, () => []);
    shell.load({ eyebrow: "Lines", title: "T", accent: "#f472b6" }, () => ({
      idea: { title: "One", text: "Side $BA$ of $\\triangle ABC$; again $AB$, and $CA$." },
      likes: [],
      uses: [],
      draw: (g) => {
        g.polygon([A, B, C]);
        g.point(A, { label: "A" });
        g.point(B, { label: "B" });
        g.point(C, { label: "C" });
      },
      readout: () => [{ tex: "AB = 4" }, { tex: "[ABC] = 4" }, { tex: "\\triangle CBA" }],
    }));
    tick();
    const at = (host: Element, id: string) => host.querySelector<HTMLElement>(`[data-term='${id}']`)!;
    /** The terms gently lit, wherever they are, as host and id. */
    const echoed = () =>
      [...document.querySelectorAll<HTMLElement>(".term-echo")].map((t) => `${el.readouts.contains(t) ? "formulas" : "idea"} ${t.dataset.term}`);
    const highlight = () => styles.some((style) => style.includes("255, 250, 228"));
    expect(echoed()).toEqual([]);

    // From the idea: its other mentions there and in the formulas, never the hovered one.
    at(el.body, "seg:B.A").dispatchEvent(pointer("pointermove", { x: 0, y: 0 }));
    styles.length = 0;
    tick();
    expect(highlight()).toBe(true);
    expect(echoed()).toEqual(["idea seg:A.B", "formulas seg:A.B"]);

    // From the formulas: its mentions in the idea.
    at(el.readouts, "seg:A.B").dispatchEvent(pointer("pointermove", { x: 0, y: 0 }));
    tick();
    expect(echoed()).toEqual(["idea seg:B.A", "idea seg:A.B"]);

    // A triangle is not its area.
    at(el.body, "poly:A.B.C").dispatchEvent(pointer("pointermove", { x: 0, y: 0 }));
    tick();
    expect(echoed()).toEqual(["formulas poly:C.B.A"]);

    // Only the mentions light, never the formula rows that hold them.
    expect(el.readouts.querySelector(".readout-echo")).toBeNull();

    el.canvas.dispatchEvent(pointer("pointermove", { x: 0, y: 0 }));
    styles.length = 0;
    tick();
    expect(highlight()).toBe(false);
    expect(echoed()).toEqual([]);
  });

  it("holds the formulas' changing numbers, greyed, while a handle is dragged", () => {
    const { shell, el, scene } = loaded();
    const apex = scene.handles[2];
    const visible = () => [...el.readouts.querySelectorAll(".katex-html")].map((m) => m.textContent).join(" ");
    const before = visible();
    el.canvas.dispatchEvent(pointer("pointerdown", screenOf(shell, apex)));
    tick();
    el.canvas.dispatchEvent(pointer("pointermove", screenOf(shell, { x: apex.x - 2, y: apex.y + 0.5 })));
    tick();
    expect(visible()).toBe(before);
    expect(el.readouts.querySelector(".held")).not.toBeNull();

    el.canvas.dispatchEvent(pointer("pointerup", screenOf(shell, apex)));
    tick();
    expect(visible()).not.toBe(before);
    expect(el.readouts.querySelector(".held")).toBeNull();
    expect(el.readouts.querySelector(".settled")).not.toBeNull();
  });

  it("drags a handle with the pointer, within its constraint", () => {
    const { shell, el, scene } = loaded();
    const apex = scene.handles[2];
    const start = { x: apex.x, y: apex.y };
    el.canvas.dispatchEvent(pointer("pointerdown", screenOf(shell, start)));
    expect(apex.grabbed).toBe(true);
    el.canvas.dispatchEvent(pointer("pointermove", screenOf(shell, { x: start.x - 2, y: start.y + 1 })));
    expect(apex.x).toBeCloseTo(start.x - 2);
    expect(apex.y).toBeCloseTo(start.y + 1);
    // The apex may not drop to the base line.
    el.canvas.dispatchEvent(pointer("pointermove", screenOf(shell, { x: 0, y: -4 })));
    expect(apex.y).toBe(1);
    el.canvas.dispatchEvent(pointer("pointerup", screenOf(shell, { x: 0, y: -4 })));
    expect(apex.grabbed).toBe(false);
  });

  it("starts over on reset", () => {
    const { shell, el, scene } = loaded();
    scene.handles[2].set({ x: -5, y: 4 });
    shell.reset();
    tick();
    expect(el.readouts.children).toHaveLength(2);
    expect(el.key.textContent).toContain("Angle at C");
  });
});

describe("Shell, typing into a number", () => {
  /** The element of number `slot` in `host`'s row `row`. */
  const slot = (host: HTMLElement, row: number, n: number): HTMLElement =>
    host.children[row].querySelector<HTMLElement>(`[data-slot="${n}"]`)!;
  const input = (): HTMLInputElement | null => document.querySelector<HTMLInputElement>(".number-input");
  const type = (text: string, key = "Enter"): void => {
    const box = input()!;
    box.value = text;
    box.dispatchEvent(new Event("input"));
    box.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
  };
  /** Run frames until a typed number has moved the figure all the way. */
  const settle = (): void => {
    for (let i = 0; i < 60; i++) tick(16);
  };

  it("marks each number of a formula with its place, typeset", () => {
    const { el } = loaded();
    expect([...el.readouts.children[0].querySelectorAll("[data-slot]")].map((s) => s.getAttribute("data-slot"))).toEqual(["0", "1", "2", "3"]);
    expect(el.key.querySelector("[data-slot='0']")).not.toBeNull();
  });

  it("opens a box with the number's value when a linked number is pressed, and puts it back on Escape", () => {
    const { el, shell } = loaded();
    const c = slot(el.readouts, 0, 2);
    const shown = c.textContent!.replace(/[^\d.]/g, "");
    c.click();
    expect(input()!.value).toBe(shown);
    expect(shell.typing()).toBe(true);
    type("100", "Escape");
    expect(input()).toBeNull();
    expect(shell.typing()).toBe(false);
  });

  it("moves the figure so the number reads what was typed, every other number following", () => {
    const { el, scene } = loaded();
    const apex = scene.handles[2];
    const before = { x: apex.x, y: apex.y };
    slot(el.key, 0, 0).click();
    type("90");
    expect(input()).toBeNull();
    settle();
    expect(toDeg(angleAt(scene.handles[0], apex, scene.handles[1]))).toBeCloseTo(90, 0);
    expect(slot(el.key, 0, 0).textContent).toContain("90");
    expect(el.readouts.children[0].textContent).toContain("90");
    // One corner moved, the apex, as the least change that does it.
    expect({ x: apex.x, y: apex.y }).not.toEqual(before);
    expect(scene.handles[0].x).toBe(-4);
    expect(scene.handles[1].x).toBe(4);
  });

  it("refuses a value no triangle gives, keeping the box open and the figure still", () => {
    const { el, scene } = loaded();
    const before = scene.handles.map((h) => ({ x: h.x, y: h.y }));
    slot(el.key, 0, 0).click();
    type("190");
    expect(input()!.classList.contains("number-refused")).toBe(true);
    expect(document.querySelector(".number-note")!.textContent).toBe("No shape of this figure gives that value.");
    settle();
    expect(scene.handles.map((h) => ({ x: h.x, y: h.y }))).toEqual(before);
    type("not a number");
    expect(document.querySelector(".number-note")!.textContent).toBe("Type a number.");
  });

  it("says so, and opens nothing, for a number no shape changes", () => {
    const { el } = loaded();
    slot(el.readouts, 0, 3).click();
    expect(input()).toBeNull();
    expect(document.querySelector(".number-note")!.textContent).toBe("This number holds however the figure moves.");
  });

  it("opens nothing for a number the figure does not show", () => {
    // "AB = 8" is linked while the base's length is printed along it; with nothing drawn, it is not.
    const { el } = loaded(withTriangle({ draw: () => {} }));
    slot(el.readouts, 1, 0).click();
    expect(input()).toBeNull();
    expect(document.querySelector(".number-note")).toBeNull();
  });
});

describe("IdeaColumn, with a pane beside the idea", () => {
  it("heads the column with tabs that swap the idea for the pane", () => {
    document.body.innerHTML = `<aside id="column"><div id="column-body"></div></aside>`;
    const column = document.getElementById("column")!;
    const ideas = new IdeaColumn(document.getElementById("column-body")!);
    ideas.show({ title: "Idea", text: "Look." }, { likes: [], uses: [] });
    const pane = document.createElement("section");
    const shown = vi.fn();
    ideas.addPane("Explain", pane, shown);

    const tabs = [...column.querySelectorAll<HTMLButtonElement>(".column-tab")];
    expect(column.firstElementChild!.className).toBe("column-tabs");
    expect(tabs.map((t) => [t.textContent, t.getAttribute("aria-selected")])).toEqual([[IDEA_TAB, "true"], ["Explain", "false"]]);
    expect(column.lastElementChild).toBe(pane);
    expect(column.hasAttribute("data-pane")).toBe(false);

    tabs[1].click();
    expect(column.hasAttribute("data-pane")).toBe(true);
    expect(tabs[1].getAttribute("aria-selected")).toBe("true");
    expect(shown).toHaveBeenCalledOnce();
    // Stacked on a phone, the pane takes as much room as the layout gives.
    expect(ideas.naturalHeight()).toBe(Infinity);

    tabs[0].click();
    expect(column.hasAttribute("data-pane")).toBe(false);
    expect(column.querySelector(".idea-title")!.textContent).toBe("Idea");
  });

  it("puts the uses right after the idea, before panes added beside it, and keeps an open pane across lessons", () => {
    document.body.innerHTML = `<aside id="column"><div id="column-body"></div></aside>`;
    const column = document.getElementById("column")!;
    const ideas = new IdeaColumn(document.getElementById("column-body")!);
    const explain = document.createElement("section");
    ideas.addPane("Explain", explain);
    const asides: Asides = { likes: [], uses: [{ title: "Surveying", text: "Turns.", tags: ["navigation"] }] };
    ideas.show({ title: "Idea", text: "Look." }, asides);
    const tabs = () => [...column.querySelectorAll<HTMLButtonElement>(".column-tab")].map((t) => [t.textContent, t.getAttribute("aria-selected")]);
    expect(tabs()).toEqual([[IDEA_TAB, "true"], [USES_TAB, "false"], ["Explain", "false"]]);
    ideas.showPane(explain);
    ideas.show({ title: "Another", text: "Look again." }, asides);
    expect(tabs()).toEqual([[IDEA_TAB, "false"], [USES_TAB, "false"], ["Explain", "true"]]);
  });

  it("gives each pane a tab of its own, showing one at a time, and tells who asks when it shows a lesson", () => {
    document.body.innerHTML = `<aside id="column"><div id="column-body"></div></aside>`;
    const column = document.getElementById("column")!;
    const ideas = new IdeaColumn(document.getElementById("column-body")!);
    const found = vi.fn();
    whenIdeaColumn(found);
    expect(found).toHaveBeenCalledWith(ideas);
    const explain = document.createElement("section");
    const copy = document.createElement("section");
    ideas.addPane("Explain", explain);
    ideas.addPane("Copy", copy);
    const tabs = [...column.querySelectorAll<HTMLButtonElement>(".column-tab")];
    expect(tabs.map((t) => t.textContent)).toEqual([IDEA_TAB, "Explain", "Copy"]);
    expect([explain.hidden, copy.hidden]).toEqual([true, true]);

    tabs[2].click();
    expect([explain.hidden, copy.hidden]).toEqual([true, false]);
    expect(ideas.paneShown(copy)).toBe(true);
    ideas.showPane(explain);
    expect([explain.hidden, copy.hidden]).toEqual([false, true]);
    expect(tabs.map((t) => t.getAttribute("aria-selected"))).toEqual(["false", "true", "false"]);

    const shown = vi.fn();
    ideas.onShow(shown);
    ideas.show({ title: "Idea", text: "Look." }, { likes: [], uses: [] });
    expect(shown).toHaveBeenCalledOnce();
  });
});

describe("PointerBridge", () => {
  const still = { started: false, ended: false, active: false };
  const down = { started: true, ended: false, active: true };
  const held = { started: false, ended: false, active: true };
  const up = { started: false, ended: true, active: false };

  /** jsdom does no layout, so say what is under the cursor. */
  const under = (el: Element | null): void => {
    document.elementFromPoint = () => el;
  };
  // jsdom has no elementFromPoint of its own; leave none behind for later tests.
  afterEach(() => {
    Reflect.deleteProperty(document, "elementFromPoint");
  });

  it("lets a hand drag a handle through the shell", () => {
    const { shell, el, scene } = loaded();
    under(el.canvas);
    const bridge = new PointerBridge(true);
    const apex = scene.handles[2];
    const from = screenOf(shell, apex);
    const to = screenOf(shell, { x: apex.x + 1.5, y: apex.y });
    const expectedX = apex.x + 1.5;
    bridge.update("right", from, still);
    expect(apex.hover).toBe(true);
    bridge.update("right", from, down);
    bridge.update("right", to, held);
    bridge.update("right", to, up);
    expect(apex.x).toBeCloseTo(expectedX);
    expect(apex.grabbed).toBe(false);
  });

  it("clicks a button when a grab starts and ends on it", () => {
    document.body.innerHTML = `<button id="b">Go</button><button id="other">No</button>`;
    const button = document.getElementById("b")!;
    const other = document.getElementById("other")!;
    let clicks = 0;
    button.addEventListener("click", () => clicks++);
    const bridge = new PointerBridge(false);
    const at = { x: 10, y: 10 };

    under(button);
    bridge.update("left", at, still);
    expect(button.classList.contains("hand-hover")).toBe(true);
    bridge.update("left", at, down);
    bridge.update("left", at, up);
    expect(clicks).toBe(1);

    // Sliding off before letting go is not a click.
    bridge.update("left", at, down);
    under(other);
    bridge.update("left", at, up);
    expect(clicks).toBe(1);
  });

  it("lets only one hand press at a time in single-pointer mode", () => {
    document.body.innerHTML = `<div id="pad"></div>`;
    const pad = document.getElementById("pad")!;
    under(pad);
    const downs: number[] = [];
    pad.addEventListener("pointerdown", (e) => downs.push(e.pointerId));
    const bridge = new PointerBridge(false);
    bridge.update("left", { x: 1, y: 1 }, down);
    bridge.update("right", { x: 2, y: 2 }, down);
    expect(downs).toHaveLength(1);
    bridge.drop("left", { x: 1, y: 1 });
    bridge.update("right", { x: 2, y: 2 }, down);
    expect(downs).toHaveLength(2);
  });
});

describe("page chrome", () => {
  it("builds a pager whose links follow the reading order", () => {
    document.body.innerHTML = "";
    const at = lessons.findIndex((l) => l.slug === "triangle-angle-sum");
    const { prev, next } = mountPager("triangle-angle-sum");
    expect(prev).toBe(lessons[at - 1]);
    expect(next).toBe(lessons[at + 1]);
    expect(document.querySelector(".nav-step")!.textContent).toBe(`${at + 1} / ${lessons.length}`);
    expect(document.querySelectorAll("#nav a")).toHaveLength(1 + (prev ? 1 : 0) + (next ? 1 : 0));
    expect(mountPager("no-such-lesson")).toEqual({ prev: undefined, next: undefined });
    expect(document.getElementById("nav")).toBeNull();
  });

  it("lists the whole curriculum beside the pager, marked at the open lesson", () => {
    document.body.innerHTML = "";
    localStorage.clear();
    mountPager("triangle-angle-sum");
    const rail = document.getElementById("curriculum")!;
    const links = [...rail.querySelectorAll<HTMLAnchorElement>(".cur-lesson")];
    expect(links.map((a) => a.dataset.slug)).toEqual(lessons.map((l) => l.slug));
    expect(rail.querySelectorAll(".cur-axioms li")).toHaveLength(
      chapters.reduce((n, c) => n + c.axioms.length, 0),
    );

    const here = rail.querySelectorAll<HTMLAnchorElement>("[aria-current='page']");
    expect([...here].map((a) => a.dataset.slug)).toEqual(["triangle-angle-sum"]);
    expect(here[0].closest("details")!.open).toBe(true);

    // Moving on re-marks the same rail rather than building another.
    mountPager("exterior-angle");
    expect(document.querySelectorAll("#curriculum")).toHaveLength(1);
    expect(rail.querySelector<HTMLAnchorElement>("[aria-current='page']")!.dataset.slug).toBe(
      "exterior-angle",
    );
  });

  it("docks the rail on a wide screen and frees the room when hidden", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: () => {} }));
    localStorage.clear();
    mountPager("triangle-angle-sum");
    const rail = document.getElementById("curriculum")!;
    const toggle = document.querySelector<HTMLButtonElement>("#nav .nav-rail")!;
    const resized = vi.fn();
    window.addEventListener("resize", resized);

    if (rail.hidden) toggle.click();
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(railInset()).toBeGreaterThan(0);
    expect(document.documentElement.style.getPropertyValue("--rail-inset")).toBe(`${railInset()}px`);

    toggle.click();
    expect(rail.hidden).toBe(true);
    expect(railInset()).toBe(0);
    expect(resized).toHaveBeenCalled();
    expect(localStorage.getItem("triangle-lab:curriculum")).toBe("closed");

    window.removeEventListener("resize", resized);
    vi.unstubAllGlobals();
  });

  it("changes gesture settings from the panel's buttons", () => {
    document.body.innerHTML = "";
    const store = new SettingsStore(null);
    new HandsPanel(store);
    const press = (label: string): void => {
      const b = [...document.querySelectorAll<HTMLButtonElement>(".hands-sheet button")].find(
        (x) => x.textContent === label,
      );
      expect(b, label).toBeDefined();
      b!.click();
    };
    press("✊ Fist");
    expect(store.get().grab).toBe("fist");
    press("Left");
    expect(store.get().hands).toBe("left");
    press("Restore defaults");
    expect(store.get().grab).toBe("pinch");
    expect(document.querySelector(".hands-pill")!.textContent).toBe("Hands off");
  });

  it("turns the camera on and off from the panel", () => {
    document.body.innerHTML = "";
    let on = true;
    const listeners: (() => void)[] = [];
    const panel = new HandsPanel(new SettingsStore(null), {
      on: () => on,
      set: (next) => {
        on = next;
        for (const fn of listeners) fn();
      },
      subscribe: (fn) => void listeners.push(fn),
    });
    const cameraRow = (): HTMLElement =>
      [...document.querySelectorAll<HTMLElement>(".hands-row")].find(
        (r) => r.querySelector(".hands-label")!.textContent === "Camera",
      )!;
    const pressed = (): string => cameraRow().querySelector('[aria-pressed="true"]')!.textContent!;
    expect(pressed()).toBe("On");
    [...cameraRow().querySelectorAll("button")].find((b) => b.textContent === "Off")!.click();
    expect(on).toBe(false);
    expect(pressed()).toBe("Off");
    panel.setStatus("noCamera");
    expect(document.querySelector(".hands-pill")!.textContent).toBe("Camera off");
  });
});

describe("every lab lesson, in the shell", () => {
  const modules = import.meta.glob<{ default: LessonBuilder }>("./lessons/*.ts", { eager: true });
  const sources = import.meta.glob<string>("./lessons/*.ts", { eager: true, query: "?raw", import: "default" });
  const labLessons = lessons.filter((l) => l.lab);

  // A term is underlined as linked only when the figure shows it, so pointing
  // at one must always lead somewhere: the parallelogram's B and D, labelled
  // by their handles, once were linked yet led nowhere.
  it.each(labLessons.map((l) => [l.slug] as const))("%s leads from every linked term", (slug) => {
    const el = page();
    const shell = new Shell(el, () => []);
    shell.load({ eyebrow: "", title: slug, accent: "#38d9a9" }, (s) => modules[`./lessons/${slug}.ts`].default(s));
    tick();
    tick();
    const leaders = () => [...el.leader.querySelectorAll("line")].filter((l) => l.style.display !== "none").length;
    const dead: string[] = [];
    const linked = [el.body, el.readouts, el.key].flatMap((host) => [...host.querySelectorAll<HTMLElement>(".term-linked")]);
    for (const t of linked) {
      if (!t.isConnected) continue;
      t.dispatchEvent(pointer("pointermove", { x: 0, y: 0 }));
      tick();
      if (t.isConnected && t.classList.contains("term-linked") && leaders() === 0) dead.push(t.dataset.term ?? "");
    }
    document.documentElement.dispatchEvent(new PointerEvent("pointerleave"));
    expect(dead).toEqual([]);
  });

  // Arc names (⌢BD) are features like angles and sides: a lesson that names an
  // arc draws it, so pointing at the name must light it. The two secants'
  // lesson once coloured its far and near arcs while their names led nowhere.
  const arcLessons = labLessons.filter((l) => /\\frown|\\overparen|arcTex/.test(sources[`./lessons/${l.slug}.ts`] ?? ""));

  it("has lessons that name arcs", () => {
    expect(arcLessons.map((l) => l.slug)).toContain("secants-angle");
  });

  it.each(arcLessons.map((l) => [l.slug] as const))("%s leads from each arc it names to that arc", (slug) => {
    const el = page();
    const shell = new Shell(el, () => []);
    shell.load({ eyebrow: "", title: slug, accent: "#38d9a9" }, (s) => modules[`./lessons/${slug}.ts`].default(s));
    tick();
    tick();
    const leaders = () => [...el.leader.querySelectorAll("line")].filter((l) => l.style.display !== "none");
    const arcs = [el.body, el.readouts, el.key].flatMap((host) => [...host.querySelectorAll<HTMLElement>("[data-term^='arc:']")]);
    expect(arcs.length).toBeGreaterThan(0);
    const dead: string[] = [];
    for (const t of arcs) {
      t.dispatchEvent(pointer("pointermove", { x: 0, y: 0 }));
      tick();
      if (!t.classList.contains("term-linked") || leaders().length === 0) dead.push(t.dataset.term ?? "");
    }
    document.documentElement.dispatchEvent(new PointerEvent("pointerleave"));
    expect(dead).toEqual([]);
  });
});
