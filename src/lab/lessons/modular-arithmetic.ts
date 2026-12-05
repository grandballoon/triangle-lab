// Clock arithmetic. Walk a steps round a clock of m hours and you land on
// a mod m, the remainder of a on division by m. The finished figure is the
// walk, a spiral with one turn per lap, ending on the gold hour. Sums and
// products, and powers, are their own lessons, mod-sums-products and
// power-cycles.

import { C } from "../draw.ts";
import { mod } from "../kit/integers.ts";
import { clockFace, spot, walk, R } from "../kit/clock.ts";
import { lesson, term } from "../scene.ts";
import calendarWeekdayModImage from "../../images/calendar-weekday-mod.svg";
import circleOfFifthsImage from "../../images/circle-of-fifths.svg";

const A = C.cyan;
const LAND = C.gold;

export default lesson((s) => {
  const m = s.slider({ label: "m =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 2, max: 12, value: 12, step: 1 });
  const a = s.slider({ label: "a =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 0, max: 40, value: 17, step: 1 });

  return {
    idea: {
      title: "Congruence modulo m",
      text: "On a clock of $m$ hours, walk $a$ hours on from 0, one turn of the spiral for each full lap. You land on the gold hour, the remainder of $a$ on division by $m$, written $a \\bmod m$: 17 hours after midnight the clock reads 5, since $17 = 1 \\cdot 12 + 5$. Numbers that land on the same hour are congruent modulo $m$, as in $17 \\equiv 5 \\pmod{12}$, and their difference is a whole number of laps, a multiple of $m$.",
    },

    draw(g) {
      const [M, X] = [m.value, a.value];
      clockFace(g, M);
      walk(g, M, 0, X, A, R - 0.35, "walk");
      g.point(spot(X, M), { color: LAND, r: 8, term: "land" });
      const right = (y: number, text: string, color: string, term?: string) => g.label({ x: 1.2, y }, text, { color, size: 16, bold: true, align: "left", term });
      right(2.4, `${X} steps from 0`, A, "walk");
      right(1.4, `${X} = ${Math.floor(X / M)} × ${M} + ${mod(X, M)}`, C.ink);
      right(0.4, `lands on ${mod(X, M)}`, LAND, "land");
    },

    readout() {
      const [M, X] = [m.value, a.value];
      return [{ label: "Laps and the rest", tex: `${term("walk", `${X}`)} = ${Math.floor(X / M)} \\cdot ${M} + ${mod(X, M)}` }];
    },

    key() {
      const [M, X] = [m.value, a.value];
      return { label: "Lands on", tex: `${X} \\equiv ${term("land", `${mod(X, M)}`)} \\pmod{${M}}`, tone: "good" };
    },

    likes: [
      {
        title: "Turning on the spot",
        text: "Turning 450° ends you facing the same way as turning 90°: directions are angles modulo 360. A dancer's extra full turns change nothing about where they finish facing.",
      },
      {
        title: "A car's odometer",
        text: "A trip counter that only shows three digits rolls over after 999, so it reads the distance modulo 1000. Two trips that differ by a whole number of thousands leave the same reading.",
      },
    ],

    uses: [
      {
        title: "What day of the week?",
        text: "Weekdays repeat every 7 days, so a date's weekday is a remainder modulo 7. If today is a Monday, then in 100 days it will be a Wednesday, since $100 = 14 \\cdot 7 + 2$ and two days after Monday is Wednesday. Formulas for the weekday of any date work the same way.",
        tags: ["home"],
        image: {
          src: calendarWeekdayModImage,
          caption: "100 days after a Monday is a Wednesday: 100 = 14 × 7 + 2, fourteen whole weeks and two days more.",
          alt: "A week strip from Mon to Sun with Monday marked 0 and a gold arrow labelled +2 leading to Wednesday marked 100, with the lines 100 days = 14 weeks + 2 days and 100 = 14 × 7 + 2.",
        },
      },
      {
        title: "The circle of fifths",
        text: "Music has 12 notes to the octave, so pitch classes are arithmetic modulo 12. Going up a fifth is 7 semitones; since 7 and 12 have no common factor, stepping by 7 visits all 12 notes before returning home: $12 \\cdot 7 = 84 \\equiv 0 \\pmod{12}$, and no smaller number of fifths gets back.",
        tags: ["music"],
        image: {
          src: circleOfFifthsImage,
          caption: "Stepping 7 semitones at a time round 12 notes visits every note once before returning: the circle of fifths.",
          alt: "The twelve note names round a circle in chromatic order, joined by gold steps of 7 semitones from C into a twelve-pointed star: C, G, D and on round.",
        },
      },
    ],
  };
});
