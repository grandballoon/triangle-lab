// Powers of i go round. Each factor of i is a quarter turn, so the powers of
// i visit 1, i, −1, −i and come back: i^k depends only on the remainder when
// k is divided by 4. A slider sets k; the figure shows k quarter turns.

import { C } from "../draw.ts";
import { polar } from "../geo.ts";
import { cx, plane, texCx, textCx, vector } from "../kit/complex.ts";
import { lesson, term } from "../scene.ts";
import leftTurnsReturnImage from "../../images/left-turns-return.svg";

const R = 3;
const TURN = C.gold;
const QUARTER = Math.PI / 2;
const O = { x: 0, y: 0 };

/** i^k, exactly. */
const powerOfI = (k: number): { x: number; y: number } => [cx(1, 0), cx(0, 1), cx(-1, 0), cx(0, -1)][((k % 4) + 4) % 4];

export default lesson((s) => {
  const k = s.slider({ label: "k =", at: { x: -7.4, y: -4.3 }, width: 5, min: 0, max: 12, value: 11, step: 1 });

  return {
    idea: {
      title: "Powers of i",
      text: "Each factor of $i$ is a quarter turn, so the powers of $i$ go round the circle: $i^1 = i$, $i^2 = -1$, $i^3 = -i$, $i^4 = 1$, and then the cycle repeats. Four quarter turns make a full turn, so $i^k$ depends only on the remainder when $k$ is divided by 4: $i^{11} = i^{8} \\cdot i^{3} = -i$. The gold arcs count the quarter turns, one for each factor of $i$.",
    },

    draw(g) {
      // One quarter-turn arc per factor of i, each lap a little further out.
      for (let j = 0; j < k.value; j++) {
        const r = R - 0.25 + (j % 4) * 0.12 + Math.floor(j / 4) * 0.5;
        g.arc(O, r, j * QUARTER + 0.05, (j + 1) * QUARTER - 0.05, { color: TURN, width: 2, alpha: 0.8 });
        if (j < 4) g.label(polar(O, r + 0.35, (j + 0.5) * QUARTER), "×i", { color: TURN, size: 13, bold: true, dy: -5 });
      }
      plane(g);
      for (let j = 0; j < 4; j++) {
        const p = powerOfI(j);
        g.point({ x: R * p.x, y: R * p.y }, { color: C.dim, r: 4 });
      }
      const z = powerOfI(k.value);
      vector(g, cx(R * z.x, R * z.y), { color: C.cyan, label: `3·${textCx(z)}`, term: "power" });
    },

    readout() {
      const kk = k.value;
      const rem = kk % 4;
      return [
        { label: "The rule", tex: "i^2 = -1,\\quad i^4 = 1" },
        {
          label: `${kk} quarter turns`,
          tex: `i^{${kk}} = (i^4)^{${Math.floor(kk / 4)}} \\cdot i^{${rem}} = i^{${rem}}`,
        },
      ];
    },

    key() {
      const kk = k.value;
      return { label: "The power", tex: `i^{${kk}} = ${term("power", texCx(powerOfI(kk)))}`, tone: "good" };
    },

    likes: [
      {
        title: "The days of the week",
        text: "Today's weekday in 100 days depends only on the remainder of 100 divided by 7, because the days repeat every 7. Powers of $i$ repeat every 4 in the same way, so $i^{100}$ is $i^0 = 1$: 100 divided by 4 leaves nothing over.",
      },
    ],

    uses: [
      {
        title: "Four left turns",
        text: "Walk round a block turning left at every corner. Each turn rotates your direction a quarter turn, which is multiplying it by $i$. After two turns you face back the way you came, $i^2 = -1$, and after four you face the way you started, $i^4 = 1$. Turning right is multiplying by $-i$.",
        tags: ["navigation", "travel"],
        image: {
          src: leftTurnsReturnImage,
          caption: "Four left turns bring a walker back to facing the way they started: each turn is a multiplication by i, and i⁴ = 1.",
          alt: "A city block seen from above with a walker's path going round it, turning left at each of the four corners, each corner arrow marked ×i.",
        },
      },
    ],
  };
});
