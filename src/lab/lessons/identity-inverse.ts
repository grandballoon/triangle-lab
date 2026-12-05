// Identities and inverses, in clock tables. Adding or multiplying mod m is
// an operation on {0, …, m − 1}. An identity leaves everything alone, so its
// row and column copy the headers; an inverse undoes an element, so it is
// where that element's row meets the identity. The finished figure tints the
// identity's row and column, picks out the row of a, and outlines its
// inverse, or says there is none. Under addition every element has one;
// under multiplication only those sharing no factor with m.

import { C, tint } from "../draw.ts";
import { gcd, mod } from "../kit/integers.ts";
import { cellBox, drawTable } from "../kit/operations.ts";
import { lesson, term, type Idea, type Readout } from "../scene.ts";
import timeZoneUndoImage from "../../images/time-zone-undo.svg";
import transposeBackImage from "../../images/transpose-back-semitones.svg";

const ROW = C.cyan;
const ID = C.gold;

type OpName = "+ mod m" | "× mod m";

const IDEAS: Record<OpName, Idea> = {
  "+ mod m": {
    title: "Identity and inverses",
    text: "An identity $e$ changes nothing: $e \\ast a = a \\ast e = a$ for every $a$, so its row and column, tinted gold, copy the headers. For addition mod $m$ it is 0. An inverse of $a$ undoes it, $a \\ast b = e$, so it sits where the row of $a$ meets a gold entry. Under addition every element has one, $m - a$, and 0 appears exactly once in every row.",
  },
  "× mod m": {
    title: "Identity and inverses",
    text: "For multiplication mod $m$ the identity is 1: its row and column, tinted gold, copy the headers. An inverse of $a$ is where the row of $a$ meets a gold 1, and some rows never reach one: mod 10, the row of 2 holds only even numbers. In general $a$ has an inverse mod $m$ exactly when $\\gcd(a, m) = 1$, so when $m$ is prime every element but 0 has one.",
  },
};

export default lesson((s) => {
  const which = s.choice<OpName>("operation", ["+ mod m", "× mod m"]);
  const m = s.slider({ label: "m =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 2, max: 10, value: 8, step: 1 });
  const a = s.slider({ label: "a =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 0, max: 9, value: 3, step: 1 });

  const state = () => {
    const M = m.value;
    const plus = which.value === "+ mod m";
    const of = (x: number, y: number): number => mod(plus ? x + y : x * y, M);
    const set = Array.from({ length: M }, (_, k) => k);
    const e = plus ? 0 : 1;
    const X = mod(a.value, M);
    const inverse = set.find((y) => of(X, y) === e);
    return { M, plus, of, set, e, X, inverse, sign: plus ? "+" : "×" };
  };

  return {
    idea: () => IDEAS[which.value],

    draw(g) {
      const { M, of, set, e, X, inverse, sign } = state();
      const cell = 6.2 / (M + 1);
      const table = { at: { x: -7.4, y: 3.6 }, cell, set };
      const size = Math.round(Math.min(17, 11 + 30 / (M + 1)));

      drawTable(g, {
        ...table,
        of,
        symbol: sign,
        size,
        fill: (r, k) => {
          if (r === e || k === e) return tint(ID, 0.2);
          if (r === X) return tint(ROW, 0.16);
          return undefined;
        },
        color: (r, k) => (of(r, k) === e ? ID : undefined),
      });

      const note = (row: number, text: string, color: string, size2 = 17): void => {
        g.label({ x: -0.4, y: 3 - row * 0.85 }, text, { color, size: size2, bold: true, align: "left" });
      };
      note(0, `a ${sign} b mod ${M}`, C.ink);
      note(1, `identity e = ${e}`, ID);
      note(2, `${e} ${sign} a = a ${sign} ${e} = a`, ID, 15);

      if (inverse === undefined) {
        note(3, `row ${X} never reaches ${e}:`, C.red);
        note(4, `${X} has no inverse mod ${M}`, C.red, 15);
      } else {
        g.polygon(cellBox(table, X, inverse, 0.03), { color: ID, width: 3, term: "inverse" });
        note(3, `${X} ${sign} ${inverse} ≡ ${e}`, ID);
        note(4, `the inverse of ${X} is ${inverse}`, ID, 15);
      }
      const units = set.filter((y) => set.some((z) => of(y, z) === e));
      note(5, `${units.length} of ${M} elements have inverses`, C.dim, 15);
    },

    readout() {
      const { M, plus, X } = state();
      const rows: Readout[] = [{ label: "Identity", tex: `e = ${plus ? 0 : 1}` }];
      if (!plus) rows.push({ label: "Test", tex: `\\gcd(${X}, ${M}) = ${gcd(X, M)}`, tone: gcd(X, M) === 1 ? "good" : "warn" });
      return rows;
    },

    key() {
      const { M, plus, e, X, inverse } = state();
      const op = plus ? "+" : "\\cdot";
      if (inverse === undefined) return { label: `Inverse of ${X}`, tex: `\\text{none: } ${X} ${op} b \\not\\equiv ${e} \\pmod{${M}}`, tone: "warn" };
      return { label: `Inverse of ${X}`, tex: `${X} ${op} ${term("inverse", String(inverse))} \\equiv ${e} \\pmod{${M}}`, tone: "good" };
    },

    likes: [
      {
        title: "Doing nothing to a light switch",
        text: "Leaving a switch alone is the identity: whatever you do before or after, it changes nothing. Flipping it is its own inverse, since flipping twice puts the light back as it was.",
      },
      {
        title: "Undo in a document",
        text: "Each edit has an undo that puts the text back, and the two together are as good as doing nothing. Some actions, like printing a page, cannot be undone; they have no inverse.",
      },
    ],

    uses: [
      {
        title: "Turning the clocks back",
        text: "Hours on a 24-hour clock add mod 24, with 0 as the identity. Flying 5 time zones east puts the clock forward 5 hours; the inverse of 5 is 19, since $5 + 19 = 24 \\equiv 0$, so putting it forward 19 hours undoes the trip just as well as putting it back 5.",
        tags: ["travel"],
        image: {
          src: timeZoneUndoImage,
          caption: "On a 24-hour clock, 5 + 19 ≡ 0 (mod 24): going forward 19 hours brings the clock to the same reading as going back 5.",
          alt: "A 24-hour dial with an arc of 5 hours forward from 10:00 to 15:00 and a gold arc of 19 hours forward from 15:00 round to 10:00, beside 5 + 19 = 24 ≡ 0.",
        },
      },
      {
        title: "Transposing back",
        text: "Musical notes repeat every 12 semitones, so transposing adds mod 12 and 0 is the identity. Moving a tune up 7 semitones, a fifth, is undone by moving it down 7, or up 5 more, since $7 + 5 = 12 \\equiv 0$: the tune lands in its first key an octave higher.",
        tags: ["music"],
        image: {
          src: transposeBackImage,
          caption: "Up 7 semitones and then up 5 more is 12 semitones, an octave: in pitch, 7 + 5 ≡ 0 (mod 12).",
          alt: "A keyboard of 13 keys from C to the next C, with an arc of 7 semitones from C to G and a gold arc of 5 semitones from G to the upper C, above 7 + 5 = 12 ≡ 0.",
        },
      },
    ],
  };
});
