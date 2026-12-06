// Typing a value into a number the formula band or the key number shows.
//
// A number can be typed into when the figure shows what it measures: it sits
// inside a term the figure lights (terms.ts marks those `term-linked`), the
// same numbers that lead a line to the figure when pointed at. Pressing one
// opens a box over it with its value; Enter (or leaving the box) asks the
// page to make the number that value (`Retarget`), and Escape puts it back.
// The page moves the figure, and every other number follows, as a drag
// would have moved them.
//
// Each number is found by its place: which row of its panel, and which of
// that row's numbers (numbers.ts `markSlots`), so the page can read the same
// number back from the formula written afresh.

import type { NumberPlace } from "./figure-numbers.ts";
import { SLOT_ATTRIBUTE } from "./numbers.ts";
import { parseTyped, toleranceOf } from "./retarget.ts";

export type { NumberPlace } from "./figure-numbers.ts";

export interface Retarget {
  /** Whether moving the figure changes the number at `place` at all. */
  movable(place: NumberPlace): boolean;
  /** Move the figure so the number at `place` reads `value`, to within `tolerance`; false when it cannot. */
  set(place: NumberPlace, value: number, tolerance: number): boolean;
}

const REFUSED_CLASS = "number-refused";
/** How long a refusal's note stays up. */
const NOTE_MS = 2200;

export class NumberEditor {
  private input: HTMLInputElement | null = null;
  private note: HTMLElement | null = null;
  private noteTimer = 0;

  /**
   * @param panels The band's rows host and the key number's, each a parent
   *   of `.readout` rows in order.
   */
  constructor(
    private readonly doc: Document,
    panels: { band: HTMLElement; key: HTMLElement | null },
    private readonly retarget: Retarget,
  ) {
    for (const [panel, host] of Object.entries(panels) as ["band" | "key", HTMLElement | null][]) {
      host?.addEventListener("click", (e) => this.open(panel, host, e));
    }
  }

  /** Whether a box is open, so the page keeps its keys (the arrows, R, F) out of it. */
  editing(): boolean {
    return this.input !== null;
  }

  private open(panel: "band" | "key", host: HTMLElement, e: MouseEvent): void {
    const target = e.target instanceof Element ? e.target : null;
    const slotEl = target?.closest<HTMLElement>(`[${SLOT_ATTRIBUTE}]`);
    if (!slotEl || !slotEl.closest(".term-linked")) return;
    const rowEl = slotEl.closest(".readout");
    const row = rowEl ? [...host.children].indexOf(rowEl) : -1;
    const slot = Number(slotEl.getAttribute(SLOT_ATTRIBUTE));
    if (row < 0 || !Number.isInteger(slot)) return;
    const place = { panel, row, slot };
    const shown = (slotEl.textContent ?? "").replace(/[^\d.,−-]/g, "");
    if (!this.retarget.movable(place)) {
      this.say(slotEl, "This number holds however the figure moves.");
      return;
    }
    this.close();
    this.edit(slotEl, place, shown);
  }

  /** A box over `over`, holding `shown`, that sets the number at `place`. */
  private edit(over: HTMLElement, place: NumberPlace, shown: string): void {
    const box = over.getBoundingClientRect();
    const input = this.doc.createElement("input");
    input.className = "number-input";
    input.type = "text";
    input.inputMode = "decimal";
    input.value = shown;
    input.setAttribute("aria-label", "New value");
    const style = getComputedStyle(over);
    input.style.left = `${box.left - 6}px`;
    input.style.top = `${box.top - 4}px`;
    input.style.minWidth = `${box.width + 12}px`;
    input.style.height = `${box.height + 8}px`;
    input.style.fontSize = style.fontSize;
    input.style.width = `${Math.max(box.width + 12, (shown.length + 3) * parseFloat(style.fontSize) * 0.62)}px`;
    this.doc.body.append(input);
    this.input = input;
    input.focus();
    input.select();

    /** Set the number to what is typed; leaving the box gives up on a value that cannot be had, rather than holding the reader there. */
    const commit = (leaving: boolean): void => {
      if (this.input !== input) return;
      const typed = input.value;
      if (typed.trim() === shown) return this.close();
      const value = parseTyped(typed);
      const why =
        value === null
          ? "Type a number."
          : this.retarget.set(place, value, toleranceOf(typed, shown))
            ? null
            : "No shape of this figure gives that value.";
      if (why === null) return this.close();
      if (leaving) {
        this.say(input, why);
        this.close();
      } else this.refuse(input, why);
    };
    input.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter") commit(false);
      else if (e.key === "Escape") this.close();
    });
    input.addEventListener("input", () => input.classList.remove(REFUSED_CLASS));
    input.addEventListener("blur", () => commit(true));
  }

  private refuse(input: HTMLInputElement, why: string): void {
    input.classList.remove(REFUSED_CLASS);
    // Restart the shake.
    void input.offsetWidth;
    input.classList.add(REFUSED_CLASS);
    this.say(input, why);
    input.focus();
  }

  /** A short note under `el`, gone after a moment. */
  private say(el: Element, text: string): void {
    const box = el.getBoundingClientRect();
    this.note?.remove();
    const note = this.doc.createElement("div");
    note.className = "number-note";
    note.setAttribute("role", "status");
    note.textContent = text;
    note.style.left = `${box.left}px`;
    note.style.top = `${box.top - 8}px`;
    this.doc.body.append(note);
    this.note = note;
    clearTimeout(this.noteTimer);
    this.noteTimer = window.setTimeout(() => {
      note.remove();
      if (this.note === note) this.note = null;
    }, NOTE_MS);
  }

  private close(): void {
    const input = this.input;
    this.input = null;
    input?.remove();
  }
}
