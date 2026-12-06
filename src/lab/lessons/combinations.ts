// Overcounting and choosing. Counting ordered lists of r people from n counts
// each group once for every one of its r! orders, so dividing by r! counts the
// groups: n choose r. The finished figure lists every committee as a column
// of its orders, one boxed in gold. Rows of things where some are alike, the
// same idea again, are their own lesson, alike-arrangements.

import { C, tint } from "../draw.ts";
import type { Vec } from "../geo.ts";
import { arrangements, choose, factorial, ordering, subsets } from "../kit/counting.ts";
import { lesson, term } from "../scene.ts";
import pizzaToppingsChooseImage from "../../images/pizza-toppings-choose.svg";
import lotterySixOfFortyNineImage from "../../images/lottery-six-of-49.svg";

const PEOPLE = ["Ann", "Ben", "Cal", "Dee", "Eve", "Fay", "Gus", "Hal"];
const COLORS = [C.gold, C.cyan, C.pink, C.green, C.violet, C.orange, C.blue, C.red];
const GOLD = C.gold;

export default lesson((s) => {
  const n = s.slider({ label: "n =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 2, max: 8, value: 5, step: 1 });
  const r = s.slider({ label: "r =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 1, max: 8, value: 3, step: 1 });

  return {
    idea: {
      title: "Dividing out the order",
      text: "Each column is one committee of $r$ chosen from $n$ people, and its rows are the orders the same committee can be listed in. Counting ordered lists counts every committee once for each of its $r!$ orders, the gold box, so dividing by $r!$ counts the committees. The number of ways to choose $r$ things from $n$, when order does not matter, is $\\binom{n}{r} = \\frac{n!}{r!(n-r)!}$, read $n$ choose $r$.",
    },

    draw(g, f) {
      // The slider can reach past n; bring it back so it shows the r drawn.
      if (r.value > n.value) r.value = n.value;
      const N = n.value;
      const R = Math.min(r.value, N);
      const ids = Array.from({ length: N }, (_, i) => i);
      const tick = Math.floor(f.time / 1.4);
      const dot = (p: Vec, who: number, rad = 7, alpha = 1): void => g.point(p, { color: COLORS[who], r: rad, alpha });

      // Committees as columns, each column listing its orders as rows of dots.
      const groups = subsets(ids, R);
      const orders = factorial(R);
      const shownOrders = Math.min(orders, 6);
      const pitch = 0.3;
      const colWidth = R * pitch + 0.45;
      const shownGroups = Math.min(groups.length, Math.floor(15 / colWidth));
      const left = -(shownGroups * colWidth) / 2;
      // One committee at a time is boxed, and picked out in the crowd.
      const lit = tick % shownGroups;

      ids.forEach((i) => {
        const picked = groups[lit].includes(i);
        const p = { x: (i - (N - 1) / 2) * 1.35, y: 3.9 };
        if (picked) g.circle(p, 0.42, { color: GOLD, width: 2.5 });
        dot(p, i, 9, picked ? 1 : 0.35);
        g.label(p, PEOPLE[i], { color: COLORS[i], size: 12, bold: true, dy: -22, alpha: picked ? 1 : 0.35 });
      });

      groups.slice(0, shownGroups).forEach((group, c) => {
        const x = left + c * colWidth + 0.22;
        for (let k = 0; k < shownOrders; k++) {
          const y = 2.2 - k * 0.5;
          ordering(group, k).forEach((who, j) => dot({ x: x + (j + 0.5) * pitch, y }, who, 5));
        }
        if (c === lit) {
          const top = 2.5;
          const bottom = 2.2 - (shownOrders - 1) * 0.5 - 0.3;
          g.polygon(
            [
              { x: x - 0.1, y: top },
              { x: x + R * pitch + 0.1, y: top },
              { x: x + R * pitch + 0.1, y: bottom },
              { x: x - 0.1, y: bottom },
            ],
            { color: GOLD, fill: tint(GOLD, 0.12), width: 2, term: "orders" },
          );
        }
      });

      const more = groups.length > shownGroups || orders > shownOrders ? "  (some not shown)" : "";
      g.label({ x: 0, y: -1.3 }, `${arrangements(N, R)} lists ÷ ${R}! orders each${more}`, { color: C.ink, size: 17, bold: true });
      g.label({ x: 0, y: -2.2 }, `= ${choose(N, R)} committees`, { color: GOLD, size: 20, bold: true, term: "committees" });
    },

    readout() {
      const N = n.value;
      const R = Math.min(r.value, N);
      return [
        { label: "Ordered lists", tex: `\\frac{${N}!}{(${N} - ${R})!} = ${arrangements(N, R)}` },
        { label: "Orders of each committee", tex: `${R}! = ${term("orders", `${factorial(R)}`)}` },
      ];
    },

    key() {
      const N = n.value;
      const R = Math.min(r.value, N);
      return { label: "Committees", tex: `\\binom{${N}}{${R}} = \\frac{${N}!}{${R}! \\, (${N} - ${R})!} = ${term("committees", `${choose(N, R)}`)}` };
    },

    likes: [
      {
        title: "A hand of cards",
        text: "A hand of cards is the same hand however the cards were dealt to you. Counting deals counts each hand once for every order it could have arrived in, so the number of hands is the number of deals divided by that.",
      },
      {
        title: "Counting legs to count sheep",
        text: "Counting the legs in a field and dividing by 4 gives the sheep: every sheep was counted exactly 4 times. Dividing out an overcount works whenever each thing is counted the same number of times.",
      },
    ],

    uses: [
      {
        title: "Choosing pizza toppings",
        text: "A pizzeria offering 8 toppings, three to a pizza, can make $\\binom{8}{3} = \\frac{8 \\cdot 7 \\cdot 6}{3 \\cdot 2 \\cdot 1} = 56$ different pizzas: the 336 ordered picks divided by the 6 orders of each set of three. Pepperoni, onion and olive in any order is still one pizza.",
        tags: ["home"],
        image: {
          src: pizzaToppingsChooseImage,
          caption: "Three toppings from eight: 8 × 7 × 6 ordered picks, divided by 3! = 6, make 56 different pizzas.",
          alt: "A pizza with three gold toppings above a row of eight topping dots, and the line 8 × 7 × 6 ÷ 6 = 56.",
        },
      },
      {
        title: "The odds of a lottery",
        text: "A lottery that draws 6 numbers from 49 has $\\binom{49}{6} = 13{,}983{,}816$ possible draws, since the order of the balls does not matter. One ticket wins the jackpot about once in 14 million draws, which is the count that sets the prize.",
        tags: ["money"],
        image: {
          src: lotterySixOfFortyNineImage,
          caption: "Six numbers from 49, in any order: 49 choose 6 = 13 983 816 possible draws.",
          alt: "Six lottery balls numbered 3, 11, 19, 26, 38 and 44 above the line 49 choose 6 = 13 983 816.",
        },
      },
    ],
  };
});
