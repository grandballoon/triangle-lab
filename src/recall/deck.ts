// The recall deck: questions a learner leaves themselves while working
// through a lesson, to answer from memory later, and when each is next due.
//
// Pure: the time and new ids come in as arguments, so every rule here is
// tested by equality on values. store.ts persists a deck and shares it
// between tabs, capture.ts adds to it from a lesson page, and the recall page
// (page.ts) reviews it.
//
// The deck also holds the learner's free association (associate.ts), so it
// too is the same on every device: one piece of writing, and Claude's last
// reading of it, of which a merge keeps the newer copy. And it holds each
// lesson's explanation written on the lesson page (explain.ts), with Claude's
// last check of it, merged lesson by lesson the same way. And it holds the
// learner's standing answer to each question, as edited in the answers
// document (answers.ts). That is apart from the card, whose attempts stay a
// record of what was given at each review, so editing an answer on one device
// never competes in a merge with a grade given on another.
//
// Scheduling is a Leitner system. Each card sits in a box; recalling it moves
// it up a box and further out, a shaky answer moves it down one, and a miss
// sends it back to the start, due again at once.

import { lessons } from "../lessons.ts";

/** How an answer went, as the learner judged it after checking. */
export type Grade = "missed" | "shaky" | "recalled";

export const GRADES: readonly Grade[] = ["missed", "shaky", "recalled"];

/** One go at answering a card. */
export interface Attempt {
  at: number;
  /** What the learner wrote from memory; may be empty if they only thought it. */
  answer: string;
  grade: Grade;
  /**
   * What Claude made of the answer (check.ts), kept when the learner graded
   * it missed or shaky, so the next try can work from it.
   */
  claude?: Verdict;
}

/** Claude's reading of an answer: the grade it would give, and why. */
export interface Verdict {
  grade: Grade;
  /** A few sentences to the learner, with `$…$` for mathematics. */
  feedback: string;
  /**
   * Remarks on parts of the answer, as a reviewer comments on a document:
   * each on the words of the answer it quotes. Absent when there are none.
   */
  remarks?: Remark[];
}

/** A remark on part of an answer. */
export interface Remark {
  /** Words copied from the answer, which the remark is on. */
  quote: string;
  /** One sentence to the learner, with `$…$` for mathematics. */
  note: string;
}

/** A remark on a free association, with the lesson that teaches the point where there is one. */
export interface Note extends Remark {
  /** The slug of the lesson to look at, if any. */
  lesson?: string;
}

/** A lesson to take next, and why it is a short step from what the learner knows. */
export interface NextStep {
  lesson: string;
  /** One or two sentences to the learner, with `$…$` for mathematics. */
  why: string;
}

/** Claude's reading of a free association (associate.ts). */
export interface Reading {
  /** A few sentences to the learner on what they know and where it is thin. */
  feedback: string;
  /** What is wrong, on the words of the writing it quotes. */
  remarks: Note[];
  /** The shortest next steps, nearest first. */
  next: NextStep[];
}

/** The free association as kept in the deck, so every device holds the same. */
export interface Writing {
  /** What the learner has written; empty once they start afresh. */
  text: string;
  /** Claude's last reading, and the writing as it read it; null before any. */
  read: { text: string; reading: Reading } | null;
  /** Its last change, so the newer of two copies wins a merge. */
  updated: number;
}

/** A lesson's explanation (explain.ts) as kept in the deck, so every device holds the same. */
export interface KeptExplanation {
  /** The lesson's slug (lessons.ts). */
  lesson: string;
  /** What the learner has written; empty once they clear it. */
  text: string;
  /** Claude's last check that came back, and the explanation as it checked it; null before any. */
  checked: { text: string; verdict: Verdict } | null;
  /** Its last change, so the newer of two copies wins a merge. */
  updated: number;
}

/** A stretch of an answer, as offsets into it. */
export interface Span {
  start: number;
  end: number;
}

/** Claude's last check of a standing answer, of all of it or of one passage. */
export interface KeptCheck {
  /** The answer as it was sent. */
  text: string;
  /** The passage of `text` that was checked; absent when all of it was. */
  span?: Span;
  verdict: Verdict;
}

/** The learner's standing answer to a question, as edited in the answers document. */
export interface KeptResponse {
  /** The id of the card it answers. */
  card: string;
  /** What the learner has written; empty once they clear it. */
  text: string;
  /** Claude's last check of it, until the learner clears it; absent before any. */
  checked?: KeptCheck;
  /** Its last change, so the newer of two copies wins a merge. */
  updated: number;
}

/**
 * Where a question was asked: a lesson and the idea it had on show. The
 * field names are those of the synced deck, from when a lesson showed its
 * idea in numbered steps: `step` is 0 for a question asked since, and
 * `stepTitle` holds the idea's title.
 */
export interface Place {
  /** The lesson's slug (lessons.ts). */
  lesson: string;
  /** The step a question asked before lessons became single ideas was on, counted from 0; 0 since. */
  step: number;
  /** The title on show at the time (the idea's, or an old step's), kept in case the lesson changes. */
  stepTitle: string;
}

export interface Card extends Place {
  id: string;
  question: string;
  created: number;
  /** Last edit or answer, so the newer of two copies wins a merge. */
  updated: number;
  /** Leitner box: 0 until first recalled, rising with each success. */
  box: number;
  /** When the card is next asked. Due once this is not after now. */
  due: number;
  attempts: Attempt[];
  /**
   * When the learner marked the card to revisit, as a question they blank
   * out on; absent while it is not marked. Apart from the schedule: a mark
   * stays until they take it off.
   */
  revisit?: number;
}

/**
 * A card taken out of the deck, and when. It is kept so that merging with a
 * copy made before the removal, such as another device's, does not bring
 * the card back.
 */
export interface Removal {
  id: string;
  at: number;
}

export interface Deck {
  cards: Card[];
  removed: Removal[];
  /** The free association, once one has been written; absent says nothing, so never undoes another device's. */
  writing?: Writing;
  /** One per lesson explained, in order of slug; absent until one is written, and says nothing of another device's. */
  explanations?: KeptExplanation[];
  /** One per question answered in the document, in order of card id; absent until one is written, and says nothing of another device's. */
  responses?: KeptResponse[];
}

export const EMPTY_DECK: Deck = { cards: [], removed: [] };

export const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Days from an answer until a card in each box is asked again. Box 0 is due
 * at once: a new card, or one just missed.
 */
export const INTERVAL_DAYS: readonly number[] = [0, 1, 3, 7, 16, 35];

const TOP_BOX = INTERVAL_DAYS.length - 1;

/**
 * A card answered in the evening should be ready the next morning, not only
 * at the same hour a day later, so each interval falls due this much early.
 */
const EARLY_MS = 6 * 60 * 60 * 1000;

/** Longest question kept, so a stray paste cannot bloat storage. */
export const MAX_QUESTION = 2000;
export const MAX_ANSWER = 4000;
export const MAX_FEEDBACK = 2000;
/** Most remarks kept on one answer. */
export const MAX_REMARKS = 12;
/** Longest free association kept: pages of writing, but not a stray paste of a book. */
export const MAX_WRITING = 20_000;
/** Longest standing answer kept: an answer worked over in the document can outgrow one given in a review. */
export const MAX_RESPONSE = 20_000;
/** Most remarks kept on one reading: a long piece of writing has many lines. */
export const MAX_NOTES = 40;
/** Most lessons suggested as next steps. */
export const MAX_NEXT = 3;

/** A question as it will be stored: trimmed and capped. Empty means none. */
export function cleanQuestion(text: string): string {
  return text.trim().slice(0, MAX_QUESTION);
}

/** A new card for `question`, due at once, or null for a blank question. */
export function newCard(id: string, question: string, place: Place, now: number): Card | null {
  const text = cleanQuestion(question);
  if (!text) return null;
  return {
    id,
    question: text,
    lesson: place.lesson,
    step: place.step,
    stepTitle: place.stepTitle,
    created: now,
    updated: now,
    box: 0,
    due: now,
    attempts: [],
  };
}

/** Keep `writing` as the free association, or leave the deck as it is for none, or the same. */
export function setWriting(deck: Deck, writing: Writing | undefined): Deck {
  return !writing || writing === deck.writing ? deck : { ...deck, writing };
}

/** The explanation of `lesson` the deck holds, if any. */
export function explanationOf(deck: Deck, lesson: string): KeptExplanation | undefined {
  return deck.explanations?.find((e) => e.lesson === lesson);
}

/** Keep `kept` as its lesson's explanation, in place of any the deck holds. */
export function setExplanation(deck: Deck, kept: KeptExplanation): Deck {
  const others = (deck.explanations ?? []).filter((e) => e.lesson !== kept.lesson);
  return { ...deck, explanations: [...others, kept].sort(byLesson) };
}

/**
 * The standing answer to `card`: as edited in the document once it has been,
 * even to nothing, and until then the last answer written at a review.
 */
export function responseText(deck: Deck, card: Card): string {
  const kept = deck.responses?.find((r) => r.card === card.id);
  if (kept) return kept.text;
  return card.attempts.filter((a) => a.answer.trim() !== "").at(-1)?.answer ?? "";
}

/**
 * Keep `text` as the standing answer to card `id`. Nothing changes for a card
 * not in the deck, or text it already stands at. Each change is later than
 * the one it replaces, even on a device whose clock runs behind.
 */
export function setResponse(deck: Deck, id: string, text: string, now: number): Deck {
  const card = deck.cards.find((c) => c.id === id);
  const clean = text.slice(0, MAX_RESPONSE);
  if (!card || clean === responseText(deck, card)) return deck;
  const held = deck.responses?.find((r) => r.card === id);
  return keepResponse(deck, { ...held, card: id, text: clean, updated: laterThan(held, now) });
}

/**
 * Keep Claude's check of the standing answer to card `id`, or clear it with
 * null. The answer stays as it stands, and from here on is kept as edited.
 */
export function setResponseCheck(deck: Deck, id: string, checked: KeptCheck | null, now: number): Deck {
  const card = deck.cards.find((c) => c.id === id);
  const held = deck.responses?.find((r) => r.card === id);
  if (!card || (!checked && !held?.checked)) return deck;
  const kept: KeptResponse = { card: id, text: responseText(deck, card), updated: laterThan(held, now) };
  return keepResponse(deck, checked ? { ...kept, checked } : kept);
}

/** A time for a change to `held`: now, or just after it on a clock running behind. */
function laterThan(held: KeptResponse | undefined, now: number): number {
  return Math.max(now, (held?.updated ?? -1) + 1);
}

function keepResponse(deck: Deck, kept: KeptResponse): Deck {
  const others = (deck.responses ?? []).filter((r) => r.card !== kept.card);
  return { ...deck, responses: [...others, kept].sort(byCard) };
}

export function addCard(deck: Deck, card: Card): Deck {
  return { ...deck, cards: [...deck.cards.filter((c) => c.id !== card.id), card] };
}

/** Reword a card's question. A blank rewording leaves it as it was. */
export function editCard(deck: Deck, id: string, question: string, now: number): Deck {
  const text = cleanQuestion(question);
  if (!text) return deck;
  return mapCard(deck, id, (c) => (c.question === text ? c : { ...c, question: text, updated: now }));
}

/** Mark a card to revisit, or take the mark off. Marking a marked card keeps its first mark. */
export function markRevisit(deck: Deck, id: string, on: boolean, now: number): Deck {
  const held = deck.cards.find((c) => c.id === id);
  if (!held || on === (held.revisit !== undefined)) return deck;
  return mapCard(deck, id, (c) => {
    if (on) return { ...c, revisit: now, updated: now };
    const { revisit: _, ...rest } = c;
    return { ...rest, updated: now };
  });
}

/** Cards marked to revisit, longest marked first. */
export function revisitCards(deck: Deck): Card[] {
  return deck.cards
    .filter((c): c is Card & { revisit: number } => c.revisit !== undefined)
    .sort((a, b) => a.revisit - b.revisit || a.created - b.created);
}

export function removeCard(deck: Deck, id: string, now: number): Deck {
  if (!deck.cards.some((c) => c.id === id)) return deck;
  const { responses, ...rest } = deck;
  const left = (responses ?? []).filter((r) => r.card !== id);
  return {
    ...rest,
    cards: deck.cards.filter((c) => c.id !== id),
    removed: [...deck.removed.filter((r) => r.id !== id), { id, at: now }],
    ...(left.length > 0 ? { responses: left } : {}),
  };
}

/** The box a card moves to after an answer graded `grade`. */
export function nextBox(box: number, grade: Grade): number {
  if (grade === "recalled") return Math.min(box + 1, TOP_BOX);
  if (grade === "shaky") return Math.max(1, box - 1);
  return 0;
}

/** When a card in `box`, answered at `now`, is next due. */
export function dueAfter(box: number, now: number): number {
  const days = INTERVAL_DAYS[box] ?? 0;
  return days === 0 ? now : now + days * DAY_MS - EARLY_MS;
}

/**
 * Record an answer to a card and schedule its next asking. Claude's verdict
 * on it, if there is one, is kept only with a grade of missed or shaky:
 * there it says what to work on, and a recalled answer needs nothing more.
 */
export function answerCard(
  deck: Deck,
  id: string,
  answer: string,
  grade: Grade,
  now: number,
  claude: Verdict | null = null,
): Deck {
  return mapCard(deck, id, (c) => {
    const box = nextBox(c.box, grade);
    const attempt: Attempt = { at: now, answer: answer.trim().slice(0, MAX_ANSWER), grade };
    if (claude && grade !== "recalled") attempt.claude = claude;
    return { ...c, box, due: dueAfter(box, now), updated: now, attempts: [...c.attempts, attempt] };
  });
}

/** Cards due at `now`, longest waiting first. */
export function dueCards(deck: Deck, now: number): Card[] {
  return deck.cards.filter((c) => c.due <= now).sort(byDue);
}

/** When the next card not yet due falls due, or null when none is waiting. */
export function nextDue(deck: Deck, now: number): number | null {
  const later = deck.cards.filter((c) => c.due > now).map((c) => c.due);
  return later.length > 0 ? Math.min(...later) : null;
}

/** A lesson's cards, in the order its steps run and then as asked. */
export function lessonCards(deck: Deck, lesson: string): Card[] {
  return deck.cards.filter((c) => c.lesson === lesson).sort((a, b) => a.step - b.step || a.created - b.created);
}

/**
 * Two decks as one, as when importing a saved copy or syncing with another
 * device. Each question is taken from whichever deck changed it last: the
 * newer copy of a card, or its removal if that came later still.
 *
 * The free association is taken from whichever changed it last, and so is
 * each lesson's explanation, and each question's standing answer, unless the
 * question has been removed, when its answer goes with it.
 *
 * The order of the two decks never matters, and merging again changes
 * nothing, so devices that swap decks in any order end up holding the same.
 */
export function mergeDecks(ours: Deck, theirs: Deck): Deck {
  const latest = new Map<string, Entry>();
  for (const entry of [...entries(ours), ...entries(theirs)]) {
    const held = latest.get(entry.id);
    if (!held || later(entry, held)) latest.set(entry.id, entry);
  }
  const cards: Card[] = [];
  const removed: Removal[] = [];
  for (const entry of latest.values()) {
    if (entry.card) cards.push(entry.card);
    else removed.push({ id: entry.id, at: entry.at });
  }
  const merged: Deck = { cards: cards.sort(byCreated), removed: removed.sort((a, b) => a.at - b.at || compare(a.id, b.id)) };
  const writing = laterCopy(ours.writing, theirs.writing);
  const explanations = mergeExplanations(ours.explanations ?? [], theirs.explanations ?? []);
  const gone = new Set(merged.removed.map((r) => r.id));
  const responses = mergeResponses(ours.responses ?? [], theirs.responses ?? []).filter((r) => !gone.has(r.card));
  return withExtras(merged, writing, explanations, responses);
}

/** Each question's later standing answer of the two lists, in order of card id. */
function mergeResponses(ours: readonly KeptResponse[], theirs: readonly KeptResponse[]): KeptResponse[] {
  const latest = new Map<string, KeptResponse>();
  for (const kept of [...ours, ...theirs]) latest.set(kept.card, laterCopy(latest.get(kept.card), kept)!);
  return [...latest.values()].sort(byCard);
}

/** Each lesson's later explanation of the two lists, in order of slug. */
function mergeExplanations(ours: readonly KeptExplanation[], theirs: readonly KeptExplanation[]): KeptExplanation[] {
  const latest = new Map<string, KeptExplanation>();
  for (const kept of [...ours, ...theirs]) latest.set(kept.lesson, laterCopy(latest.get(kept.lesson), kept)!);
  return [...latest.values()].sort(byLesson);
}

/** `deck` with the free association, explanations and standing answers given, leaving out what there is none of. */
function withExtras(deck: Deck, writing: Writing | undefined, explanations: KeptExplanation[], responses: KeptResponse[]): Deck {
  return {
    ...deck,
    ...(writing ? { writing } : {}),
    ...(explanations.length > 0 ? { explanations } : {}),
    ...(responses.length > 0 ? { responses } : {}),
  };
}

/** The later of two copies of the free association, of one lesson's explanation, or of one standing answer. Ties go to the larger copy as text, so the choice is the same whichever deck each came from. */
function laterCopy<T extends { updated: number }>(a: T | undefined, b: T | undefined): T | undefined {
  if (!a || !b) return a ?? b;
  if (a.updated !== b.updated) return a.updated > b.updated ? a : b;
  return JSON.stringify(a) >= JSON.stringify(b) ? a : b;
}

/** Whether `a` and `b` hold the same questions, in the same states, and the same free association, explanations and standing answers. */
export function sameDeck(a: Deck, b: Deck): boolean {
  const keys = (d: Deck): string => entries(d).map(entryKey).sort().join("\n");
  const extras = (d: Deck): string => JSON.stringify([d.writing ?? null, d.explanations ?? [], d.responses ?? []]);
  return keys(a) === keys(b) && extras(a) === extras(b);
}

/** The questions whose state in `after` is not their state in `before`, and the free association, explanations and standing answers that changed. */
export function changedSince(before: Deck, after: Deck): Deck {
  const held = new Set(entries(before).map(entryKey));
  const fresh = (e: Entry): boolean => !held.has(entryKey(e));
  const changed: Deck = {
    cards: after.cards.filter((card) => fresh({ id: card.id, at: card.updated, card })),
    removed: after.removed.filter((r) => fresh({ ...r, card: null })),
  };
  const writing = after.writing && JSON.stringify(after.writing) !== JSON.stringify(before.writing ?? null) ? after.writing : undefined;
  const explained = new Set((before.explanations ?? []).map((e) => JSON.stringify(e)));
  const explanations = (after.explanations ?? []).filter((e) => !explained.has(JSON.stringify(e)));
  const answered = new Set((before.responses ?? []).map((r) => JSON.stringify(r)));
  const responses = (after.responses ?? []).filter((r) => !answered.has(JSON.stringify(r)));
  return withExtras(changed, writing, explanations, responses);
}

/** One question's state in a deck: a card, or the time it was removed. */
interface Entry {
  id: string;
  at: number;
  card: Card | null;
}

function entries(deck: Deck): Entry[] {
  return [
    ...deck.cards.map((card) => ({ id: card.id, at: card.updated, card })),
    ...deck.removed.map(({ id, at }) => ({ id, at, card: null })),
  ];
}

const entryKey = (e: Entry): string => (e.card ? JSON.stringify(e.card) : `${e.id} removed ${e.at}`);

/**
 * Whether `a` is the later state of a question than `b`. Ties go to a
 * removal, then to the larger copy as text, so the choice is the same
 * whichever deck each came from.
 */
function later(a: Entry, b: Entry): boolean {
  if (a.at !== b.at) return a.at > b.at;
  if (!a.card || !b.card) return !a.card && !!b.card;
  return JSON.stringify(a.card) > JSON.stringify(b.card);
}

// --- Stored form ------------------------------------------------------------

/** What is stored and exported, tagged so an unrelated file is not taken for a deck. */
export interface SavedDeck {
  kind: "triangle-lab/recall";
  version: 1;
  cards: Card[];
  /** Added after the first release; a deck saved before it has none. */
  removed: Removal[];
  /** Added later still; absent until a free association is written, and dropped unread by a page from before it. */
  writing?: Writing;
  /** Added later again, in the same way; absent until a lesson is explained. */
  explanations?: KeptExplanation[];
  /** Added later again, in the same way; absent until a question is answered in the document. */
  responses?: KeptResponse[];
}

export function saveDeck(deck: Deck): SavedDeck {
  return {
    kind: "triangle-lab/recall",
    version: 1,
    cards: deck.cards,
    removed: deck.removed,
    ...(deck.writing ? { writing: deck.writing } : {}),
    ...(deck.explanations?.length ? { explanations: deck.explanations } : {}),
    ...(deck.responses?.length ? { responses: deck.responses } : {}),
  };
}

/**
 * Read a deck back from anything: stored text, an imported file. Cards that
 * do not make sense are dropped and the rest kept. Returns null when `raw` is
 * not a saved deck at all.
 */
export function loadDeck(raw: unknown): Deck | null {
  if (!isObject(raw) || raw.kind !== "triangle-lab/recall" || !Array.isArray(raw.cards)) return null;
  const cards = raw.cards.map(loadCard).filter((c): c is Card => c !== null);
  const removed = Array.isArray(raw.removed) ? raw.removed.map(loadRemoval).filter((r) => r !== null) : [];
  const writing = readWriting(raw.writing) ?? undefined;
  const explanations = Array.isArray(raw.explanations) ? raw.explanations.flatMap(readKeptExplanation) : [];
  const responses = Array.isArray(raw.responses) ? raw.responses.flatMap(readKeptResponse) : [];
  // A deck read back is merged with nothing, so it is in the shape a merge
  // makes: one state per question, the last one, and the same for each
  // lesson's explanation and each standing answer.
  return mergeDecks(EMPTY_DECK, withExtras({ cards, removed }, writing, explanations, responses));
}

/** A kept standing answer as one element of a list, or none if `raw` is not one. */
export function readKeptResponse(raw: unknown): KeptResponse[] {
  if (!isObject(raw) || typeof raw.card !== "string" || !raw.card || typeof raw.text !== "string" || !isTime(raw.updated)) return [];
  const kept: KeptResponse = { card: raw.card, text: raw.text.slice(0, MAX_RESPONSE), updated: raw.updated };
  const checked = readKeptCheck(raw.checked);
  return [checked ? { ...kept, checked } : kept];
}

function readKeptCheck(raw: unknown): KeptCheck | null {
  if (!isObject(raw) || typeof raw.text !== "string") return null;
  const verdict = readVerdict(raw.verdict);
  if (!verdict) return null;
  const text = raw.text.slice(0, MAX_RESPONSE);
  if (raw.span === undefined) return { text, verdict };
  const span = readSpan(raw.span, text);
  return span ? { text, span, verdict } : null;
}

/** Read a stretch of `text`, or null if `raw` is not one holding some words. */
export function readSpan(raw: unknown, text: string): Span | null {
  if (!isObject(raw)) return null;
  const { start, end } = raw;
  if (!Number.isInteger(start) || !Number.isInteger(end)) return null;
  const [from, to] = [start as number, end as number];
  return from >= 0 && from < to && to <= text.length && text.slice(from, to).trim() ? { start: from, end: to } : null;
}

/** A kept explanation as one element of a list, or none if `raw` is not one. A check that is not one is dropped. */
export function readKeptExplanation(raw: unknown): KeptExplanation[] {
  if (!isObject(raw) || typeof raw.lesson !== "string" || !raw.lesson || typeof raw.text !== "string" || !isTime(raw.updated)) return [];
  const checked = isObject(raw.checked) && typeof raw.checked.text === "string" ? raw.checked : null;
  const verdict = checked ? readVerdict(checked.verdict) : null;
  return [
    {
      lesson: raw.lesson,
      text: raw.text.slice(0, MAX_ANSWER),
      checked: checked && verdict ? { text: String(checked.text).slice(0, MAX_ANSWER), verdict } : null,
      updated: raw.updated,
    },
  ];
}

/** Read a free association kept in a deck, or null if `raw` is not one. A reading that is not one is dropped. */
export function readWriting(raw: unknown): Writing | null {
  if (!isObject(raw) || typeof raw.text !== "string" || !isTime(raw.updated)) return null;
  const read = isObject(raw.read) && typeof raw.read.text === "string" ? raw.read : null;
  const reading = read ? readReading(read.reading) : null;
  return {
    text: raw.text.slice(0, MAX_WRITING),
    read: read && reading ? { text: String(read.text).slice(0, MAX_WRITING), reading } : null,
    updated: raw.updated,
  };
}

/** Read Claude's reading of a free association, or null if `raw` is not one. Remarks and steps that are not one, or name no lesson in the course, are dropped. */
export function readReading(raw: unknown): Reading | null {
  if (!isObject(raw) || typeof raw.feedback !== "string") return null;
  const feedback = raw.feedback.trim().slice(0, MAX_FEEDBACK);
  if (!feedback) return null;
  const remarks = (Array.isArray(raw.remarks) ? raw.remarks : []).flatMap(readNote).slice(0, MAX_NOTES);
  const next = (Array.isArray(raw.next) ? raw.next : []).flatMap(readStep);
  const once = next.filter((s, i) => next.findIndex((t) => t.lesson === s.lesson) === i).slice(0, MAX_NEXT);
  return { feedback, remarks, next: once };
}

function readNote(raw: unknown): Note[] {
  if (!isObject(raw) || typeof raw.quote !== "string" || typeof raw.note !== "string") return [];
  const note = raw.note.trim().slice(0, MAX_FEEDBACK);
  if (!raw.quote.trim() || raw.quote.length > MAX_WRITING || !note) return [];
  return typeof raw.lesson === "string" && SLUGS.has(raw.lesson)
    ? [{ quote: raw.quote, note, lesson: raw.lesson }]
    : [{ quote: raw.quote, note }];
}

function readStep(raw: unknown): NextStep[] {
  if (!isObject(raw) || typeof raw.lesson !== "string" || !SLUGS.has(raw.lesson) || typeof raw.why !== "string") return [];
  const why = raw.why.trim().slice(0, MAX_FEEDBACK);
  return why ? [{ lesson: raw.lesson, why }] : [];
}

const SLUGS: ReadonlySet<string> = new Set(lessons.map((l) => l.slug));

function loadCard(raw: unknown): Card | null {
  if (!isObject(raw)) return null;
  const { id, question, lesson, step, stepTitle, created, updated, box, due, attempts, revisit } = raw;
  if (typeof id !== "string" || !id || typeof question !== "string" || typeof lesson !== "string") return null;
  const text = cleanQuestion(question);
  if (!text || !isTime(created)) return null;
  const card: Card = {
    id,
    question: text,
    lesson,
    step: typeof step === "number" && Number.isInteger(step) && step >= 0 ? step : 0,
    stepTitle: typeof stepTitle === "string" ? stepTitle : "",
    created,
    updated: isTime(updated) ? updated : created,
    box: typeof box === "number" && Number.isInteger(box) ? Math.min(TOP_BOX, Math.max(0, box)) : 0,
    due: isTime(due) ? due : created,
    attempts: Array.isArray(attempts) ? attempts.map(loadAttempt).filter((a): a is Attempt => a !== null) : [],
  };
  if (isTime(revisit)) card.revisit = revisit;
  return card;
}

function loadRemoval(raw: unknown): Removal | null {
  if (!isObject(raw) || typeof raw.id !== "string" || !raw.id || !isTime(raw.at)) return null;
  return { id: raw.id, at: raw.at };
}

function loadAttempt(raw: unknown): Attempt | null {
  if (!isObject(raw) || !isTime(raw.at) || !GRADES.includes(raw.grade as Grade)) return null;
  const attempt: Attempt = { at: raw.at, answer: typeof raw.answer === "string" ? raw.answer : "", grade: raw.grade as Grade };
  const claude = readVerdict(raw.claude);
  if (claude) attempt.claude = claude;
  return attempt;
}

/** Read a verdict, or null if `raw` is not one. */
export function readVerdict(raw: unknown): Verdict | null {
  if (!isObject(raw) || !GRADES.includes(raw.grade as Grade) || typeof raw.feedback !== "string") return null;
  const feedback = raw.feedback.trim().slice(0, MAX_FEEDBACK);
  if (!feedback) return null;
  const remarks = (Array.isArray(raw.remarks) ? raw.remarks : []).flatMap(readRemark).slice(0, MAX_REMARKS);
  return remarks.length > 0 ? { grade: raw.grade as Grade, feedback, remarks } : { grade: raw.grade as Grade, feedback };
}

/** A remark as one element of a list, or none if `raw` is not one. Its quote is kept as given, to be found in the answer. */
function readRemark(raw: unknown): Remark[] {
  if (!isObject(raw) || typeof raw.quote !== "string" || typeof raw.note !== "string") return [];
  const note = raw.note.trim().slice(0, MAX_FEEDBACK);
  return raw.quote.trim() && raw.quote.length <= MAX_ANSWER && note ? [{ quote: raw.quote, note }] : [];
}

// --- Helpers ----------------------------------------------------------------

function mapCard(deck: Deck, id: string, fn: (c: Card) => Card): Deck {
  return { ...deck, cards: deck.cards.map((c) => (c.id === id ? fn(c) : c)) };
}

const byDue = (a: Card, b: Card): number => a.due - b.due || a.created - b.created;

const byLesson = (a: KeptExplanation, b: KeptExplanation): number => compare(a.lesson, b.lesson);

const byCard = (a: KeptResponse, b: KeptResponse): number => compare(a.card, b.card);

const byCreated = (a: Card, b: Card): number => a.created - b.created || compare(a.id, b.id);

const compare = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

const isTime = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;
