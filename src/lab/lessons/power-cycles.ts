// Powers cycle modulo m. Multiply by a again and again round a clock of m
// hours: there are only m hours, so the powers must repeat, and from then
// on they cycle. The finished figure joins the powers in order round the
// clock, the cycle in gold.

import { C } from "../draw.ts";
import { clockFace, cycle, spot, R } from "../kit/clock.ts";
import { lesson, term } from "../scene.ts";
import padlockPowerCycleImage from "../../images/padlock-power-cycle.svg";
import powerLastDigitCycleImage from "../../images/power-last-digit-cycle.svg";

const A = C.cyan;
const LAND = C.gold;
/** The power whose remainder the lesson works out. */
const E = 100;

export default lesson((s) => {
  const m = s.slider({ label: "m =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 2, max: 12, value: 10, step: 1 });
  const a = s.slider({ label: "a =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 0, max: 40, value: 7, step: 1 });

  const facts = () => {
    const [M, X] = [m.value, a.value];
    const { seq, start } = cycle(X, M);
    const len = seq.length - start;
    const at = E - 1 < start ? seq[E - 1] : seq[start + ((E - 1 - start) % len)];
    return { M, X, seq, start, len, at };
  };

  return {
    idea: {
      title: "Powers go in cycles",
      text: "Multiply by $a$ again and again round a clock of $m$ hours. There are only $m$ hours, so the powers must repeat, and from then on they go round the gold cycle forever. Modulo 10 the hour is the last digit: the powers of 7 end $7, 9, 3, 1, 7, \\ldots$, a cycle of 4, so $7^{100}$ ends in 1, since $100 = 25 \\cdot 4$.",
    },

    draw(g) {
      const { M, X, seq, start, len } = facts();
      clockFace(g, M);
      const pts = seq.map((v) => spot(v, M, R - 0.15));
      for (let i = 0; i < seq.length; i++) {
        const next = i + 1 < seq.length ? pts[i + 1] : pts[start];
        const inCycle = i >= start;
        g.arrow(pts[i], next, { color: inCycle ? LAND : C.dim, width: 2.5, term: inCycle ? "cycle" : undefined });
      }
      seq.forEach((v, i) => g.point(spot(v, M), { color: i >= start ? LAND : A, r: 7 }));
      const right = (y: number, text: string, color: string, size = 16, term?: string) => g.label({ x: 1.2, y }, text, { color, size, bold: true, align: "left", term });
      right(2.4, `powers of ${X} mod ${M}`, A);
      right(1.4, seq.slice(0, 10).join(", ") + ", …", C.ink, seq.length > 7 ? 14 : 16);
      right(0.4, `cycle of ${len}`, LAND, 16, "cycle");
    },

    readout() {
      const { M, X, seq, len } = facts();
      return [
        { label: "Powers", tex: seq.map((v, i) => `${X}^{${i + 1}} \\equiv ${v}`).slice(0, 5).join(",\\ ") + (seq.length > 5 ? ",\\ \\ldots" : "") },
        { label: "Cycle length", tex: `${term("cycle", `${len}`)} \\text{ (mod } ${M}\\text{)}` },
      ];
    },

    key() {
      const { M, X, at } = facts();
      return { label: `The ${E}th power`, tex: `${X}^{${E}} \\equiv ${at} \\pmod{${M}}`, tone: "good" };
    },

    likes: [
      {
        title: "Days of the week",
        text: "Seven days after a Tuesday is a Tuesday again, so any day far ahead is found by how far it is into the week. Powers go round their own little week the same way, once they start repeating.",
      },
      {
        title: "A merry-go-round",
        text: "However long the ride, a horse on a merry-go-round keeps passing the same points in the same order. Knowing the order and how many there are tells you where it is after any number of turns.",
      },
    ],

    uses: [
      {
        title: "The last digit of a big power",
        text: "Nobody writes out $3^{2025}$, a number with nearly a thousand digits, to see how it ends. The last digits of the powers of 3 go $3, 9, 7, 1$ and repeat, and $2025 = 506 \\cdot 4 + 1$, so it ends in 3.",
        tags: ["trade-tricks"],
        image: {
          src: powerLastDigitCycleImage,
          caption: "The last digits of the powers of 3 run round the cycle 3, 9, 7, 1, so a huge power's last digit is read from where it lands in the cycle.",
          alt: "A long strip of paper with its digits blurred into dashes and its last digit 3 boxed in gold, beside a dashed gold loop of four circles holding 3, 9, 7 and 1 with arrows going round, the 3 ringed in gold.",
        },
      },
      {
        title: "Encryption with powers",
        text: "Public-key encryption such as RSA raises a message to a huge power modulo a huge number. The cycling of powers is what lets the right second power undo the first and bring the message back.",
        tags: ["computing"],
        image: {
          src: padlockPowerCycleImage,
          caption: "Raising a message to the right powers takes it round a cycle that locks it and then brings it back unchanged.",
          alt: "A grey padlock inside a dashed gold circle with arrows going round it clockwise, and a white envelope sitting at the top of the circle.",
        },
      },
    ],
  };
});
