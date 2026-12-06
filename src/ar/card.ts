// The AR page's idea card: the lesson's idea, stated whole, and its live
// formulas. It folds to a caret, so it leaves the figure clear.

import { richHtml, texHtml } from "../lab/math.ts";
import type { Idea, Readout } from "../lab/scene.ts";

export interface CardElements {
  root: HTMLElement;
  toggle: HTMLButtonElement;
  body: HTMLElement;
  title: HTMLElement;
  text: HTMLElement;
  readouts: HTMLElement;
}

export class IdeaCard {
  /** Typeset formulas by their source, since most do not change frame to frame. */
  private readonly typeset = new Map<string, string>();
  private shownRows = "";
  private shownIdea = "";

  constructor(private readonly el: CardElements) {
    el.toggle.addEventListener("click", () => this.setOpen(el.body.hidden));
    this.setOpen(true);
  }

  private setOpen(open: boolean): void {
    this.el.body.hidden = !open;
    this.el.root.classList.toggle("folded", !open);
    this.el.toggle.setAttribute("aria-expanded", String(open));
    this.el.toggle.setAttribute("aria-label", open ? "Hide the idea" : "Show the idea");
  }

  /** Show `idea`, typesetting it only when it changed. */
  show(idea: Idea): void {
    const key = `${idea.title}\n${idea.text}`;
    if (key === this.shownIdea) return;
    this.shownIdea = key;
    this.el.title.textContent = idea.title;
    this.el.text.innerHTML = richHtml(idea.text);
  }

  readouts(rows: readonly Readout[]): void {
    const key = rows.map((r) => `${r.label}|${r.tex}|${r.tone}`).join("\n");
    if (key === this.shownRows) return;
    this.shownRows = key;
    this.el.readouts.replaceChildren(
      ...rows.map((r) => {
        const row = document.createElement("div");
        row.className = `readout tone-${r.tone ?? "plain"}`;
        const label = document.createElement("span");
        label.className = "readout-label";
        label.textContent = r.label ?? "";
        const tex = document.createElement("span");
        tex.className = "readout-tex";
        tex.innerHTML = this.tex(r.tex);
        row.append(label, tex);
        return row;
      }),
    );
  }

  private tex(source: string): string {
    let html = this.typeset.get(source);
    if (html === undefined) {
      html = texHtml(source);
      if (this.typeset.size > 500) this.typeset.clear();
      this.typeset.set(source, html);
    }
    return html;
  }
}
