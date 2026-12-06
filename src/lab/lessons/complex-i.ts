// The square root of −1, as a turn. Multiplying by −1 turns the number line
// half way round, so a number whose square is −1 must turn it a quarter of
// the way, off the line. The finished figure shows both routes from 3 to −3:
// one half turn below, two quarter turns through 3i above.

import { C } from "../draw.ts";
import { polar } from "../geo.ts";
import { cx, plane, vector } from "../kit/complex.ts";
import { lesson } from "../scene.ts";
import capacitorCurrentLeadImage from "../../images/capacitor-current-lead.svg";

const R = 3;
const TURN = C.gold;
const HALF = C.pink;
const QUARTER = Math.PI / 2;
const O = { x: 0, y: 0 };

export default lesson(() => ({
  idea: {
    title: "The square root of −1",
    text: "Multiplying by $-1$ turns the number line half way round 0, sending $3$ to $-3$, so no number on the line squares to $-1$: any number times itself comes out positive. A number $i$ with $i \\cdot i = -1$ must make half that turn each time it is used, a quarter turn, which lifts $3$ off the line to $3i$ and then on round to $-3$. That number is the imaginary unit $i$, with $i^2 = -1$, one unit up on a new axis.",
  },

  draw(g) {
    plane(g);
    g.arc(O, R, -Math.PI, 0, { color: HALF, width: 2.5, dash: [6, 5] });
    g.label({ x: 0, y: -R }, "× (−1)", { color: HALF, size: 15, bold: true, dy: -14 });
    for (let j = 0; j < 2; j++) {
      g.arc(O, R + 0.25, j * QUARTER + 0.05, (j + 1) * QUARTER - 0.05, { color: TURN, width: 2.5 });
      g.label(polar(O, R + 0.7, (j + 0.5) * QUARTER), "×i", { color: TURN, size: 14, bold: true, dy: -5 });
    }
    vector(g, cx(R, 0), { color: C.cyan, label: "3" });
    vector(g, cx(0, R), { color: TURN, label: "3i" });
    vector(g, cx(-R, 0), { color: C.pink, label: "−3" });
  },

  readout() {
    return [
      { label: "Half a turn", tex: "3 \\cdot (-1) = -3" },
      { label: "Two quarter turns", tex: "3 \\cdot i \\cdot i = 3i^2 = -3" },
      { label: "So", tex: "i^2 = -1", tone: "good" },
    ];
  },

  likes: [
    {
      title: "About turn",
      text: "A soldier told \"about turn\" faces the opposite way: that is multiplying by $-1$. Told \"left turn\" twice, they end up the same way round. A left turn is a step that, done twice, makes an about turn, and that is exactly what multiplying by $i$ does to a direction.",
    },
  ],

  uses: [
    {
      title: "A capacitor's quarter turn",
      text: "In an alternating-current circuit, the current through a capacitor peaks a quarter of a cycle before the voltage across it. Electrical engineers describe that quarter-cycle shift as multiplication by $j$, their name for $i$, since $i$ already means current. A coil shifts the current a quarter cycle the other way, $-j$.",
      tags: ["electrical"],
      image: {
        src: capacitorCurrentLeadImage,
        caption: "In a capacitor the current wave peaks a quarter cycle before the voltage wave; engineers write that quarter turn as a factor j.",
        alt: "Two sine waves beside a capacitor symbol, the gold current wave a quarter cycle ahead of the blue voltage wave, with a gold double arrow between their peaks.",
      },
    },
  ],
}));
