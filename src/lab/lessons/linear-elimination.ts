// Solving two linear equations by elimination. Multiplying an equation by a
// number leaves its line alone, and adding two equations gives a third that
// every common solution still satisfies — so its gold line passes through the
// crossing whatever the multipliers. The finished figure starts with the
// multipliers that cancel y, so the gold line stands upright through the
// crossing: x = something. (Parallel lines, where everything cancels, have a
// lesson of their own: No Answer, or Every Answer.)

import { C } from "../draw.ts";
import { fmt } from "../geo.ts";
import { combine, lineText, lineThrough, meet, pointsOf, texLine, type Line } from "../kit/algebra.ts";
import { keepApart, lattice, pair, plane, texPoint, texRatio } from "../kit/coordinates.ts";
import { lesson, type Readout } from "../scene.ts";
import doubledReceiptImage from "../../images/doubled-receipt.svg";
import twoBearingsFixImage from "../../images/two-bearings-fix.svg";
import twoLoopCircuitImage from "../../images/two-loop-circuit.svg";
import twoReceiptsImage from "../../images/two-receipts.svg";

const FIRST = C.cyan;
const SECOND = C.orange;
const SUM = C.gold;
const RANGE = 14;

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** Multipliers that cancel the coefficients p (first) and q (second): q·first − p·second. */
function cancelling(p: number, q: number): [number, number] {
  const k = gcd(p, q) || 1;
  return [q / k + 0, -p / k + 0];
}

// The system starts as 2x + 3y = −1 and 3x − 4y = 7, which cross at (1, −1).
export default lesson((s) => {
  const P1 = s.point(-2, 1, { color: FIRST });
  const Q1 = s.point(4, -3, { color: FIRST });
  const P2 = s.point(1, -1, { color: SECOND });
  const Q2 = s.point(5, 2, { color: SECOND });
  keepApart(P1, Q1, lattice);
  keepApart(P2, Q2, lattice);

  const k1 = s.slider({ label: "k₁ =", at: { x: -7.6, y: -4.3 }, width: 4, min: -RANGE, max: RANGE, value: 1, step: 1 });
  const k2 = s.slider({ label: "k₂ =", at: { x: -1.6, y: -4.3 }, width: 4, min: -RANGE, max: RANGE, value: 1, step: 1 });

  const first = (): Line => lineThrough(P1, Q1);
  const second = (): Line => lineThrough(P2, Q2);
  const sum = (): Line => combine(first(), k1.value, second(), k2.value);

  s.button("Cancel y", () => {
    [k1.value, k2.value] = cancelling(first().B, second().B);
  });
  s.button("Cancel x", () => {
    [k1.value, k2.value] = cancelling(first().A, second().A);
  });
  // Start from the multipliers that cancel y.
  [k1.value, k2.value] = cancelling(first().B, second().B);

  return {
    idea: {
      title: "Adding equations",
      text: "Multiplying an equation by a nonzero number keeps its line, and adding two equations gives a third that every common solution still satisfies. So the gold line of $k_1$ times the first plus $k_2$ times the second always passes through the crossing, whatever $k_1$ and $k_2$ are. With $k_1$ and $k_2$ chosen so the $y$ terms cancel, as here, the gold line stands upright and its equation reads $x = $ the crossing's $x$; cancelling $x$ instead lays it flat at the crossing's height.",
    },

    draw(g) {
      const l1 = first();
      const l2 = second();
      const total = sum();
      const meeting = meet(l1, l2);

      plane(g);
      g.line(P2, Q2, { color: SECOND });
      g.line(P1, Q1, { color: FIRST });
      const ends = pointsOf(total);
      if (ends) g.line(ends[0], ends[1], { color: SUM, width: 4, dash: [10, 7] });
      if (meeting.kind === "point") {
        g.point(meeting.at, { color: SUM, r: 7 });
        g.label(meeting.at, pair(meeting.at, 2), { color: SUM, size: 14, dx: 14, dy: 20, align: "left" });
      }

      g.label({ x: -7.7, y: 4.5 }, `first: ${lineText(l1)}`, { color: FIRST, size: 17, bold: true, align: "left" });
      g.label({ x: -7.7, y: 3.9 }, `second: ${lineText(l2)}`, { color: SECOND, size: 17, bold: true, align: "left" });
      const sumText = ends ? lineText(total) : `0 = ${fmt(total.C)}`.replace("-", "−");
      g.label({ x: -7.7, y: 3.3 }, `${k1.value}·first + ${k2.value}·second: ${sumText}`.replace(/-/g, "−"), {
        color: SUM,
        size: 15,
        align: "left",
      });
    },

    readout() {
      const l1 = first();
      const l2 = second();
      const total = sum();
      const meeting = meet(l1, l2);
      const scaled = (k: number, l: Line): string => `${fmt(k)}\\,(${texLine(l)})`;
      const rows: Readout[] = [
        { label: "k₁ × first", tex: scaled(k1.value, l1) },
        { label: "k₂ × second", tex: scaled(k2.value, l2) },
      ];
      const nothing = total.A === 0 && total.B === 0;
      rows.push(
        nothing
          ? total.C === 0
            ? { label: "Sum: everything cancels", tex: "0 = 0:\\ \\text{true for every point}", tone: "good" }
            : { label: "Sum: everything cancels", tex: `0 = ${fmt(total.C)}:\\ \\text{true for no point}`, tone: "warn" }
          : { label: "Sum", tex: texLine(total) },
      );
      if (!nothing && (total.A === 0 || total.B === 0)) {
        const [v, k] = total.B === 0 ? ["x", total.A] : ["y", total.B];
        rows.push({ label: `${v === "x" ? "y" : "x"} cancelled`, tex: `${v} = ${texRatio(total.C, k)}`, tone: "good" });
      }
      rows.push(
        meeting.kind === "point"
          ? { label: "Crossing", tex: texPoint(meeting.at, 2), tone: "good" }
          : { label: "Crossing", tex: meeting.kind === "none" ? "\\text{none: parallel}" : "\\text{the whole line}", tone: "dim" },
      );
      return rows;
    },

    likes: [
      {
        title: "Weighing the cat on a bathroom scale",
        text: "A cat will not sit still on the scale, so you weigh yourself holding it, 72 kg, then on your own, 66 kg. Subtracting one reading from the other cancels you, the unknown in both, and leaves the cat at 6 kg. Elimination adds or subtracts two equations so that one unknown drops out in just this way.",
      },
      {
        title: "Doubling a recipe",
        text: "Doubling every amount in a recipe makes more of it, but the same dish. Multiplying both sides of an equation by a number is the same: more of everything, the same solutions, the same line. That is why you may scale each equation freely until their $y$ terms match, ready to cancel.",
      },
    ],

    uses: [
      {
        title: "Two receipts",
        text: "Three coffees and two muffins cost 16; one coffee and two muffins cost 9. Subtract the second receipt from the first and the muffins cancel: two coffees cost 7. So a coffee is 3.50, and putting that back in, a muffin is 2.75.",
        tags: ["money"],
        image: {
          src: twoReceiptsImage,
          caption: "Two café receipts: subtracting one from the other cancels the muffins, and the two price lines cross at a coffee of 3.50 and a muffin of 2.75.",
          alt: "Two receipts, three coffees and two muffins for 16 and one coffee and two muffins for 9, with the muffins struck through, beside two dashed gold lines crossing at a dot.",
        },
      },
      {
        title: "A fix from two bearings",
        text: "A sailor takes compass bearings on a lighthouse and a church spire and draws a line on the chart through each, along its bearing. The boat is on both lines, so it is where they cross. Landmarks in nearly the same direction give nearly parallel lines and a poor fix, so navigators pick ones far apart in bearing.",
        tags: ["navigation"],
        image: {
          src: twoBearingsFixImage,
          caption: "A boat's position from two bearings: the lines from a lighthouse and a church spire cross where the boat is.",
          alt: "A lighthouse and a church on the shore, with dashed gold lines from each crossing at a sailing boat on the sea.",
        },
      },
      {
        title: "A receipt that tells you nothing new",
        text: "Suppose the second receipt had been six coffees and four muffins for 32: the first one doubled. Eliminating then leaves $0 = 0$. Endless pairs of prices fit both, and only a genuinely different purchase can pin them down.",
        tags: ["money"],
        image: {
          src: doubledReceiptImage,
          caption: "A second receipt that is just the first one doubled: its line lies on top of the first, so endless prices fit both.",
          alt: "A receipt of three coffees and two muffins for 16 beside one of six coffees and four muffins for 32, and a graph where a teal line and a dashed gold line coincide.",
        },
      },
      {
        title: "Currents in a two-battery circuit",
        text: "A 14 V and an 8 V battery each drive a loop, through a 4 Ω and a 2 Ω resistor, and the two loops share a third 2 Ω resistor that carries both currents, $I_1 + I_2$. Round each loop the resistors use up the battery's voltage, so $4I_1 + 2(I_1 + I_2) = 14$ and $2I_2 + 2(I_1 + I_2) = 8$, that is $6I_1 + 2I_2 = 14$ and $2I_1 + 4I_2 = 8$. Triple the second and subtract the first: $I_1$ cancels, leaving $10I_2 = 10$, so $I_2 = 1$ A and $I_1 = 2$ A. Circuit simulators solve networks of thousands of loops by eliminating unknowns in the same way.",
        tags: ["electrical"],
        image: {
          src: twoLoopCircuitImage,
          caption: "A circuit with two batteries: going round each loop gives one equation, and eliminating a current between them gives both.",
          alt: "A circuit board with a green 14 V battery on the left, a purple 8 V battery on the right and three striped resistors, two on top and one shared in the middle, with dashed gold loops labelled I₁ and I₂ circling each half.",
        },
      },
    ],
  };
});
