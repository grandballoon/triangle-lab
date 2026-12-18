// The lab page around a lesson: it owns the canvas and the panels, turns
// pointer events into handle drags, and runs the frame loop. A lesson
// (scene.ts) only describes a figure; everything about putting it on screen
// and letting someone touch it lives here.
//
// Input is pointer events only. Hands arrive as synthetic pointers from
// src/hands, so this file has no gesture code.

import { capturePointer, releasePointer } from "../pointer.ts";
import { Draw, toStage, type View } from "./draw.ts";
import { lerp, sub, type Vec } from "./geo.ts";
import { Arranger } from "./arrange.ts";
import { FormulaBand } from "./formulas.ts";
import { paintHighlights } from "./highlight-paint.ts";
import { distinctShapes, leaderEnds } from "./highlight.ts";
import { drawGrips, pickRadius } from "./grip.ts";
import { liveHold, present, type Hold } from "./hold.ts";
import { layoutChrome, stageView } from "./layout.ts";
import { ALL_ASIDES, IdeaColumn, type AsidesShown } from "./idea.ts";
import { linkTex, sameFeatureAs, termAliases } from "./link.ts";
import { numberMovable, solveNumber } from "./figure-numbers.ts";
import { NumberEditor, type NumberPlace } from "./number-edit.ts";
import { markSlots } from "./numbers.ts";
import { SheetGrip } from "./sheet-grip.ts";
import { SpriteCache } from "./sprites.ts";
import { TermFocus } from "./terms.ts";
import {
  ideaOf,
  Scene,
  type Frame,
  type Handle,
  type HandPoints,
  type LessonBuilder,
  type LessonView,
} from "./scene.ts";

/** How long the figure takes to move to a number the reader typed. */
const RETARGET_SECONDS = 0.45;

/** Formula text as the panels typeset it: its terms found, then each number marked by its place. */
const prepare = (tex: string): string => markSlots(linkTex(tex));


export interface ShellElements {
  canvas: HTMLCanvasElement;
  eyebrow: HTMLElement;
  title: HTMLElement;
  controls: HTMLElement;
  formulas: HTMLElement;
  readouts: HTMLElement;
  /** The lesson's key number, beside the figure. */
  key: HTMLElement;
  /** The idea column, which the layout places. */
  column: HTMLElement;
  /** The scrolling part of the column the idea is built in. */
  body: HTMLElement;
  /** Click-through layer for the lines from a formula term to the figure. */
  leader: SVGSVGElement;
}

export interface LessonHeader {
  eyebrow: string;
  title: string;
  accent: string;
}

interface Drag {
  handle: Handle | null;
  /** Handle position minus pointer position at grab, so it does not jump. */
  offset: Vec;
  lastScreen: Vec;
}

interface Loaded {
  header: LessonHeader;
  build: LessonBuilder;
  scene: Scene;
  view: LessonView;
  loadedAt: number;
}

/** The handles moving to where a typed number put them. */
interface Tween {
  handles: Handle[];
  from: Vec[];
  to: Vec[];
  startedAt: number;
}

export class Shell {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly column: IdeaColumn;
  private readonly band: FormulaBand;
  private readonly keyPanel: FormulaBand;
  private readonly editor: NumberEditor;
  private readonly terms: TermFocus;
  private readonly arranger: Arranger;
  /** The grip that sizes the idea column on a phone. */
  private readonly grip: SheetGrip;
  private readonly sprites = new SpriteCache();
  private readonly drags = new Map<number, Drag>();
  private current: Loaded | null = null;
  private tween: Tween | null = null;
  /** The frame last drawn, which a typed number is measured in. */
  private lastFrame: Frame = { time: 0, hands: [] };
  private formulasShown = true;
  /** What the formula band holds still while the figure is dragged. */
  private hold: Hold = liveHold;
  /**
   * Found term ids that stand for one of the lesson's own terms in the
   * formulas shown last frame (link.ts `termAliases`): a symbol the lesson
   * marked leads to, and lights, that term's marks wherever it is written.
   */
  private aliases = new Map<string, string>();
  private shownControls = "";

  /**
   * @param hands Hands seen this frame in screen pixels, for lessons that
   *   measure the learner's own hand.
   * @param leftInset Width taken from the left of the window by chrome the
   *   figure must stay clear of (the docked curriculum rail), read each frame.
   * @param asides Which of a lesson's asides the idea column shows (idea.ts).
   */
  constructor(
    private readonly el: ShellElements,
    private readonly hands: () => readonly { side: "left" | "right"; screen: readonly Vec[] }[],
    private readonly leftInset: () => number = () => 0,
    asides: AsidesShown = ALL_ASIDES,
  ) {
    this.ctx = el.canvas.getContext("2d")!;
    this.column = new IdeaColumn(el.body, asides);
    this.band = new FormulaBand(el.readouts, prepare);
    this.keyPanel = new FormulaBand(el.key, prepare);
    this.editor = new NumberEditor(document, { band: el.readouts, key: el.key }, {
      movable: (place) => this.movable(place),
      set: (place, value, tolerance) => this.retarget(place, value, tolerance),
    });
    this.terms = new TermFocus(document, el.leader);
    this.arranger = new Arranger({ column: el.column, formulas: el.formulas, controls: el.controls, key: el.key });
    // The frame lays the page out each time; nothing more to do on a drag.
    this.grip = new SheetGrip(el.column, () => {});

    el.canvas.addEventListener("pointerdown", (e) => this.onDown(e));
    el.canvas.addEventListener("pointermove", (e) => this.onMove(e));
    el.canvas.addEventListener("pointerup", (e) => this.onUp(e));
    el.canvas.addEventListener("pointercancel", (e) => this.onUp(e));
    requestAnimationFrame((t) => this.frame(t));
  }

  /** Show a lesson, replacing whatever was there. */
  load(header: LessonHeader, build: LessonBuilder): void {
    const now = performance.now();
    const scene = new Scene(header.accent);
    this.current = {
      header,
      build,
      scene,
      view: build(scene),
      loadedAt: now,
    };
    this.drags.clear();
    this.tween = null;
    this.hold = liveHold;
    this.aliases = new Map();
    this.band.clear();
    this.keyPanel.clear();
    this.el.eyebrow.textContent = header.eyebrow;
    this.el.title.textContent = header.title;
    document.documentElement.style.setProperty("--accent", header.accent);
    this.renderControls();
    this.column.show(ideaOf(this.current.view), this.current.view);
  }

  /** Add a pane beside the idea in the idea column, under a tab of its own (idea.ts `addPane`). */
  addPane(label: string, pane: HTMLElement, onShow: () => void): void {
    this.column.addPane(label, pane, onShow);
  }

  /** The idea on show, or null before a lesson has loaded. */
  currentIdea(): { title: string } | null {
    const c = this.current;
    return c ? { title: ideaOf(c.view).title } : null;
  }

  /** Whether a number is being typed in, so the page keeps its keys out of the box. */
  typing(): boolean {
    return this.editor.editing();
  }

  /** Put the lesson back the way it started. */
  reset(): void {
    if (this.current) this.load(this.current.header, this.current.build);
  }

  toggleFormulas(): void {
    this.formulasShown = !this.formulasShown;
    this.el.formulas.hidden = !this.formulasShown;
  }

  // --- Layout ----------------------------------------------------------------

  /** Place the panels for this window, and fit the stage into the room they leave. */
  private layout(): View {
    const { canvas } = this.el;
    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const chrome = layoutChrome({
      width,
      height,
      rail: this.leftInset(),
      formulas: this.formulasShown,
      controls: (this.current?.scene.controls.length ?? 0) > 0,
      key: this.current?.view.key !== undefined,
      column: this.column.naturalHeight(),
      chosenColumn: this.grip.chosen(height),
    });
    this.arranger.apply(chrome);
    this.grip.show(chrome);
    return stageView(chrome.figure, width, height);
  }

  // --- Frame -----------------------------------------------------------------

  private frame(now: number): void {
    requestAnimationFrame((t) => this.frame(t));
    const c = this.current;
    const view = this.layout();
    this.viewNow = view;
    this.ctx.clearRect(0, 0, view.width, view.height);
    if (!c) return;

    this.moveTween(now);
    const hands: HandPoints[] = this.hands().map((h) => ({
      side: h.side,
      points: h.screen.map((p) => toStage(view, p)),
    }));
    const frame: Frame = { time: (now - c.loadedAt) / 1000, hands };
    this.lastFrame = frame;

    const focus = this.terms.current();
    const lit = focus ? (this.aliases.get(focus.id) ?? focus.id) : null;
    const g = new Draw(this.ctx, view, c.header.accent, { focus: lit, pictures: this.sprites });
    c.view.draw(g, frame);
    // A lesson may change a control itself (a button that resets a toggle);
    // keep the chips showing the truth.
    if (this.controlState(c.scene) !== this.shownControls) this.renderControls();
    // The idea may name what a control picked.
    this.column.update(ideaOf(c.view));
    const shown = present(this.hold, this.drags.size > 0, c.view.readout?.(frame) ?? []);
    this.hold = shown.hold;
    this.band.show(shown.rows);
    const key = c.view.key?.(frame);
    this.keyPanel.show(key ? [key] : []);
    this.aliases = termAliases([...shown.rows, ...(key ? [key] : [])].map((r) => r.tex).join(" "));
    const ways = (id: string): string[] => {
      const alias = this.aliases.get(id);
      return alias ? [id, alias] : [id];
    };
    // The grips' labels name points too (a handle labelled B), so note them
    // before working out what the hovered term lights, and paint them after,
    // over its highlight.
    g.noteOnly((silent) => drawGrips(silent, g, c.scene));
    const highlights = focus ? g.highlights(...ways(focus.id)) : [];
    paintHighlights(this.ctx, distinctShapes(highlights));
    g.unnoted(() => drawGrips(this.ctx, g, c.scene));
    this.terms.lead(focus, leaderEnds(highlights));
    this.terms.echo([this.el.body, this.el.readouts, this.el.key], focus && highlights.length > 0 ? sameFeatureAs(focus.id, this.aliases) : null);
    this.terms.showLinked((id) => g.anchors(...ways(id)).length > 0);
  }

  // --- Typed numbers -----------------------------------------------------------

  private movable(place: NumberPlace): boolean {
    const c = this.current;
    return c ? numberMovable(c.scene, c.view, this.lastFrame, place) : false;
  }

  /** Move the figure so the number at `place` reads `value`; false, leaving it be, when it cannot. */
  private retarget(place: NumberPlace, value: number, tolerance: number): boolean {
    const c = this.current;
    const to = c ? solveNumber(c.scene, c.view, this.lastFrame, place, value, tolerance) : null;
    if (!c || !to) return false;
    this.tween = { handles: to.handles, from: to.handles.map((h) => ({ x: h.x, y: h.y })), to: to.at, startedAt: performance.now() };
    return true;
  }

  /** Carry the handles along to where a typed number put them, easing in. */
  private moveTween(now: number): void {
    const t = this.tween;
    if (!t) return;
    const k = Math.min(1, (now - t.startedAt) / 1000 / RETARGET_SECONDS);
    const eased = 1 - (1 - k) ** 3;
    // Straight to the end at the last frame: the in-between points pass
    // through constraints that might bend the path, but never the end.
    t.handles.forEach((h, i) => h.set(k >= 1 ? t.to[i] : lerp(t.from[i], t.to[i], eased)));
    if (k >= 1) this.tween = null;
  }

  private viewNow: View = { scale: 1, ox: 0, oy: 0, width: 0, height: 0 };

  // --- Panels ----------------------------------------------------------------

  private controlState(scene: Scene): string {
    return scene.controls
      .map((c) => (c.kind === "toggle" ? String(c.on) : c.kind === "choice" ? c.value : ""))
      .join("|");
  }

  private renderControls(): void {
    const scene = this.current?.scene;
    if (!scene) return;
    this.shownControls = this.controlState(scene);
    const chip = (label: string, pressed: boolean | null, run: () => void): HTMLButtonElement => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = label;
      if (pressed !== null) b.setAttribute("aria-pressed", String(pressed));
      b.addEventListener("click", () => {
        run();
        this.renderControls();
      });
      return b;
    };

    const nodes: HTMLElement[] = [];
    for (const control of scene.controls) {
      if (control.kind === "toggle") {
        nodes.push(chip(control.label, control.on, () => (control.on = !control.on)));
      } else if (control.kind === "button") {
        nodes.push(chip(control.label, null, control.run));
      } else {
        const group = document.createElement("div");
        group.className = "chip-group";
        group.setAttribute("role", "group");
        group.setAttribute("aria-label", control.label);
        const name = document.createElement("span");
        name.className = "chip-group-label";
        name.textContent = control.label;
        group.append(
          name,
          ...control.options.map((option) => chip(option, control.value === option, () => (control.value = option))),
        );
        nodes.push(group);
      }
    }
    this.el.controls.replaceChildren(...nodes);
  }

  // --- Pointer input -----------------------------------------------------------

  private stagePoint(e: PointerEvent): Vec {
    const r = this.el.canvas.getBoundingClientRect();
    return toStage(this.viewNow, { x: e.clientX - r.left, y: e.clientY - r.top });
  }

  private onDown(e: PointerEvent): void {
    const scene = this.current?.scene;
    if (!scene) return;
    const p = this.stagePoint(e);
    const radius = pickRadius(e.pointerType) / this.viewNow.scale;
    const handle = scene.pick(p, radius);
    // A drag takes the figure from wherever a typed number was taking it.
    if (handle) this.tween = null;
    // One pointer per handle: a second hand cannot steal a point mid-drag.
    if (handle?.grabbed) return;
    if (!handle && !scene.emptyDrag) return;
    if (handle) handle.grabbed = true;
    this.drags.set(e.pointerId, {
      handle,
      offset: handle ? sub(handle, p) : { x: 0, y: 0 },
      lastScreen: { x: e.clientX, y: e.clientY },
    });
    capturePointer(this.el.canvas, e);
    this.el.canvas.classList.add("grabbing");
  }

  private onMove(e: PointerEvent): void {
    const scene = this.current?.scene;
    if (!scene) return;
    const p = this.stagePoint(e);
    const drag = this.drags.get(e.pointerId);
    if (!drag) {
      const radius = pickRadius(e.pointerType) / this.viewNow.scale;
      const over = scene.pick(p, radius);
      for (const h of scene.handles) h.hover = h === over;
      this.el.canvas.classList.toggle("can-grab", over !== null);
      return;
    }
    if (drag.handle) {
      drag.handle.set({ x: p.x + drag.offset.x, y: p.y + drag.offset.y });
    } else {
      scene.emptyDrag?.(e.clientX - drag.lastScreen.x, e.clientY - drag.lastScreen.y);
    }
    drag.lastScreen = { x: e.clientX, y: e.clientY };
  }

  private onUp(e: PointerEvent): void {
    const drag = this.drags.get(e.pointerId);
    if (!drag) return;
    if (drag.handle) drag.handle.grabbed = false;
    this.drags.delete(e.pointerId);
    releasePointer(this.el.canvas, e);
    if (this.drags.size === 0) this.el.canvas.classList.remove("grabbing");
  }
}
