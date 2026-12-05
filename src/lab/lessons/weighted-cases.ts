// Cases with different weights. When the cases of an event are not equally
// likely, each adds its own probability times the chance of the event within
// it. A unit square stands for every outcome, area as probability: a column
// for each case, as wide as its probability, filled in gold to the height of
// the event's chance in that case. The finished figure is that square, for a
// commuter who catches the early bus or the later one and is sometimes late.

import { C, tint, type Draw } from "../draw.ts";
import { fmt, type Vec } from "../geo.ts";
import { box } from "../kit/proportions.ts";
import { lesson, term } from "../scene.ts";
import testPositiveCasesImage from "../../images/test-positive-cases.svg";
import mixedSeedPacketImage from "../../images/mixed-seed-packet.svg";

const EARLY = C.cyan;
const LATER = C.pink;
const LATE = C.gold;

const O: Vec = { x: -7.2, y: -2.4 };
const SIDE = 5.4;

const at = (u: number, v: number): Vec => ({ x: O.x + u * SIDE, y: O.y + v * SIDE });

/** The part of the unit square from (u0, v0) to (u1, v1). */
function piece(g: Draw, u0: number, v0: number, u1: number, v1: number, color: string, alpha: number, term?: string): void {
  if (u1 - u0 < 1e-9 || v1 - v0 < 1e-9) return;
  box(g, at(u0, v0), at(u1, v1), { color, fill: tint(color, alpha), width: 2, term });
}

export default lesson((s) => {
  const format = (v: number): string => fmt(v, 2);
  const p = s.slider({ label: "early bus", at: { x: -7.6, y: -4.3 }, width: 3.4, min: 0, max: 1, value: 0.75, step: 0.05, format });
  const a = s.slider({ label: "late on it", at: { x: -2.6, y: -4.3 }, width: 3.4, min: 0, max: 1, value: 0.1, step: 0.05, format });
  const b = s.slider({ label: "late on later", at: { x: 2.4, y: -4.3 }, width: 3.4, min: 0, max: 1, value: 0.2, step: 0.05, format });

  return {
    idea: {
      title: "Weighing the cases",
      text: "A commuter catches the early bus with probability $p$ and the later one otherwise, and is late with a different chance on each. Each case is a column of the square, as wide as its probability, and the gold part of it is the chance of being late in that case. So the whole chance of being late is each case's probability times the chance within it, added: $P(\\text{late}) = p \\cdot a + (1 - p) \\cdot b$.",
    },

    draw(g) {
      const [P, A, B] = [p.value, a.value, b.value];
      box(g, at(0, 0), at(1, 1), { color: C.dim, width: 2 });
      piece(g, 0, A, P, 1, EARLY, 0.15);
      piece(g, P, B, 1, 1, LATER, 0.15);
      piece(g, 0, 0, P, A, LATE, 0.5, "early");
      piece(g, P, 0, 1, B, LATE, 0.5, "later");
      if (P > 0.15) g.label(at(P / 2, 1), `early ${format(P)}`, { color: EARLY, size: 13, bold: true, dy: 12 });
      if (P < 0.85) g.label(at((1 + P) / 2, 1), `later ${format(1 - P)}`, { color: LATER, size: 13, bold: true, dy: 12 });
      if (P > 0.15 && A > 0.08) g.label(at(P / 2, A / 2), `late ${format(A)}`, { color: C.ink, size: 13, bold: true });
      if (P < 0.85 && B > 0.08) g.label(at((1 + P) / 2, B / 2), `late ${format(B)}`, { color: C.ink, size: 13, bold: true });

      const note = (row: number, text: string, color: string, term?: string): void => {
        g.label({ x: -1.0, y: 3.2 - row * 0.8 }, text, { color, size: 17, bold: true, align: "left", term });
      };
      note(0, `early and late: ${format(P)} × ${format(A)} = ${fmt(P * A, 4)}`, EARLY);
      note(1, `later and late: ${format(1 - P)} × ${format(B)} = ${fmt((1 - P) * B, 4)}`, LATER);
      note(2, `late: ${fmt(P * A, 4)} + ${fmt((1 - P) * B, 4)} = ${fmt(P * A + (1 - P) * B, 4)}`, LATE, "late");
    },

    readout() {
      const [P, A, B] = [p.value, a.value, b.value];
      return [
        { label: "Early and late", tex: `${format(P)} \\cdot ${format(A)} = ${term("early", fmt(P * A, 4))}` },
        { label: "Later and late", tex: `(1 - ${format(P)}) \\cdot ${format(B)} = ${term("later", fmt((1 - P) * B, 4))}` },
      ];
    },

    key() {
      const [P, A, B] = [p.value, a.value, b.value];
      return {
        label: "Late",
        tex: `P(\\text{late}) = ${term("early", fmt(P * A, 4))} + ${term("later", fmt((1 - P) * B, 4))} = ${term("late", fmt(P * A + (1 - P) * B, 4))}`,
      };
    },

    likes: [
      {
        title: "Which bus you catch",
        text: "If you catch the early bus 3 days in 4 and it is late 1 time in 10, while the later bus is late 1 time in 5, your chance of being late mixes the two: $\\frac{3}{4} \\cdot \\frac{1}{10} + \\frac{1}{4} \\cdot \\frac{1}{5} = \\frac{1}{8}$.",
      },
      {
        title: "A mark made of parts",
        text: "A course mark that counts coursework for 40% and the exam for 60% weighs each part by its share and adds. A chance made of cases is put together the same way, each case weighted by how likely it is.",
      },
    ],

    uses: [
      {
        title: "How often a test says yes",
        text: "A disease affects 1% of people. A test finds it 90% of the time in someone who has it, and wrongly says yes 5% of the time in someone who does not. Split by whether the person has the disease: $0.01 \\times 0.9 + 0.99 \\times 0.05 = 0.009 + 0.0495 = 0.0585$. Only 0.009 of that comes from people who are ill, so most positive results are false alarms.",
        tags: ["health"],
        image: {
          src: testPositiveCasesImage,
          caption: "Positive results: 0.01 × 0.9 = 0.009 from people with the disease plus 0.99 × 0.05 = 0.0495 from people without, 0.0585 in all.",
          alt: "A tree splitting into has the disease 0.01 and does not 0.99, then each into test positive and negative, with the two positive branches 0.009 and 0.0495 adding to a gold 0.0585.",
        },
      },
      {
        title: "Mixed packets of seed",
        text: "A packet that is three quarters of a variety that comes up 80% of the time and one quarter of one that comes up 60% of the time sprouts $0.75 \\times 0.8 + 0.25 \\times 0.6 = 0.75$ of its seeds. A gardener sowing it knows to plant a third more than the plants wanted.",
        tags: ["gardening"],
        image: {
          src: mixedSeedPacketImage,
          caption: "Three quarters of the seeds come up 80% of the time and a quarter 60% of the time, so 0.75 × 0.8 + 0.25 × 0.6 = 0.75 of the tray sprouts.",
          alt: "A seed packet split three quarters and one quarter beside a tray of 20 cells, 12 of the first 15 and 3 of the last 5 sprouting, with 0.75 × 0.8 + 0.25 × 0.6 = 0.75.",
        },
      },
    ],
  };
});
