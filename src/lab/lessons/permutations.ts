// Permutations and factorials. Filling a row of places one at a time leaves
// one fewer choice each time, so n people line up in n! ways and r of the
// places can be filled in n!/(n − r)! ways. The finished figure shows the r
// places filled from the queue, with the shrinking number of choices under
// each. People who must stand together are their own lesson, glued-block.

import { C, tint } from "../draw.ts";
import type { Vec } from "../geo.ts";
import { arrangements, factorial, ordering } from "../kit/counting.ts";
import { lesson, term } from "../scene.ts";
import podiumOrdersImage from "../../images/podium-orders.svg";
import cardDeckOrdersImage from "../../images/card-deck-orders.svg";

const PEOPLE = ["Ann", "Ben", "Cal", "Dee", "Eve", "Fay", "Gus"];
const COLORS = [C.gold, C.cyan, C.pink, C.green, C.violet, C.orange, C.blue];
const GOLD = C.gold;
const BOX = 1.35;

/** The centres of `count` places in a row, BOX wide with a small gap, centred on x = 0. */
const places = (count: number, y: number): Vec[] =>
  Array.from({ length: count }, (_, i) => ({ x: (i - (count - 1) / 2) * (BOX + 0.25), y }));

export default lesson((s) => {
  const n = s.slider({ label: "people", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 2, max: 7, value: 5, step: 1 });
  const r = s.slider({ label: "places", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 1, max: 7, value: 3, step: 1 });

  return {
    idea: {
      title: "Filling places in order",
      text: "To fill $r$ places from $n$ people, fill them one at a time: $n$ choices for the first place, $n - 1$ for the second, and one fewer each time, the numbers under the places. By the multiplication principle there are $n(n-1)\\cdots(n-r+1) = \\frac{n!}{(n-r)!}$ orders, where $n! = n(n-1)\\cdots 2 \\cdot 1$ is read $n$ factorial. Filling every place, $r = n$, gives all $n!$ orders of the whole row, which is why $0!$ is taken to be 1.",
    },

    draw(g, f) {
      // The slider can reach past n; bring it back so it shows the r drawn.
      if (r.value > n.value) r.value = n.value;
      const N = n.value;
      const R = Math.min(r.value, N);
      const ids = Array.from({ length: N }, (_, i) => i);
      const tick = Math.floor(f.time / 1.4);
      const total = arrangements(N, R);
      // One of the orders at a time, changing every few seconds.
      const order = ordering(ids, (tick * 7919) % factorial(N)).slice(0, R);

      // The queue of everyone, along the top, dimmed once placed.
      places(N, 3.7).forEach((p, i) => {
        const placed = order.includes(i);
        g.point(p, { color: COLORS[i], r: 8, alpha: placed ? 0.3 : 1 });
        g.label(p, PEOPLE[i], { color: COLORS[i], size: 12, bold: true, dy: -18, alpha: placed ? 0.3 : 1 });
      });

      const spots = places(R, 1.2);
      spots.forEach((p, i) => {
        const w = BOX / 2;
        g.polygon(
          [
            { x: p.x - w, y: p.y - 0.62 },
            { x: p.x + w, y: p.y - 0.62 },
            { x: p.x + w, y: p.y + 0.62 },
            { x: p.x - w, y: p.y + 0.62 },
          ],
          { color: C.dim, fill: tint(C.ink, 0.06), width: 1.5 },
        );
        const who = order[i];
        g.point({ x: p.x, y: p.y + 0.12 }, { color: COLORS[who], r: 9 });
        g.label({ x: p.x, y: p.y - 0.36 }, PEOPLE[who], { color: COLORS[who], size: 13, bold: true });
        g.label({ x: p.x, y: p.y - 1.15 }, String(N - i), { color: C.ink, size: 18, bold: true });
        if (i > 0) g.label({ x: (p.x + spots[i - 1].x) / 2, y: p.y - 1.15 }, "×", { color: C.dim, size: 16, bold: true });
      });
      g.label({ x: 0, y: -1.5 }, `${N}!/${N - R}! = ${total} orders`, { color: GOLD, size: 20, bold: true, term: "orders" });
    },

    readout() {
      const N = n.value;
      return [{ label: "Everyone in a row", tex: `${N}! = ${factorial(N)}`, tone: "dim" }];
    },

    key() {
      const N = n.value;
      const R = Math.min(r.value, N);
      return {
        label: "Orders",
        tex: `\\frac{n!}{(n - r)!} = \\frac{${N}!}{(${N} - ${R})!} = ${term("orders", `${arrangements(N, R)}`)}`,
      };
    },

    likes: [
      {
        title: "Picking teams in the playground",
        text: "The first captain's pick has the whole class to choose from, the next pick one fewer, and the last child left has no choice at all. The choices shrink by one each turn, which is all a factorial is.",
      },
      {
        title: "Setting a table",
        text: "Laying five different plates at five seats, the first plate can go to any seat, the next to any of the four left, and the last plate goes wherever is free. However the plates are laid, the count of ways is $5 \\times 4 \\times 3 \\times 2 \\times 1 = 120$.",
      },
    ],

    uses: [
      {
        title: "Medals in a final",
        text: "With 8 runners in a final, gold can go to any of 8, silver to any of the 7 left and bronze to any of the 6 after that, so there are $8 \\cdot 7 \\cdot 6 = \\frac{8!}{5!} = 336$ ways the podium can look. Betting on the exact top three is hard for this reason.",
        tags: ["sport"],
        image: {
          src: podiumOrdersImage,
          caption: "8 runners can fill gold, silver and bronze in 8 × 7 × 6 = 336 ways.",
          alt: "A three-step podium with 8, 7 and 6 written on the gold, silver and bronze steps, and the line 8 × 7 × 6 = 336.",
        },
      },
      {
        title: "Shuffling a deck",
        text: "A deck of 52 cards can be ordered in $52! \\approx 8 \\times 10^{67}$ ways, a number with 68 digits. It is so large that a well-shuffled deck is almost certainly in an order no deck has ever been in before, which is what makes shuffling fair.",
        tags: ["game-design"],
        image: {
          src: cardDeckOrdersImage,
          caption: "52 cards can be ordered in 52 × 51 × … × 1 = 52! ≈ 8 × 10⁶⁷ ways.",
          alt: "A fan of playing cards above the product 52 × 51 × 50 × … × 1, with 52! ≈ 8 × 10⁶⁷ in gold.",
        },
      },
    ],
  };
});
