// Closure. An operation is closed on a set when every answer it gives lands
// back in the set. In the operation's table that is one look: every entry
// is one of the headers. The finished figure colours each entry outside the
// set red and says whether the rule is closed.

import { C, tint } from "../draw.ts";
import { cellBox, drawTable, num, texNum, type Operation } from "../kit/operations.ts";
import { lesson, term, type Readout } from "../scene.ts";
import byteOverflowDialImage from "../../images/byte-overflow-dial.svg";
import pianoModTwelveImage from "../../images/piano-mod-twelve.svg";

const SET = [0, 1, 2, 3, 4] as const;
const GOOD = C.green;
const BAD = C.red;

const RULES = {
  "2a + b": { name: "2a + b", tex: "2a + b", of: (a, b) => 2 * a + b },
  "a − b": { name: "a − b", tex: "a - b", of: (a, b) => a - b },
  larger: { name: "the larger", tex: "\\text{the larger of } a, b", of: (a, b) => Math.max(a, b) },
  "ab mod 5": { name: "ab mod 5", tex: "ab \\bmod 5", of: (a, b) => (a * b) % 5 },
  "|a − b|": { name: "|a − b|", tex: "|a - b|", of: (a, b) => Math.abs(a - b) },
} satisfies Record<string, Operation>;
type RuleName = keyof typeof RULES;

const inSet = (v: number): boolean => (SET as readonly number[]).includes(v);

/** Every pair of the set whose answer lands outside it, row by row. */
const outside = (op: Operation): [number, number][] =>
  SET.flatMap((r) => SET.filter((c) => !inSet(op.of(r, c))).map((c): [number, number] => [r, c]));

export default lesson((s) => {
  const rule = s.choice("a ∗ b =", Object.keys(RULES) as RuleName[], "2a + b");

  return {
    idea: {
      title: "Closed under an operation",
      text: "An operation is closed on a set when every answer it gives lands back in the set. In its table that means every entry is one of the headers. On $\\{0, 1, 2, 3, 4\\}$, $2a + b$ is not closed, and neither is $a - b$, which gives negatives: their answers outside the set are red. Taking the larger of the two is closed, and so is $ab$ reduced mod 5.",
    },

    draw(g) {
      const op = RULES[rule.value];
      const out = outside(op);
      const closed = out.length === 0;
      const verdict = closed ? GOOD : BAD;

      const table = { at: { x: -7.4, y: 3.4 }, cell: 0.95, set: SET };
      drawTable(g, {
        ...table,
        of: op.of,
        symbol: "∗",
        fill: (r, c) => (inSet(op.of(r, c)) ? undefined : tint(BAD, 0.14)),
        color: (r, c) => (inSet(op.of(r, c)) ? undefined : BAD),
        size: 16,
      });
      if (!closed) {
        const [r, c] = out[0];
        g.polygon(cellBox(table, r, c, 0.04), { color: BAD, width: 3, term: "outside" });
      }

      const note = (row: number, text: string, color: string, size = 17): void => {
        g.label({ x: 0.6, y: 3 - row * 0.9 }, text, { color, size, bold: true, align: "left" });
      };
      note(0, `a ∗ b = ${op.name}`, C.ink, 18);
      note(1, closed ? "every answer is in {0, …, 4}" : `${out.length} of 25 answers are outside`, verdict, 16);
      note(2, closed ? "closed" : "not closed", verdict, 21);
      if (!closed) {
        const [r, c] = out[0];
        note(3, `e.g. ${r} ∗ ${c} = ${num(op.of(r, c))}`, BAD, 16);
      }
    },

    readout() {
      const op = RULES[rule.value];
      const out = outside(op);
      const rows: Readout[] = [{ label: "Rule", tex: `a \\ast b = ${op.tex}` }];
      if (out.length === 0) {
        rows.push({ label: "Closed", tex: "\\text{yes: every entry is in } \\{0, \\ldots, 4\\}", tone: "good" });
      } else {
        const [r, c] = out[0];
        rows.push({ label: "Not closed", tex: `${r} \\ast ${c} = ${term("outside", texNum(op.of(r, c)))} \\notin \\{0, \\ldots, 4\\}`, tone: "warn" });
      }
      return rows;
    },

    likes: [
      {
        title: "A looping board-game track",
        text: "On a track that loops round the board, moving forward any number of squares always lands you on a square of the track. Moving along it is closed. On a track with an end, a big enough roll runs you off the board, and the move has no square to give.",
      },
      {
        title: "Mixing greys",
        text: "Mix two grey paints and you get a grey: mixing is closed on the greys. Mix two primary colours and you may get green, which is not a primary colour, so mixing is not closed on the primaries.",
      },
    ],

    uses: [
      {
        title: "Bytes that overflow",
        text: "A byte holds a whole number from 0 to 255, and plain addition is not closed on those: $200 + 100 = 300$ does not fit. Programs must choose an answer that does. Image editors clamp it to 255, so brightening a photo turns its brightest parts flat white, while counters wrap round to $300 - 256 = 44$, addition mod 256, which is closed.",
        tags: ["computing"],
        image: {
          src: byteOverflowDialImage,
          caption: "Counting up 100 from 200 on a byte runs past 255 and wraps round to 44, so addition mod 256 always lands back on the dial.",
          alt: "A round dial of byte values with 0 at the top, a gold arrow running 100 steps clockwise from 200 past 0 to 44, and 44 shown in the centre.",
        },
      },
      {
        title: "Keys on a piano",
        text: "Transposing a note up some number of semitones is not closed on the 88 keys of a piano, since the top notes run off the keyboard. Musicians who think in note names rather than keys add mod 12 instead, and that is closed: up 5 from G is C, whatever the octave.",
        tags: ["music"],
        image: {
          src: pianoModTwelveImage,
          caption: "Going up 5 semitones from any G lands on a C, in every octave, because note names add mod 12.",
          alt: "Two octaves of a piano keyboard with two G keys and two C keys in gold, and a gold arrow marked +5 from each G up to the next C.",
        },
      },
    ],
  };
});
