// The idea column: the lesson's one idea, stated whole beside its finished
// figure, followed by an aside saying what the idea is like. Nothing here is
// a step to take or a problem to work through: the reader sees the idea and
// the figure that shows it at once.
//
// A lesson opens on its idea. What the lesson is used for sits under the next
// tab, right after the idea's at the head of the column. Each use names its
// topics, which link to the gallery of every lesson's uses by topic
// (uses.html).
//
// A page may give the column panes of their own beside the idea
// (`addPane`), such as the explanation Claude checks (recall/explain-panel.ts):
// a row of tabs then heads the column, and a pane, when chosen, takes the
// idea's place. A tool injected into the page rather than imported by it, as
// the copy editor is (dev/copy/pane.ts), finds the column with
// `whenIdeaColumn`.

import "./idea.css";
import { linkTex } from "./link.ts";
import { richHtml } from "./math.ts";
import type { Asides, Idea, Likeness, Use } from "./scene.ts";
import { galleryHref, topicChips, useFigure } from "../uses/markup.ts";

/** Room under the content when stacked, plus the column's border. */
const STACKED_BOTTOM_PX = 10;

export const IDEA_TAB = "Idea";
export const LIKES_HEADING = "What is this like?";
export const USES_HEADING = "What will we use this for?";
/** The tab the uses are under. */
export const USES_TAB = "Uses";

/** Which of a lesson's asides the column shows; a page sets these from its feature flags (flags.ts). */
export interface AsidesShown {
  /** "What is this like?", under the idea. */
  likes: boolean;
  /** The Uses tab. */
  uses: boolean;
}

/** Every aside shown. */
export const ALL_ASIDES: AsidesShown = { likes: true, uses: true };

/** Who has asked for the page's idea column before it was built. */
const waiting = new Set<(column: IdeaColumn) => void>();
let built: IdeaColumn | null = null;

/** Call `listener` with the page's idea column, now if it is built and otherwise once it is. */
export function whenIdeaColumn(listener: (column: IdeaColumn) => void): void {
  if (built) listener(built);
  else waiting.add(listener);
}

/** A pane beside the idea, and its tab. */
interface Pane {
  tab: HTMLButtonElement;
  pane: HTMLElement;
}

export class IdeaColumn {
  /** The idea's own section, rebuilt when the idea changes. */
  private section: HTMLElement;
  /** The idea as last shown, so an unchanged one is not typeset again. */
  private shownIdea = "";
  /** The row of tabs and the panes beside the idea, once a pane is added. */
  private tabs: { row: HTMLElement; idea: HTMLButtonElement; panes: Pane[] } | null = null;
  /** The lesson's uses, the first pane, under the tab after the idea's; added once a lesson has any. */
  private readonly uses: HTMLElement;
  /** The pane shown in the idea's place, or null while the idea shows. */
  private shown: HTMLElement | null = null;
  /** Who hears each time the column is built for a lesson. */
  private readonly shownListeners: (() => void)[] = [];

  /**
   * @param host The scrolling element the idea and its asides are built in.
   * @param asidesShown Which asides to show; one not shown is left out as if
   *   the lesson had none, so nothing of it is seen.
   */
  constructor(
    private readonly host: HTMLElement,
    private readonly asidesShown: AsidesShown = ALL_ASIDES,
  ) {
    const doc = host.ownerDocument;
    this.section = doc.createElement("article");
    this.uses = doc.createElement("section");
    this.uses.className = "uses-pane";
    this.uses.setAttribute("aria-label", USES_HEADING);

    built = this;
    for (const listener of waiting) listener(this);
    waiting.clear();
  }

  /** Call `listener` each time the column is built for a lesson, as when the lab swaps lessons in place. */
  onShow(listener: () => void): void {
    this.shownListeners.push(listener);
  }

  /**
   * Build the column for a lesson: its idea, what it is like, and its uses.
   * It opens on the idea, unless the reader has a pane other than the uses
   * open, as when the lab swaps lessons in place under an explanation.
   */
  show(idea: Idea, asides: Asides): void {
    const doc = this.host.ownerDocument;
    this.shownIdea = "";
    this.section = doc.createElement("article");
    this.section.className = "idea";
    this.update(idea);
    const nodes: HTMLElement[] = [this.section];
    if (this.asidesShown.likes && asides.likes.length > 0) nodes.push(likesSection(doc, asides.likes));
    this.host.replaceChildren(...nodes);
    this.showUses(this.asidesShown.uses ? asides.uses : []);
    this.host.scrollTop = 0;
    for (const listener of this.shownListeners) listener();
  }

  /** Show `idea` in place of the one shown, as when a control picks another part to name. */
  update(idea: Idea): void {
    const key = `${idea.title}\n${idea.subtitle ?? ""}\n${idea.text}`;
    if (key === this.shownIdea) return;
    this.shownIdea = key;
    const doc = this.host.ownerDocument;
    const title = doc.createElement("h2");
    title.className = "idea-title";
    title.textContent = idea.title;
    const parts: HTMLElement[] = [title];
    if (idea.subtitle) {
      const subtitle = doc.createElement("p");
      subtitle.className = "idea-subtitle";
      subtitle.textContent = idea.subtitle;
      parts.push(subtitle);
    }
    const text = doc.createElement("p");
    text.className = "idea-text";
    text.innerHTML = richHtml(idea.text, false, linkTex);
    parts.push(text);
    this.section.replaceChildren(...parts);
  }

  /**
   * Add a pane beside the idea, under a tab named `label`, after any added
   * before it; the first adds a tab back to the idea too. `onShow` hears
   * each time the pane is chosen.
   */
  addPane(label: string, pane: HTMLElement, onShow: () => void = () => {}): void {
    const column = this.host.parentElement;
    const tabs = this.ensureTabs();
    if (!column || !tabs) return;
    const other = this.tab(label, pane, onShow);
    tabs.row.append(other);
    pane.classList.add("column-pane");
    column.append(pane);
    tabs.panes.push({ tab: other, pane });
    this.showPane(this.shown);
  }

  /** A tab that shows `shows`, or the idea for null, telling `onShow`. */
  private tab(text: string, shows: HTMLElement | null, onShow: () => void = () => {}): HTMLButtonElement {
    const b = this.host.ownerDocument.createElement("button");
    b.type = "button";
    b.className = "column-tab";
    b.textContent = text;
    b.setAttribute("role", "tab");
    b.addEventListener("click", () => {
      this.showPane(shows);
      if (shows) onShow();
    });
    return b;
  }

  /** The row of tabs, built with a tab back to the idea the first time it is asked for. */
  private ensureTabs(): NonNullable<IdeaColumn["tabs"]> | null {
    if (this.tabs) return this.tabs;
    const column = this.host.parentElement;
    if (!column) return null;
    const row = this.host.ownerDocument.createElement("div");
    row.className = "column-tabs";
    row.setAttribute("role", "tablist");
    const idea = this.tab(IDEA_TAB, null);
    row.append(idea);
    // Under anything that heads the column (the grip, sheet-grip.ts).
    column.insertBefore(row, this.host);
    this.tabs = { row, idea, panes: [] };
    return this.tabs;
  }

  /**
   * Fill the uses pane for a lesson, adding its tab right after the idea's
   * the first time a lesson has uses, and leave the lesson on its idea rather
   * than its uses. A lesson without any hides the tab.
   */
  private showUses(uses: readonly Use[]): void {
    const doc = this.host.ownerDocument;
    this.uses.replaceChildren(...(uses.length > 0 ? usesContent(doc, uses) : []));
    let pane = this.tabs?.panes.find((p) => p.pane === this.uses);
    if (!pane && uses.length > 0) {
      const tabs = this.ensureTabs();
      const column = this.host.parentElement;
      if (!tabs || !column) return;
      pane = { tab: this.tab(USES_TAB, this.uses), pane: this.uses };
      tabs.idea.after(pane.tab);
      this.uses.classList.add("column-pane");
      column.append(this.uses);
      tabs.panes.unshift(pane);
    }
    if (!pane) return;
    pane.tab.hidden = uses.length === 0;
    this.uses.scrollTop = 0;
    this.showPane(this.shown === this.uses ? null : this.shown);
  }

  /** Show `pane`, one added beside the idea, in the idea's place; or, for null, the idea. */
  showPane(pane: HTMLElement | null): void {
    if (!this.tabs) return;
    this.shown = this.tabs.panes.some((p) => p.pane === pane) ? pane : null;
    this.tabs.idea.setAttribute("aria-selected", String(this.shown === null));
    for (const p of this.tabs.panes) {
      p.tab.setAttribute("aria-selected", String(p.pane === this.shown));
      p.pane.hidden = p.pane !== this.shown;
    }
    this.host.parentElement?.toggleAttribute("data-pane", this.shown !== null);
  }

  /** Whether `pane` is the one shown in the idea's place. */
  paneShown(pane: HTMLElement): boolean {
    return this.shown === pane;
  }

  /**
   * The column's height that shows the idea whole, with everything above it
   * (the grip, the tabs), for the stacked layout; 0 until laid out. With a
   * pane shown, as much as the layout gives: a pane is for writing in.
   */
  naturalHeight(): number {
    if (this.shown) return Infinity;
    const bottom = this.section.offsetTop + this.section.offsetHeight;
    return bottom > 0 ? this.host.offsetTop + bottom + STACKED_BOTTOM_PX : 0;
  }
}

/** What the lesson's idea is like, after the idea, collapsed at first and opened by its heading. */
function likesSection(doc: Document, items: readonly Likeness[]): HTMLElement {
  const section = doc.createElement("details");
  section.className = "aside";
  const summary = doc.createElement("summary");
  const head = doc.createElement("h2");
  head.textContent = LIKES_HEADING;
  summary.append(head);
  section.append(summary);
  for (const entry of items) {
    const item = doc.createElement("article");
    item.className = "aside-item";
    const title = doc.createElement("h3");
    title.textContent = entry.title;
    const text = doc.createElement("p");
    text.innerHTML = richHtml(entry.text);
    item.append(title, text);
    section.append(item);
  }
  return section;
}

/**
 * The uses pane's content: its heading, each use with its topics, text and
 * picture, and a link to every lesson's uses.
 */
function usesContent(doc: Document, uses: readonly Use[]): HTMLElement[] {
  const head = doc.createElement("h2");
  head.className = "uses-heading";
  head.textContent = USES_HEADING;
  const items = uses.map((use) => {
    const item = doc.createElement("article");
    item.className = "aside-item";
    const title = doc.createElement("h3");
    title.textContent = use.title;
    const text = doc.createElement("p");
    text.innerHTML = richHtml(use.text);
    item.append(title, topicChips(doc, use.tags), text);
    if (use.image) item.append(useFigure(doc, use.image));
    return item;
  });
  const more = doc.createElement("a");
  more.className = "uses-more";
  more.href = galleryHref(null);
  more.textContent = "Every lesson's uses, by topic";
  return [head, ...items, more];
}
