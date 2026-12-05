// Choosing the holes. The pigeonhole principle is easy; using it is a matter
// of choosing the holes. Five points in a square of side 2 are five pigeons
// once the square is cut into four squares of side 1, so two share a small
// square and lie within its diagonal, √2, of each other. The finished figure
// draws the four small squares and joins, in gold, the closest pair sharing
// one, wherever the five points are dragged.

import { C, tint } from "../draw.ts";
import { clamp, dist, fmt, type Vec } from "../geo.ts";
import { box } from "../kit/proportions.ts";
import { lesson, term } from "../scene.ts";
import cellTowerCellsImage from "../../images/cell-tower-cells.svg";
import socksThreeColourHolesImage from "../../images/socks-three-colour-holes.svg";

const HOLE = C.blue;
const DOT = C.pink;
const PAIR = C.gold;

/** The square of side 2, drawn at three stage units a unit. */
const UNIT = 3;
const SQ = { x: 1.2, y: -3.2, side: 2 * UNIT };

/** Which small square a point is in, 0 to 3. */
const cell = (p: Vec): number => Math.min(1, Math.floor((p.x - SQ.x) / UNIT)) * 2 + Math.min(1, Math.floor((p.y - SQ.y) / UNIT));

export default lesson((s) => {
  const start: Vec[] = [
    { x: 2.0, y: 1.9 },
    { x: 5.6, y: 2.2 },
    { x: 2.5, y: -2.4 },
    { x: 6.3, y: -1.8 },
    { x: 4.6, y: -0.6 },
  ];
  const spots = start.map((p) =>
    s.point(p.x, p.y, {
      color: DOT,
      constrain: (q) => ({ x: clamp(q.x, SQ.x, SQ.x + SQ.side), y: clamp(q.y, SQ.y, SQ.y + SQ.side) }),
    }),
  );

  /** The closest two points that share a small square; one pair always does. */
  const closest = (): [Vec, Vec] => {
    let best: [Vec, Vec] = [spots[0], spots[1]];
    let found = false;
    for (let i = 0; i < spots.length; i++) {
      for (let j = i + 1; j < spots.length; j++) {
        if (cell(spots[i]) !== cell(spots[j])) continue;
        if (!found || dist(spots[i], spots[j]) < dist(best[0], best[1])) best = [spots[i], spots[j]];
        found = true;
      }
    }
    return best;
  };

  return {
    idea: {
      title: "Choosing the holes",
      text: "The pigeonhole principle is easy; the skill is in choosing the holes. Put five points anywhere in a square of side 2 and cut it into four squares of side 1: five points and four holes, so two points share a small square. Then they are at most its diagonal, $\\sqrt{2} \\approx 1.41$, apart. However the points move, the gold pair sharing a small square is always that close.",
    },

    draw(g) {
      for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 2; j++) {
          const a = { x: SQ.x + i * UNIT, y: SQ.y + j * UNIT };
          box(g, a, { x: a.x + UNIT, y: a.y + UNIT }, { color: HOLE, fill: tint(HOLE, 0.1), width: 2 });
        }
      }
      const [p, q] = closest();
      g.segment(p, q, { color: PAIR, width: 3, term: "pair" });

      const note = (row: number, text: string, color: string, size = 17): void => {
        g.label({ x: -7.4, y: 2.6 - row * 0.8 }, text, { color, size, bold: true, align: "left" });
      };
      note(0, "5 points, 4 squares", C.ink, 19);
      note(1, "side 2, cut into four of side 1", C.dim, 14);
      note(2.4, "two share a small square:", PAIR);
      note(3.2, `${fmt(dist(p, q) / UNIT, 2)} apart, at most 1.41`, PAIR);
    },

    readout() {
      return [
        { label: "Pigeonhole", tex: "5 \\text{ points} > 4 \\text{ squares}" },
        { label: "Diagonal of a small square", tex: "\\sqrt{1^2 + 1^2} = \\sqrt{2} \\approx 1.41", tone: "dim" },
      ];
    },

    key() {
      const [p, q] = closest();
      return { label: "Pair in one small square", tex: `${term("pair", fmt(dist(p, q) / UNIT, 2))} \\le \\sqrt{2}`, tone: "good" };
    },

    likes: [
      {
        title: "Picnic blankets",
        text: "Five friends sit down on a park lawn marked out in four picnic blankets. However they spread out, two of them end up on the same blanket, and so within a blanket's width of each other.",
      },
      {
        title: "Days of the week",
        text: "Pick any eight dates and two fall on the same day of the week. The holes here are the seven days, and choosing them is the whole trick: nobody needs to look at a calendar.",
      },
    ],

    uses: [
      {
        title: "Spacing cell towers",
        text: "Engineers who must keep transmitters apart split a region into cells and ask how many fit. If a 2 km square holds five masts, cutting it into four 1 km squares shows two masts lie within $\\sqrt{2} \\approx 1.41$ km of each other, so no plan with five masts can keep them all farther apart than that.",
        tags: ["electrical"],
        image: {
          src: cellTowerCellsImage,
          caption: "Five masts in a 2 km square cut into four 1 km cells put two masts in one cell, at most √2 ≈ 1.41 km apart.",
          alt: "A green 2 km square split into four 1 km cells holding five masts, one cell shaded gold with two masts joined by a gold line.",
        },
      },
      {
        title: "Socks in the dark",
        text: "A drawer holds socks in three colours. Choosing the colours as holes, four socks pulled out in the dark must include a matching pair, so a traveller packing before dawn takes four and is sure of a pair.",
        tags: ["home", "travel"],
        image: {
          src: socksThreeColourHolesImage,
          caption: "With the three colours as holes, four socks must put two in the same colour, a matching pair.",
          alt: "Three wooden bins marked red, blue and green with four socks between them, the two red socks circled in gold and labelled a pair.",
        },
      },
    ],
  };
});
