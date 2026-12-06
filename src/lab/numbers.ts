// The numbers written in a formula, found where they stand in its LaTeX, so
// one can be told apart from the rest by its place: the hold greys the ones
// a drag changed (hold.ts), and the formula band marks each as a slot the
// reader can type a value into (formulas.ts, retarget.ts).
//
// Pure.

/**
 * A formula cut at its numbers, each with its degree sign: `text` holds the
 * pieces between them, one more than there are numbers. Digits inside a
 * command's name or a `\htmlData` term id are not numbers.
 */
export function splitNumbers(tex: string): { text: string[]; numbers: string[] } {
  const text: string[] = [];
  const numbers: string[] = [];
  let last = 0;
  for (const m of tex.matchAll(/\\htmlData\{[^}]*\}|\\htmlClass\{[^}]*\}|\\[a-zA-Z]+|\d+(?:\.\d+)?(?:\^\\circ|\^\{\\circ\})?/g)) {
    if (m[0].startsWith("\\")) continue;
    text.push(tex.slice(last, m.index));
    numbers.push(m[0]);
    last = m.index + m[0].length;
  }
  text.push(tex.slice(last));
  return { text, numbers };
}

/** The attribute KaTeX gives the element round number `k` of a formula (`markSlots`). */
export const SLOT_ATTRIBUTE = "data-slot";

/**
 * `tex` with each number wrapped so its element carries its place among the
 * formula's numbers (`data-slot="k"`), which `numberAt` reads back from the
 * same formula written afresh.
 */
export function markSlots(tex: string): string {
  const { text, numbers } = splitNumbers(tex);
  return text
    .map((part, i) => {
      if (i === numbers.length) return part;
      // A bare script or a command's unbraced argument (`x^2`, `\tfrac12`)
      // must stay one token, and is never a value the figure shows.
      const bare = /[\^_]\s*$|\\(?:[tdc]?frac|sqrt|binom)\s*$/.test(part);
      return bare ? part + numbers[i] : `${part}\\htmlData{slot=${i}}{${numbers[i]}}`;
    })
    .join("");
}

/**
 * The value of number `k` of `tex`, read as written, with a minus sign
 * straight before it when that sign is not a subtraction; null if there is
 * no such number.
 */
export function numberAt(tex: string, k: number): number | null {
  const { text, numbers } = splitNumbers(tex);
  const written = numbers[k];
  if (written === undefined) return null;
  const value = Number(/^\d+(?:\.\d+)?/.exec(written)![0]);
  return negated(text[k], k > 0) ? -value : value;
}

/**
 * Whether the piece before a number ends in a minus that belongs to it:
 * after an operator, a bracket or the formula's start, not after another
 * number (`afterNumber`, the piece's start) or anything else a subtraction
 * follows.
 */
function negated(before: string, afterNumber: boolean): boolean {
  const m = /(-|−)\s*$/.exec(before);
  if (!m) return false;
  const prior = before.slice(0, m.index).trimEnd();
  if (prior === "") return !afterNumber;
  return /[=(,{[<>+\-−:]$|\\(?:le|ge|lt|gt|cdot|times|approx|ne|left\(|left\[)$/.test(prior);
}

/**
 * Whether two formulas say the same but for their numbers, so the number in
 * one place of each is the same quantity.
 */
export function sameShape(a: string, b: string): boolean {
  // A number's own minus sign comes and goes as it crosses zero.
  const unsigned = (tex: string): string[] =>
    splitNumbers(tex).text.map((part, i, all) => (i < all.length - 1 && negated(part, i > 0) ? part.replace(/(-|−)\s*$/, "") : part));
  const x = unsigned(a);
  const y = unsigned(b);
  return x.length === y.length && x.every((part, i) => part === y[i]);
}
