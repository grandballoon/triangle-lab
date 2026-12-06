// Where the chrome of a lesson page goes, and the room it leaves the figure.
// Both kinds of page use it: the lab shell (shell.ts) and the standalone
// pages' chrome (page.ts). Pure: the window's size and what the page shows
// in, boxes in CSS pixels out; arrange.ts writes them onto the page.
//
// There are two arrangements.
//
//   wide     The idea column runs down the right, the formula band along the
//            bottom, and the figure sits between them under the top bar,
//            with the lesson's key number, if it has one, in a strip down its
//            left.
//   stacked  A phone held upright: the top bar takes two rows (pager, then
//            title), and the formula band and the idea column are stacked
//            along the bottom at full width, the column in as little height
//            as the idea needs (idea.ts), or as tall as the reader has dragged
//            it (sheet.ts). The key number takes a strip over the figure, and
//            the figure gets everything else.
//
// The top bar itself is laid out in CSS (nav.css), which keys its stacked
// rows off the `data-layout` attribute arrange.ts sets on <html>; the
// heights below are the ones that CSS draws.

import type { View } from "./draw.ts";
import { STAGE } from "./scene.ts";

export type LayoutMode = "wide" | "stacked";

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface LayoutInput {
  width: number;
  height: number;
  /** Width the docked curriculum rail takes from the left; 0 when it floats or is closed. */
  rail: number;
  /** Whether the formula band is shown. */
  formulas: boolean;
  /** Whether the lesson has a row of controls under the top bar (lab lessons only). */
  controls: boolean;
  /** Whether the lesson shows a key number beside its figure. */
  key?: boolean;
  /**
   * Height the stacked idea column needs (idea.ts `naturalHeight`), 0
   * before it has been measured, or Infinity for as much as the layout
   * allows.
   */
  column: number;
  /**
   * Height the reader dragged the stacked column to (sheet.ts), or null for
   * the height `column` asks. Kept within `ChromeLayout.columnRange`.
   */
  chosenColumn?: number | null;
}

export interface ChromeLayout {
  mode: LayoutMode;
  /** Short of room either way: thinner margins and a formula band without its heading. */
  compact: boolean;
  /** Gap between the chrome and the window's edges, and between pieces of chrome. */
  edge: number;
  column: Box;
  /** The heights the stacked column may be dragged between; null when wide. */
  columnRange: { min: number; max: number } | null;
  /** The lesson's key number, or null when it has none. */
  key: Box | null;
  /** The formula band, or null while it is not shown. */
  formulas: Box | null;
  /** Where the row of lesson controls starts and how wide it may run; its height is its own. */
  controls: { x: number; y: number; width: number };
  /**
   * How far above the window's bottom the curriculum rail stops, or null for
   * its own default (clear of the hands pill in the bottom-left corner).
   */
  railBottom: number | null;
  /** Where the lab fits its stage, margins included. */
  figure: Box;
  /**
   * The box a standalone page's canvas fills. Those lessons keep the top
   * LESSON_TOP_MARGIN of their canvas clear for the top bar themselves, so
   * the box starts that far above the bottom of the bar.
   */
  canvas: Box;
}

/** The fewest screen pixels a stage unit is ever drawn at. */
const MIN_STAGE_SCALE = 8;

/** Below this window width, and held upright, the page stacks (a phone). */
const STACK_BELOW_WIDTH = 700;
/** Below this window height a wide page is compact (a phone on its side). */
const COMPACT_BELOW_HEIGHT = 560;

const EDGE = { regular: 18, compact: 10 } as const;

/** The formula band's height, with and without its heading. */
const FORMULA_BAND_HEIGHT = { regular: 116, compact: 88 } as const;

/** What a standalone lesson keeps clear at the top of its canvas (each lesson's TOP_MARGIN). */
const LESSON_TOP_MARGIN = 64;

/** The key number's strip: its width beside the figure when wide, its height over it when stacked. */
const KEY = { width: 200, height: 64 } as const;

const WIDE = {
  /** Top of the idea column, just under the pager row. */
  columnTop: 60,
  /** Bottom of the top bar and the lab's controls row (lab.css #controls). */
  top: 104,
  /** The bar alone, as the standalone lessons have always assumed. */
  bar: LESSON_TOP_MARGIN,
} as const;

const STACKED = {
  /** Bottom of the two-row top bar (nav.css). */
  bar: 76,
  /** Height of the lab's controls row under it, gap included (lab.css #controls). */
  controls: 44,
  /** The column never shrinks below this, so a few lines show. */
  minColumn: 96,
  /** Nor, unless dragged taller, more than this share of the window; a longer idea scrolls. */
  maxColumnShare: 0.34,
  /** However tall the column is dragged, the figure keeps this much height. */
  minFigure: 120,
} as const;

const PANEL_WIDTH = { min: 250, max: 340, share: 0.25 } as const;

/** How wide the idea column is in a wide window this many CSS pixels across. */
function panelWidth(windowWidth: number): number {
  const { min, max, share } = PANEL_WIDTH;
  return Math.round(Math.min(max, Math.max(min, windowWidth * share)));
}

export function layoutChrome(input: LayoutInput): ChromeLayout {
  // A phone on its side is narrow too, but stacking there would leave the
  // figure a sliver between the bar and the column; it gets the column instead.
  const upright = input.height >= input.width;
  return input.width < STACK_BELOW_WIDTH && upright ? stacked(input) : wide(input);
}

function wide({ width, height, rail, formulas, key = false }: LayoutInput): ChromeLayout {
  const compact = height < COMPACT_BELOW_HEIGHT;
  const edge = compact ? EDGE.compact : EDGE.regular;
  const bandHeight = compact ? FORMULA_BAND_HEIGHT.compact : FORMULA_BAND_HEIGHT.regular;
  const band = formulas ? box(edge, height - edge - bandHeight, width - 2 * edge, bandHeight) : null;
  // Everything above the band, or above the bottom margin without one.
  const floor = (band?.y ?? height) - edge;

  const panel = panelWidth(width);
  const column = box(width - edge - panel, WIDE.columnTop, panel, floor - WIDE.columnTop);
  const right = column.x - edge;
  const left = edge + rail;
  const keyBox = key ? box(left, WIDE.top, KEY.width, floor - WIDE.top) : null;
  return {
    mode: "wide",
    compact,
    edge,
    column,
    columnRange: null,
    key: keyBox,
    formulas: band,
    controls: { x: left, y: WIDE.columnTop, width: right - left },
    railBottom: band ? height - floor : null,
    figure: span(keyBox ? keyBox.x + keyBox.width + edge : left, WIDE.top, right, floor),
    // Without a band the canvas runs to the bottom of the window, as it
    // always has: altitudes.ts writes its scroll hint along that edge. A
    // key number takes its strip off the canvas's left.
    canvas: span(keyBox ? keyBox.x + keyBox.width : rail, WIDE.bar - LESSON_TOP_MARGIN, right, band ? floor : height),
  };
}

function stacked({ width, height, formulas, controls, key = false, column: wanted, chosenColumn = null }: LayoutInput): ChromeLayout {
  const edge = EDGE.compact;
  const bandHeight = FORMULA_BAND_HEIGHT.compact;
  const top = STACKED.bar + (controls ? STACKED.controls : 0);
  const inner = width - 2 * edge;
  const keyBox = key ? box(edge, top, inner, KEY.height) : null;
  const figureTop = keyBox ? keyBox.y + keyBox.height : top;

  // Dragged up, the column stops where the figure would get too small to use.
  const above = figureTop + STACKED.minFigure + edge + (formulas ? bandHeight + edge : 0);
  const range = { min: STACKED.minColumn, max: Math.max(STACKED.minColumn, height - edge - above) };
  const asked = chosenColumn ?? Math.min(height * STACKED.maxColumnShare, wanted);
  const columnHeight = Math.round(Math.min(range.max, Math.max(range.min, asked)));
  const column = box(edge, height - edge - columnHeight, inner, columnHeight);
  const band = formulas ? box(edge, column.y - edge - bandHeight, inner, bandHeight) : null;
  const floor = (band ?? column).y - edge;
  return {
    mode: "stacked",
    compact: true,
    edge,
    column,
    columnRange: range,
    key: keyBox,
    formulas: band,
    controls: { x: edge, y: STACKED.bar, width: inner },
    // Floating over everything, the rail may run the window's full height.
    railBottom: edge,
    figure: span(edge, figureTop, width - edge, floor),
    // A key number takes its strip off the canvas's top.
    canvas: span(0, (keyBox ? figureTop : STACKED.bar) - LESSON_TOP_MARGIN, width, floor),
  };
}

function box(x: number, y: number, width: number, height: number): Box {
  return { x, y, width: Math.max(0, width), height: Math.max(0, height) };
}

/** The box between two corners. */
function span(left: number, top: number, right: number, bottom: number): Box {
  return box(left, top, right - left, bottom - top);
}

/**
 * How the lab fits its stage into the room the chrome leaves it (`figure`):
 * as large as the whole stage fits, centred, on a window `width`×`height`,
 * with the figure's text kept within the room's sides.
 */
export function stageView(figure: Box, width: number, height: number): View {
  const { x, y, width: w, height: h } = figure;
  const scale = Math.max(MIN_STAGE_SCALE, Math.min(w / (2 * STAGE.halfWidth), h / (2 * STAGE.halfHeight)));
  return { scale, ox: x + w / 2, oy: y + h / 2, width, height, room: { left: x, right: x + w } };
}
