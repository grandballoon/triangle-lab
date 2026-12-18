// The chrome of a standalone lesson page. Each lesson HTML loads this as a
// second module script, so the lesson's own entry point stays about geometry
// and never has to know where it sits in the course or how it is driven. It
// builds what the lab page has around its figure, so the two kinds of lesson
// read alike:
//
//   - the top bar: the pager, the camera switch (cameraSwitch.ts), the
//     background photo (backdrop/), then the chapter and the lesson's name;
//   - the idea column on the right, holding the lesson's idea, stated whole
//     (directions.ts), with what it is like and its uses while the `likes` and
//     `uses` flags are on (flags.ts), and a tab beside it where Claude checks the learner's
//     explanation of the lesson (recall/explain-panel.ts), while the
//     `explain` flag is on (flags.ts);
//   - the formula band along the bottom, for a lesson with live formulas;
//   - the key number beside the figure, for a lesson that hinges on one
//     number (lab/formulas.css, "The key number");
//   - hand input, as synthetic pointers (src/hands).
//
// The lesson and this file talk through chrome.ts: this reads the lesson's
// formulas and key number from it. A standalone figure's numbers are not
// linked to it, so neither is editable here, unlike on the lab page.
//
// Where the column and the band go, and the room they leave the figure,
// comes from the layout both kinds of page share (lab/layout.ts): beside the
// figure on a wide screen, stacked under it on a phone. The box left for the
// canvas is published as `--stage-left`, `--stage-top`, `--stage-width` and
// `--stage-height`, which each page's #stage rule reads, and `resize` fires;
// the lesson refits its figure on the event.

import "katex/dist/katex.min.css";
import { mountBackdrop } from "./backdrop/index.ts";
import { mountCameraSwitch } from "./cameraSwitch.ts";
import { formulaRows, hasKey, keyRow } from "./chrome.ts";
import { railInset } from "./curriculum.ts";
import { asides } from "./asides.ts";
import { directions } from "./directions.ts";
import { flag } from "./flags-browser.ts";
import { startHands } from "./hands/index.ts";
import { Arranger } from "./lab/arrange.ts";
import { FormulaBand } from "./lab/formulas.ts";
import { layoutChrome } from "./lab/layout.ts";
import { SheetGrip } from "./lab/sheet-grip.ts";
import { IdeaColumn } from "./lab/idea.ts";
import { chapters, hrefOf, lessons, slugOfLocation } from "./lessons.ts";
import { mountPager } from "./pager.ts";
import { mountBeside } from "./recall/beside.ts";
import { mountRecall } from "./recall/capture.ts";
import { mountExplain } from "./recall/explain-panel.ts";
import { camera } from "./webcam.ts";

function mount(): void {
  const slug = slugOfLocation(location);
  const lesson = lessons.find((l) => l.slug === slug);
  const chapter = chapters.find((c) => lesson && c.lessons.includes(lesson));
  const idea = directions[slug] ?? { title: lesson?.name ?? "", text: "" };
  const root = document.documentElement.style;
  if (lesson) root.setProperty("--accent", lesson.accent);

  const topbar = element("header", "topbar");
  const heading = element("div", "heading");
  heading.append(element("span", "eyebrow", chapter?.title ?? ""), element("h1", "title", lesson?.name ?? ""));
  topbar.append(heading);
  document.body.append(topbar);
  const neighbours = mountPager(slug, topbar);
  mountCameraSwitch(topbar);
  mountBackdrop(topbar, document.getElementById("cam") as HTMLVideoElement);

  const column = element("aside", "column");
  column.setAttribute("aria-label", "Idea");
  const host = element("div", "column-body");
  column.append(host);
  document.body.append(column);

  // Questions noted here are asked from this lesson, and explanations are
  // checked against them.
  const here = () => (lesson ? { lesson: slug, step: 0, stepTitle: idea.title } : null);
  mountRecall(topbar, here);
  // A review sitting taken to the lesson, to check an answer here, beside it.
  mountBeside();
  const list = new IdeaColumn(host, { likes: flag("likes"), uses: flag("uses") });
  list.show(idea, asides[slug] ?? { likes: [], uses: [] });
  // Links from before lessons were a single idea may still ask for a step
  // (`#step-3`); every lesson now shows all of itself, so the hash is dropped.
  if (location.hash.startsWith("#step-")) history.replaceState(history.state, "", location.pathname + location.search);

  if (flag("explain")) mountExplain(list, here);

  const go = (delta: -1 | 1): void => {
    const to = delta === 1 ? neighbours.next : neighbours.prev;
    if (to) location.href = hrefOf(to);
  };

  window.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
  });

  // These pages are each built around a single drag, so one hand presses at
  // a time. The lesson gestures walk the course; there is nothing to reset
  // and no formula band to show or hide.
  startHands({
    video: document.getElementById("cam") as HTMLVideoElement,
    multiPointer: false,
    camera,
    onAction: (action) => {
      if (action === "next") go(1);
      else if (action === "previous") go(-1);
    },
  });

  const band = formulaRows() ? mountFormulaBand() : null;
  const key = hasKey() ? mountKey() : null;
  const arranger = new Arranger({ column, formulas: band?.section, key: key?.aside });
  const grip = new SheetGrip(column, () => fit());

  const fit = (): void => {
    const chrome = layoutChrome({
      width: window.innerWidth,
      height: window.innerHeight,
      rail: railInset(),
      formulas: band !== null,
      controls: false,
      key: key !== null,
      column: list.naturalHeight(),
      chosenColumn: grip.chosen(window.innerHeight),
    });
    grip.show(chrome);
    if (!arranger.apply(chrome)) return;
    // The band, or the stacked column, take the bottom-left corner the hands
    // pill sits in otherwise, so the pill moves to the top right, as on the
    // lab page.
    document.body.classList.toggle("hands-top", band !== null || chrome.mode === "stacked");
    const { x, y, width, height } = chrome.canvas;
    root.setProperty("--stage-left", `${x}px`);
    root.setProperty("--stage-top", `${y}px`);
    root.setProperty("--stage-width", `${width}px`);
    root.setProperty("--stage-height", `${height}px`);
    // The lesson sizes its figure on resize, and only then. This listener
    // hears the event too, and finds nothing left to move.
    window.dispatchEvent(new Event("resize"));
  };
  window.addEventListener("resize", fit);
  fit();

  // Typeset text and web fonts settle after the first layout, so on a phone
  // the height of the stacked column is kept up to date every frame, as the
  // lab shell does. The lesson's formulas and key number are refreshed in
  // the same frames.
  const pad = (): void => {
    fit();
    band?.rows.show(formulaRows() ?? []);
    const shown = keyRow();
    key?.rows.show(shown ? [shown] : []);
    requestAnimationFrame(pad);
  };
  requestAnimationFrame(pad);
}

/** Build the formula band, for a lesson with live numbers. */
function mountFormulaBand(): { section: HTMLElement; rows: FormulaBand } {
  const section = element("section", "formulas");
  section.setAttribute("aria-label", "Formulas");
  const rows = element("div", "readouts");
  section.append(element("h2", "", "Formulas"), rows);
  document.body.append(section);
  return { section, rows: new FormulaBand(rows) };
}

/** Build the key number's panel, for a lesson that hinges on one number. */
function mountKey(): { aside: HTMLElement; rows: FormulaBand } {
  const aside = element("aside", "key");
  aside.setAttribute("aria-label", "Key number");
  aside.hidden = true;
  document.body.append(aside);
  return { aside, rows: new FormulaBand(aside) };
}

function element(tag: string, id: string, text = ""): HTMLElement {
  const el = document.createElement(tag);
  if (id) el.id = id;
  el.textContent = text;
  return el;
}

mount();
