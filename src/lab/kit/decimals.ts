// Fractions as decimals, by long division: the digits, the remainders that
// make them, and where the repeating block starts. Pure; shared by the
// Numbers lessons on repeating and stopping decimals.

export type Expansion = { whole: number; digits: number[]; rems: number[]; start: number };

/** p/q in decimal: the whole part, the digits after the point, the remainder
 * before each digit, and where the repeating block starts (−1 if it stops). */
export function expand(p: number, q: number): Expansion {
  const digits: number[] = [];
  const rems: number[] = [];
  const seen = new Map<number, number>();
  let rem = p % q;
  while (rem !== 0 && !seen.has(rem)) {
    seen.set(rem, rems.length);
    rems.push(rem);
    digits.push(Math.floor((10 * rem) / q));
    rem = (10 * rem) % q;
  }
  return { whole: Math.floor(p / q), digits, rems, start: rem === 0 ? -1 : seen.get(rem)! };
}

/** The decimal as text, with the repeating block in brackets. */
export const written = (e: Expansion): string => {
  if (e.digits.length === 0) return String(e.whole);
  if (e.start < 0) return `${e.whole}.${e.digits.join("")}`;
  return `${e.whole}.${e.digits.slice(0, e.start).join("")}(${e.digits.slice(e.start).join("")})`;
};
