// Every lab lesson, exercised without a browser: built against a real Scene,
// its finished figure drawn onto a canvas stand-in that rejects non-finite
// coordinates, with every handle dragged around the stage and every control
// pressed. All text is typeset strictly, as written and as the panels mark it
// up (link.ts, numbers.ts), so a LaTeX typo fails here instead of showing up
// as red source text on screen.

import { describe, expect, it } from "vitest";
import { imageFaults } from "../images/check.ts";
import { chapters, lessons } from "../lessons.ts";
import { tagFaults } from "../uses/topics.ts";
import { Draw, type View } from "./draw.ts";
import { numberMovable } from "./figure-numbers.ts";
import { drawGrips } from "./grip.ts";
import { layoutChrome, stageView } from "./layout.ts";
import type { Feature } from "./highlight.ts";
import { linkTex, parseTermId, type TermRef } from "./link.ts";
import { richHtml, texHtml } from "./math.ts";
import { markSlots, splitNumbers } from "./numbers.ts";
import { ideaOf, Scene, STAGE, type Frame, type HandPoints, type LessonBuilder, type LessonView, type Readout } from "./scene.ts";

const modules = import.meta.glob<{ default: LessonBuilder }>("./lessons/*.ts", { eager: true });
const moduleSlugs = Object.keys(modules).map((path) => path.replace(/^.*\/(.+)\.ts$/, "$1"));
const labLessons = lessons.filter((l) => l.lab);

const VIEW: View = { scale: 50, ox: 500, oy: 350, width: 1000, height: 700 };

/** A 2D context that accepts every call but insists the numbers are real. */
function canvasStandIn(): CanvasRenderingContext2D {
  const check = (name: string, args: unknown[]): void => {
    for (const a of args.flat()) {
      if (typeof a === "number" && !Number.isFinite(a)) {
        throw new Error(`ctx.${name} received a non-finite number`);
      }
    }
  };
  return new Proxy({} as Record<string, unknown>, {
    get: (store, name: string) =>
      name in store ? store[name] : (...args: unknown[]) => check(name, args),
    set: (store, name: string, value) => {
      store[name] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
}

function frameWith(hands: HandPoints[] = []): Frame {
  return { time: 1.5, hands };
}

/** Every row the panels show: the formula band's, then the key number. */
const rowsOf = (view: LessonView, frame: Frame): Readout[] => [
  ...(view.readout?.(frame) ?? []),
  ...(view.key ? [view.key(frame)] : []),
];

/** Terms marked in a formula with scene.ts `term`. */
const termsIn = (tex: string): string[] => [...tex.matchAll(/\\htmlData\{term=([^}]+)\}/g)].map((m) => m[1]);

/**
 * Draw one frame and typeset its readouts, as the shell would. Returns the
 * readouts' terms that the figure drew no visible mark for.
 */
function show(view: LessonView, frame: Frame = frameWith()): string[] {
  const g = new Draw(canvasStandIn(), VIEW, "#38d9a9");
  view.draw(g, frame);
  const unmarked: string[] = [];
  for (const row of rowsOf(view, frame)) {
    if (row.label) richHtml(row.label, true, linkTex);
    texHtml(markSlots(linkTex(row.tex)), true);
    for (const t of [...termsIn(row.label ?? ""), ...termsIn(row.tex)]) {
      if (g.anchors(t).length === 0) unmarked.push(t);
    }
  }
  return unmarked;
}

/** The shapes a term `linkTex` found may light, by what its id says it names. */
const FITS: Record<TermRef["kind"], readonly Feature[] | null> = {
  point: ["point", "midpoint"],
  segment: ["segment", "arc"],
  // An angle by its mark or its corner; one named by its vertex alone may have neither.
  angle: ["angle", "point"],
  arc: ["arc"],
  polygon: ["polygon"],
  area: ["area"],
  // A printed value lights whatever mark prints it.
  symbol: null,
  number: null,
};

/**
 * Draw one frame and read every term in its idea and readouts. Returns each
 * term that lights a shape its id does not name, and each of the lesson's
 * own terms whose marks disagree about the kind of feature it is.
 */
function misfits(view: LessonView, frame: Frame = frameWith()): string[] {
  const g = new Draw(canvasStandIn(), VIEW, "#38d9a9");
  view.draw(g, frame);
  const rows = rowsOf(view, frame);
  const tex = [ideaOf(view).text, ...rows.flatMap((r) => [r.label ?? "", r.tex])].map(linkTex).join(" ");
  const wrong: string[] = [];
  for (const id of new Set(termsIn(tex))) {
    const kinds = new Set(g.shapes(id).filter((s) => s.kind !== "label").map((s) => s.kind));
    const ref = parseTermId(id);
    const fits = ref ? FITS[ref.kind] : null;
    if (fits && [...kinds].some((k) => !fits.includes(k))) wrong.push(`${id} lights ${[...kinds].join(", ")}`);
    if (!ref && kinds.size > 1) wrong.push(`${id} lights ${[...kinds].join(" and ")}`);
  }
  return wrong;
}

// A hand whose landmarks are spread over the stage, for lessons that read one.
const HAND: HandPoints = {
  side: "right",
  points: Array.from({ length: 21 }, (_, i) => ({ x: -3 + (i % 5) * 1.3, y: -2 + Math.floor(i / 5) })),
};

// The same hand mirrored, for lessons held between two.
const OTHER_HAND: HandPoints = { side: "left", points: HAND.points.map((p) => ({ x: -p.x, y: p.y })) };

const PROBES = [
  { x: 0, y: 0 },
  { x: -STAGE.halfWidth, y: -STAGE.halfHeight },
  { x: STAGE.halfWidth, y: STAGE.halfHeight },
  { x: -STAGE.halfWidth, y: STAGE.halfHeight },
  { x: STAGE.halfWidth, y: -STAGE.halfHeight },
  { x: 2.5, y: -1.5 },
];

describe("reading order", () => {
  it("has unique slugs", () => {
    const slugs = lessons.map((l) => l.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("has a module for every lab lesson, and an entry for every module", () => {
    expect([...moduleSlugs].sort()).toEqual(labLessons.map((l) => l.slug).sort());
  });

  it("has a page for every standalone lesson", () => {
    const pages = Object.keys(import.meta.glob("/*.html")).map((p) => p.replace(/^\/(.+)\.html$/, "$1"));
    for (const l of lessons.filter((x) => !x.lab)) expect(pages).toContain(l.slug);
  });

  it("names the main axioms of every chapter, once each", () => {
    for (const c of chapters) {
      expect(c.axioms.length, c.title).toBeGreaterThan(0);
      expect(new Set(c.axioms).size, c.title).toBe(c.axioms.length);
    }
  });
});

/** Phones held upright, from the smallest in use to the largest. */
const PHONES = [
  [320, 568],
  [375, 667],
  [430, 932],
] as const;

/**
 * Draw a frame, grips and all, as the shell would in a `width`×`height`
 * window, and return each line of text that would reach past the figure's
 * sides. The stand-in measures nothing, so text is sized as draw.ts guesses
 * it then, 0.6 of its size a character.
 */
function textPastFigure(view: LessonView, scene: Scene, frame: Frame, width: number, height: number): string[] {
  const chrome = layoutChrome({
    width,
    height,
    rail: 0,
    formulas: true,
    controls: scene.controls.length > 0,
    key: view.key !== undefined,
    column: 200,
  });
  const stage = stageView(chrome.figure, width, height);
  const state: Record<string, unknown> = {};
  const past: string[] = [];
  const ctx = new Proxy(state, {
    get: (store, name: string) => {
      if (name === "fillText") {
        return (text: string, x: number) => {
          const size = Number(/(\d+(?:\.\d+)?)px/.exec(String(store.font))?.[1]);
          const w = [...text].length * size * 0.6;
          const align = store.textAlign;
          const left = align === "left" ? x : align === "right" ? x - w : x - w / 2;
          if (left < stage.room!.left - 0.5 || left + w > stage.room!.right + 0.5) past.push(`${width}px: "${text}"`);
        };
      }
      return name in store ? store[name] : () => undefined;
    },
    set: (store, name: string, value) => {
      store[name] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  const g = new Draw(ctx, stage, "#38d9a9");
  view.draw(g, frame);
  drawGrips(ctx, g, scene);
  return past;
}

describe.each(labLessons.map((l) => [l.slug, l] as const))("lesson %s", (slug, meta) => {
  const build = modules[`./lessons/${slug}.ts`]?.default;
  const fresh = (): { scene: Scene; view: LessonView } => {
    const scene = new Scene(meta.accent);
    return { scene, view: build(scene) };
  };

  /** Run `check` once for every way the lesson's choices can be set, since what it shows may hang on them. */
  const everyChoice = (scene: Scene, check: () => void): void => {
    const choices = scene.controls.filter((c) => c.kind === "choice");
    const walk = (i: number): void => {
      if (i === choices.length) return check();
      const c = choices[i];
      const was = c.value;
      for (const option of c.options) {
        c.value = option;
        walk(i + 1);
      }
      c.value = was;
    };
    walk(0);
  };

  it("states its idea whole, for every choice", () => {
    const { scene, view } = fresh();
    everyChoice(scene, () => {
      const idea = ideaOf(view);
      expect(idea.title.trim()).not.toBe("");
      expect(idea.title).not.toContain("$");
      if (idea.subtitle !== undefined) {
        expect(idea.subtitle.trim()).not.toBe("");
        expect(idea.subtitle).not.toContain("$");
      }
      expect(idea.text.trim()).not.toBe("");
      richHtml(idea.text, true, linkTex);
    });
  });

  it("states its idea as a finished fact, not a task", () => {
    // The learner is shown one idea, whole; nothing asks them to work out
    // something they have not seen, or walks them through it in order.
    const { scene, view } = fresh();
    everyChoice(scene, () => {
      const { title, text } = ideaOf(view);
      const prose = text.replace(/\$[^$]*\$/g, "");
      expect(prose, title).not.toContain("?");
      expect(prose, title).not.toMatch(/(^|[.!]\s+)(Drag|Try|Find|Move|Watch|Slide|Pull|Push|Turn|Can you|Now)\b/);
      expect(`${title} ${prose}`, title).not.toMatch(/\bsteps?\b/i);
    });
  });

  it("lets the learner type its key number, when it has one", () => {
    const { scene, view } = fresh();
    const frame = frameWith();
    const key = view.key?.(frame);
    if (!key) return;
    const count = splitNumbers(key.tex).numbers.length;
    const slots = Array.from({ length: count }, (_, slot) => slot);
    expect(slots.some((slot) => numberMovable(scene, view, frame, { panel: "key", row: 0, slot })), key.tex).toBe(true);
  });

  it("marks the same numbers in its formulas whether or not their terms are found", () => {
    // The panels number a formula's numbers after finding its terms, and the
    // page reads a typed number back from the formula as the lesson wrote it,
    // so finding terms must neither add a number nor take one away.
    const { view } = fresh();
    for (const row of rowsOf(view, frameWith())) {
      expect(splitNumbers(linkTex(row.tex)).numbers, row.tex).toEqual(splitNumbers(row.tex).numbers);
    }
  });

  it("says what its idea is like and what it is for", () => {
    const { likes, uses } = fresh().view;
    expect(likes.length).toBeGreaterThan(0);
    expect(uses.length).toBeGreaterThan(0);
    for (const aside of [...likes, ...uses]) {
      expect(aside.title.trim()).not.toBe("");
      expect(aside.title).not.toContain("$");
      expect(aside.text.trim()).not.toBe("");
      richHtml(aside.text, true);
    }
    for (const { image } of uses) if (image) expect(imageFaults(image), image.caption).toEqual([]);
    for (const { title, tags } of uses) expect(tagFaults(tags), title).toEqual([]);
  });

  it("draws a mark for every formula term, for every choice", () => {
    const { scene, view } = fresh();
    everyChoice(scene, () => expect(show(view)).toEqual([]));
  });

  it("lights the kind of feature each term names, for every choice", () => {
    const { scene, view } = fresh();
    everyChoice(scene, () => expect(misfits(view)).toEqual([]));
  });

  it("starts inside the stage", () => {
    const { scene } = fresh();
    for (const h of scene.handles) {
      expect(Math.abs(h.x)).toBeLessThanOrEqual(STAGE.halfWidth);
      expect(Math.abs(h.y)).toBeLessThanOrEqual(STAGE.halfHeight);
    }
  });

  it("keeps its text inside the figure on a phone", () => {
    const { scene, view } = fresh();
    const past = PHONES.flatMap(([w, h]) => textPastFigure(view, scene, frameWith(), w, h));
    expect([...new Set(past)]).toEqual([]);
  });

  it("draws its figure with no hand, one hand or two in view", () => {
    const { view } = fresh();
    show(view);
    show(view, frameWith([HAND]));
    show(view, frameWith([HAND, OTHER_HAND]));
  });

  it("survives every handle being dragged anywhere", () => {
    const { scene, view } = fresh();
    for (const handle of scene.handles) {
      const home = { x: handle.x, y: handle.y };
      for (const probe of PROBES) {
        handle.set(probe);
        expect(Number.isFinite(handle.x) && Number.isFinite(handle.y)).toBe(true);
        show(view);
      }
      handle.set(home);
    }
    // And all of them shoved into the same corner at once.
    for (const handle of scene.handles) handle.set(PROBES[1]);
    show(view);
  });

  it("survives every control being used", () => {
    const { scene, view } = fresh();
    for (const control of scene.controls) {
      if (control.kind === "toggle") {
        control.on = !control.on;
        show(view);
        control.on = !control.on;
      } else if (control.kind === "choice") {
        for (const option of control.options) {
          control.value = option;
          show(view);
        }
      } else {
        control.run();
        show(view);
      }
    }
    scene.emptyDrag?.(40, -25);
    show(view);
  });
});
