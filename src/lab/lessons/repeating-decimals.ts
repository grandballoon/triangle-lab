// Repeating decimals. Long division of p by q only ever leaves remainders
// 0 to q − 1, so either a remainder is 0 and the decimal stops, or one comes
// back and the digits cycle from there. The finished figure shows the long
// division row by row beside the circle of the q possible remainders, with
// the path the division takes round it and, in gold, the loop it repeats.

import { C } from "../draw.ts";
import type { Vec } from "../geo.ts";
import { expand, written } from "../kit/decimals.ts";
import { lesson, type Readout } from "../scene.ts";
import cyclic142857Image from "../../images/cyclic-142857.svg";
import splitBillThirdsImage from "../../images/split-bill-thirds.svg";

const PRE = C.cyan;
const LOOP = C.gold;
const STOP = C.green;
const LIMIT = 30;
/** Long-division rows shown at most. */
const ROWS = 9;

export default lesson((s) => {
  const p = s.slider({ label: "p =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 1, max: 40, value: 3, step: 1 });
  const q = s.slider({ label: "q =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 2, max: LIMIT, value: 7, step: 1 });

  return {
    idea: {
      title: "Decimals stop or repeat",
      text: "Long division of $p$ by $q$ multiplies each remainder by 10, takes out as many $q$'s as fit, and writes that count as the next digit. Every remainder is one of $0, 1, \\ldots, q - 1$, the points round the circle. If one is 0 the division stops; if not, within $q - 1$ divisions a remainder comes back, and from there every division repeats round the gold loop. So the decimal of a fraction always stops or repeats, in a block at most $q - 1$ digits long.",
    },

    draw(g) {
      const [P, Q] = [p.value, q.value];
      const e = expand(P, Q);
      const loops = e.start >= 0;
      const tone = (i: number): string => (!loops ? STOP : i >= e.start ? LOOP : PRE);

      g.label({ x: -7.4, y: 4.3 }, `${P}/${Q} = ${written(e)}`, { color: C.ink, size: 20, bold: true, align: "left" });

      // The long division, one remainder to a row, until it stops or comes back.
      const shown = Math.min(e.rems.length + (loops ? 1 : 0), ROWS);
      for (let i = 0; i < shown; i++) {
        const rem = i < e.rems.length ? e.rems[i] : e.rems[e.start];
        const d = Math.floor((10 * rem) / Q);
        const next = (10 * rem) % Q;
        const y = 3.4 - i * 0.72;
        const back = i >= e.rems.length;
        g.label({ x: -7.4, y }, `${rem} × 10 = ${10 * rem}`, { color: C.dim, size: 15, bold: true, align: "left" });
        g.label({ x: -3.8, y }, `= ${d} × ${Q} + ${next}`, { color: C.ink, size: 15, bold: true, align: "left" });
        g.label({ x: -0.7, y }, back ? "again" : String(d), { color: back ? LOOP : tone(i), size: 16, bold: true, align: "left" });
      }
      if (e.rems.length + (loops ? 1 : 0) > ROWS) g.label({ x: -7.4, y: 3.4 - ROWS * 0.72 }, "…", { color: C.dim, size: 16, bold: true, align: "left" });

      // The q possible remainders round a circle, and the path the division takes.
      const centre: Vec = { x: 4.4, y: 0.9 };
      const R = 2.4;
      const spot = (k: number, r = R): Vec => ({ x: centre.x + r * Math.sin((k / Q) * 2 * Math.PI), y: centre.y + r * Math.cos((k / Q) * 2 * Math.PI) });
      for (let k = 0; k < Q; k++) {
        const used = e.rems.indexOf(k);
        const color = k === 0 ? C.red : used >= 0 ? tone(used) : C.faint;
        g.point(spot(k), { color, r: used >= 0 || k === 0 ? 6 : 4 });
        g.label(spot(k, R + 0.42), String(k), { color: used >= 0 || k === 0 ? color : C.dim, size: Q > 20 ? 10 : 12, bold: used >= 0 });
      }
      const path = [...e.rems, loops ? e.rems[e.start] : 0];
      for (let i = 0; i + 1 < path.length; i++) {
        g.arrow(spot(path[i]), spot(path[i + 1]), { color: i + 2 === path.length && loops ? LOOP : tone(i), width: 2 });
      }
      const say = (row: number, text: string, color: string): void => {
        g.label({ x: centre.x, y: -2.3 - row * 0.6 }, text, { color, size: 15, bold: true });
      };
      say(0, `${Q} possible remainders`, C.ink);
      if (e.rems.length === 0) say(1, `${Q} divides ${P}: no digits`, STOP);
      else say(1, loops ? `remainder ${e.rems[e.start]} comes back` : "remainder 0 is reached", loops ? LOOP : STOP);
    },

    readout() {
      const [P, Q] = [p.value, q.value];
      const e = expand(P, Q);
      const tex =
        e.digits.length === 0
          ? `${e.whole}`
          : e.start < 0
            ? `${e.whole}.${e.digits.join("")}`
            : `${e.whole}.${e.digits.slice(0, e.start).join("")}\\overline{${e.digits.slice(e.start).join("")}}`;
      const rows: Readout[] = [{ label: e.start < 0 ? "Stops" : "Repeats", tex: `\\frac{${P}}{${Q}} = ${tex}`, tone: "good" }];
      if (e.start >= 0) rows.push({ label: "Repeat length", tex: `${e.digits.length - e.start} \\le q - 1 = ${Q - 1}`, tone: "dim" });
      else rows.push({ label: "Digits", tex: `${e.digits.length} \\text{, then remainder } 0`, tone: "dim" });
      return rows;
    },

    likes: [
      {
        title: "A clock hand coming round",
        text: "A hand that jumps the same way each tick on a dial of $q$ marks must land on a mark it has already visited within $q$ ticks, and from then on it retraces its path. Long division is that hand, and the remainders are the marks.",
      },
      {
        title: "Ninths",
        text: "Dividing by 9 shows the pattern most plainly: $\\frac{1}{9} = 0.111\\ldots$, $\\frac{4}{9} = 0.444\\ldots$, and $\\frac{9}{9} = 0.999\\ldots$, which is exactly 1. A repeating decimal and a stopping one can name the same number.",
      },
    ],

    uses: [
      {
        title: "The cyclic number 142857",
        text: "One seventh is $0.\\overline{142857}$, and since dividing by 7 can leave every remainder 1 to 6, the multiples $\\frac{2}{7}, \\frac{3}{7}, \\ldots$ start the same cycle at a different place. So $142857 \\times 2 = 285714$ and $142857 \\times 3 = 428571$ are the same six digits turned round, a classic number trick.",
        tags: ["trade-tricks"],
        image: {
          src: cyclic142857Image,
          caption: "One seventh is 0.142857 repeating, so 142857 × 2 = 285714 and 142857 × 3 = 428571: the same digits, cycled round.",
          alt: "The six digits 1 4 2 8 5 7 in gold discs round a circle with clockwise arrows, beside the lines 1/7 = 0.142857142857…, 142857 × 2 = 285714 and 142857 × 3 = 428571, and the note same digits, rotated.",
        },
      },
      {
        title: "Splitting a bill three ways",
        text: "A bill of 100 dollars shared by three is $33.\\overline{3}$ dollars each, which no amount of cents can pay exactly, because 3 is not a factor of any power of 10. Paying 33.33 each leaves one cent over, so someone pays 33.34.",
        tags: ["money"],
        image: {
          src: splitBillThirdsImage,
          caption: "A 100 dollar bill split three ways is 33.33 repeating each; paying 33.33 each leaves one cent over.",
          alt: "Under the heading 100 dollars ÷ 3, three equal piles of notes and coins each labelled 33.33, and past a dashed divider one gold coin labelled 1¢ left, above the line 1/3 = 0.333….",
        },
      },
    ],
  };
});
