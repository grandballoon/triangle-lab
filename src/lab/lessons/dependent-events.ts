// When the second chance depends on the first. Draw two marbles from a bag
// without putting the first back: what is left for the second draw depends
// on the first. A unit square stands for every outcome, area as probability:
// the first draw cuts it into columns, and each column is cut at its own
// height for the second. Each piece is still the first probability times the
// second, given the first. The finished figure is the square cut that way,
// beside the bag.

import { C, tint, type Draw } from "../draw.ts";
import { fmt, type Vec } from "../geo.ts";
import { box } from "../kit/proportions.ts";
import { lesson, term } from "../scene.ts";
import partsBoxInspectionImage from "../../images/parts-box-inspection.svg";
import dealtPairCardsImage from "../../images/dealt-pair-cards.svg";

const RED = C.red;
const BLUE = C.blue;
const BOTH = C.gold;
const RED_BLUE = C.cyan;
const BLUE_RED = C.pink;
const BLUES = C.violet;

const O: Vec = { x: -7.2, y: -2.6 };
const SIDE = 5.6;

const at = (u: number, v: number): Vec => ({ x: O.x + u * SIDE, y: O.y + v * SIDE });

/** The part of the unit square from (u0, v0) to (u1, v1). */
function piece(g: Draw, u0: number, v0: number, u1: number, v1: number, color: string, name: string, term?: string): void {
  if (u1 - u0 < 1e-9 || v1 - v0 < 1e-9) return;
  box(g, at(u0, v0), at(u1, v1), { color, fill: tint(color, 0.4), width: 2, term });
  if ((u1 - u0) * SIDE > 1.2 && (v1 - v0) * SIDE > 0.5) {
    g.label(at((u0 + u1) / 2, (v0 + v1) / 2), name, { color: C.ink, size: 14, bold: true });
  }
}

export default lesson((s) => {
  const red = s.slider({ label: "red", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 1, max: 6, value: 3, step: 1 });
  const blue = s.slider({ label: "blue", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 1, max: 6, value: 2, step: 1 });

  const counts = () => {
    const [R, B] = [red.value, blue.value];
    return { R, B, N: R + B };
  };

  return {
    idea: {
      title: "When the second depends on the first",
      text: "Draw two marbles from the bag without putting the first back. The first draw cuts the square of all outcomes into columns; with 3 red and 2 blue, the red column has width $\\frac{3}{5}$. After a red, 2 of the 4 marbles left are red, so that column is cut at height $\\frac{2}{4}$, and the blue column at its own height, $\\frac{3}{4}$. Each piece is still the first probability times the second, given the first: the gold piece, both red, is $\\frac{3}{5} \\cdot \\frac{2}{4} = \\frac{3}{10}$.",
    },

    draw(g) {
      const { R, B, N } = counts();
      const w = R / N;
      const hRed = (R - 1) / (N - 1);
      const hBlue = R / (N - 1);
      box(g, at(0, 0), at(1, 1), { color: C.dim, width: 2 });
      piece(g, 0, 0, w, hRed, BOTH, "red, red", "both");
      piece(g, 0, hRed, w, 1, RED_BLUE, "red, blue");
      piece(g, w, 0, 1, hBlue, BLUE_RED, "blue, red");
      piece(g, w, hBlue, 1, 1, BLUES, "blue, blue");
      g.label(at(w / 2, 1), `first red ${R}/${N}`, { color: C.ink, size: 13, bold: true, dy: 12, term: "first" });
      g.label(at((1 + w) / 2, 1), `blue ${B}/${N}`, { color: C.ink, size: 13, bold: true, dy: 12 });
      // The height the red column is cut at: the chance of red again.
      if (hRed > 0) g.segment(at(0, 0), at(0, hRed), { color: BOTH, width: 5, term: "then" });

      // The bag.
      const per = 6;
      for (let i = 0; i < N; i++) {
        const p = { x: 0.4 + (i % per) * 0.6, y: 3.3 - Math.floor(i / per) * 0.6 };
        const color = i < R ? RED : BLUE;
        g.circle(p, 0.22, { color, fill: tint(color, 0.7), width: 1.5 });
      }

      const note = (row: number, text: string, color: string): void => {
        g.label({ x: 0.2, y: 1.6 - row * 0.75 }, text, { color, size: 16, bold: true, align: "left" });
      };
      const frac = (a: number, b: number): string => `${a}/${b}`;
      note(0, `red, red: ${frac(R, N)} × ${frac(R - 1, N - 1)} = ${fmt(w * hRed, 3)}`, BOTH);
      note(1, `red, blue: ${frac(R, N)} × ${frac(B, N - 1)} = ${fmt(w * (1 - hRed), 3)}`, RED_BLUE);
      note(2, `blue, red: ${frac(B, N)} × ${frac(R, N - 1)} = ${fmt((1 - w) * hBlue, 3)}`, BLUE_RED);
      note(3, `blue, blue: ${frac(B, N)} × ${frac(B - 1, N - 1)} = ${fmt((1 - w) * (1 - hBlue), 3)}`, BLUES);
    },

    readout() {
      const { R, N } = counts();
      return [
        { label: "First red", tex: `${term("first", `\\frac{${R}}{${N}}`)}` },
        { label: "Then red again", tex: `\\frac{${R} - 1}{${N} - 1} = ${term("then", `\\frac{${R - 1}}{${N - 1}}`)}` },
      ];
    },

    key() {
      const { R, N } = counts();
      return {
        label: "Both red",
        tex: `\\frac{${R}}{${N}} \\cdot \\frac{${R - 1}}{${N - 1}} = ${term("both", fmt((R / N) * ((R - 1) / (N - 1)), 3))}`,
      };
    },

    likes: [
      {
        title: "Picking socks in the dark",
        text: "With 3 black socks and 2 white in a drawer, the first sock you pull out changes what is left for the second. That is why two black socks come out with probability $\\frac{3}{5} \\cdot \\frac{2}{4}$ rather than $\\frac{3}{5} \\cdot \\frac{3}{5}$.",
      },
      {
        title: "The last biscuit in the tin",
        text: "If 2 of 5 biscuits in a tin are chocolate and someone ahead of you took a chocolate one, only 1 of the 4 left is. Your chance depends on what was taken before you, and it is that changed chance that multiplies.",
      },
    ],

    uses: [
      {
        title: "Checking a batch",
        text: "An inspector takes 2 parts from a box of 20, of which 3 are faulty, and passes the box if both are sound. That happens with probability $\\frac{17}{20} \\cdot \\frac{16}{19} \\approx 0.716$: the second part is drawn from what the first left behind, so the chance is not simply $\\left(\\frac{17}{20}\\right)^2 \\approx 0.723$.",
        tags: ["machines", "trade-tricks"],
        image: {
          src: partsBoxInspectionImage,
          caption: "Two sound parts drawn from a box of 20 with 3 faulty: the first is sound with chance 17/20, and the second, drawn from the 19 left, with chance 16/19.",
          alt: "A wooden tray of grey washers with three red faulty ones and two empty spots, gold dashed arrows leading from the spots to two grey washers with green ticks, labelled 17/20 and 16/19.",
        },
      },
      {
        title: "Dealing a pair",
        text: "The first two cards dealt from a shuffled deck make a pair with probability $1 \\cdot \\frac{3}{51} = \\frac{1}{17}$: whatever the first card is, 3 of the 51 left share its rank. A card player weighs a hand by these changing chances.",
        tags: ["game-design"],
        image: {
          src: dealtPairCardsImage,
          caption: "Whatever the first card is, only 3 of the 51 cards left in the deck match its rank, so the chance the second card makes a pair is 3/51.",
          alt: "A face-down deck labelled 51 left beside two face-up cards, a seven of hearts and a seven of spades, framed together by a gold dashed box labelled 3/51.",
        },
      },
    ],
  };
});
