// Solving ax + b = cx + d. Each side of the equation is drawn as a line, so
// the solution is the x where the two lines cross. The finished figure also
// draws, faintly, the equation after each legal move — take b from both
// sides, take cx from both sides, divide both sides by a − c — and every one
// of those pairs crosses above the same x, on one gold line: the moves slide
// the crossing up and down but never sideways, until it reads x = something.

import { C } from "../draw.ts";
import { fmt } from "../geo.ts";
import { axes, onStage, texLinear, type Graph } from "../kit/algebra.ts";
import { lesson, term, type Readout } from "../scene.ts";
import knittingGaugeSwatchImage from "../../images/knitting-gauge-swatch.svg";
import ovenDialTemperatureImage from "../../images/oven-dial-temperature.svg";
import phonePlanBillsImage from "../../images/phone-plan-bills.svg";
import planterTrimSquareRoundImage from "../../images/planter-trim-square-round.svg";
import shelfBoardCutsImage from "../../images/shelf-board-cuts.svg";

const LEFT = C.cyan;
const RIGHT = C.orange;
const ANSWER = C.gold;
/** The sides' values climb fast, so the vertical axis is squeezed fourfold. */
const GRAPH: Graph = { origin: { x: 0, y: 0 }, unit: { x: 1, y: 4 } };

/** One side of the equation, px + q. */
interface Side {
  p: number;
  q: number;
}
type Stage = [Side, Side];

/** `- 5`, `+ 5` or nothing: taking `v` (times `variable`) away. */
function minus(v: number, variable = ""): string {
  if (v === 0) return "";
  const size = Math.abs(v) === 1 && variable ? "" : fmt(Math.abs(v));
  return ` ${v < 0 ? "+" : "-"} ${size}${variable}`;
}

/** A side for a canvas label: 3x + 5, −x, 7. */
function sideText(side: Side): string {
  const p = fmt(side.p, 2);
  const q = fmt(Math.abs(side.q), 2);
  const px = p === "0" ? "" : p === "1" ? "x" : p === "-1" ? "−x" : `${p.replace("-", "−")}x`;
  if (!px) return fmt(side.q, 2).replace("-", "−");
  return q === "0" ? px : `${px} ${side.q < 0 ? "−" : "+"} ${q}`;
}

export default lesson((s) => {
  const a = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 2.8, min: -3, max: 3, value: 3, step: 1 });
  const b = s.slider({ label: "b =", at: { x: -3.8, y: -4.3 }, width: 2.8, min: -12, max: 12, value: 5, step: 1 });
  const c = s.slider({ label: "c =", at: { x: 0, y: -4.3 }, width: 2.8, min: -3, max: 3, value: 1, step: 1 });
  const d = s.slider({ label: "d =", at: { x: 3.8, y: -4.3 }, width: 2.8, min: -12, max: 12, value: 11, step: 1 });

  /** The equation after each move: as given, minus b, minus cx, divided by a − c. */
  const stages = (): Stage[] => {
    const [A, B, Cc, D] = [a.value, b.value, c.value, d.value];
    const k = A - Cc;
    const s0: Stage = [{ p: A, q: B }, { p: Cc, q: D }];
    const s1: Stage = [{ p: A, q: 0 }, { p: Cc, q: D - B }];
    const s2: Stage = [{ p: k, q: 0 }, { p: 0, q: D - B }];
    if (k === 0) return [s0, s1, s2];
    return [s0, s1, s2, [{ p: 1, q: 0 }, { p: 0, q: (D - B) / k }]];
  };
  /** The solution, or null when the slopes match. */
  const answer = (): number | null => (a.value === c.value ? null : (d.value - b.value) / (a.value - c.value));

  return {
    idea: {
      title: "Both sides as lines",
      text: "Each side of $ax + b = cx + d$ is a line, and a solution is an $x$ where the two sides are equal: where the lines cross. Taking $b$ from both sides, then $cx$, then dividing both by $a - c$ moves both lines alike, so the crossing slides up or down but keeps its $x$. The faint pairs are the equation after each of those moves, and all their crossings stand on the one gold line above $x = \\frac{d - b}{a - c}$.",
    },

    draw(g) {
      const all = stages();
      const line = (side: Side, color: string, faint: boolean): void =>
        g.line(onStage(GRAPH, { x: 0, y: side.q }), onStage(GRAPH, { x: 1, y: side.p + side.q }), {
          color,
          width: faint ? 2 : 3,
          dash: faint ? [6, 6] : undefined,
          alpha: faint ? 0.45 : 1,
        });

      axes(g, GRAPH, { xName: "x" });
      for (const [left, right] of all.slice(1)) {
        line(right, RIGHT, true);
        line(left, LEFT, true);
      }
      line(all[0][1], RIGHT, false);
      line(all[0][0], LEFT, false);

      const x = answer();
      if (x !== null) {
        const meets = all.map(([left]) => onStage(GRAPH, { x, y: left.p * x + left.q }));
        const foot = onStage(GRAPH, { x, y: 0 });
        const ys = [...meets, foot].map((p) => p.y);
        g.segment({ x: foot.x, y: Math.min(...ys) }, { x: foot.x, y: Math.max(...ys) }, { color: ANSWER, width: 2, dash: [5, 5] });
        meets.forEach((p, i) => g.point(p, { color: ANSWER, r: i === 0 ? 7 : 5 }));
        g.point(foot, { color: ANSWER, r: 5, term: "answer" });
        g.label(foot, `x = ${fmt(x, 2).replace("-", "−")}`, { color: ANSWER, size: 15, bold: true, dy: meets[0].y >= foot.y ? -22 : 22, term: "answer" });
      }

      g.label({ x: -7.7, y: 4.5 }, `left side: ${sideText(all[0][0])}`, { color: LEFT, size: 17, bold: true, align: "left" });
      g.label({ x: -7.7, y: 3.9 }, `right side: ${sideText(all[0][1])}`, { color: RIGHT, size: 17, bold: true, align: "left" });
    },

    readout() {
      const [A, B, Cc, D] = [a.value, b.value, c.value, d.value];
      const k = A - Cc;
      const rows: Readout[] = [
        { label: "The equation", tex: `${texLinear(A, B)} = ${texLinear(Cc, D)}` },
        {
          label: "Subtract b from both sides",
          tex: `${texLinear(A, B)}${minus(B)} = ${texLinear(Cc, D)}${minus(B)} \;\\Rightarrow\; ${texLinear(A, 0)} = ${texLinear(Cc, D - B)}`,
        },
        {
          label: "Subtract cx from both sides",
          tex: `${texLinear(A, 0)}${minus(Cc, "x")} = ${texLinear(Cc, D - B)}${minus(Cc, "x")} \;\\Rightarrow\; ${texLinear(k, 0)} = ${fmt(D - B)}`,
        },
      ];
      const x = answer();
      if (x !== null) {
        rows.push({
          label: "Both sides at the answer",
          tex: `${fmt(A * x + B, 2)} = ${fmt(Cc * x + D, 2)}`,
          tone: "good",
        });
      }
      return rows;
    },

    key() {
      const x = answer();
      if (x !== null) return { label: "Where the lines cross", tex: `x = \\frac{d - b}{a - c} = ${term("answer", fmt(x, 2))}`, tone: "good" };
      return d.value === b.value
        ? { label: "The same line", tex: "0 = 0:\\ \\text{every } x \\text{ works}", tone: "good" }
        : { label: "Parallel lines", tex: `0 = ${fmt(d.value - b.value)}:\\ \\text{no } x \\text{ works}`, tone: "warn" };
    },

    likes: [
      {
        title: "Weighing parcels on a pan balance",
        text: "A pan balance sits level when its two pans hold the same weight, just as an equation holds when its two sides are equal. Lift the same 100 g weight off both pans, or halve what is on each, and it stays level; do it to one pan alone and it tips. Taking the same number of identical unknown parcels off each pan keeps it level too, and that is the move that gathers the $x$ terms. Solving is a run of such fair moves, until one pan holds a single parcel $x$ and the other says what it weighs.",
      },
      {
        title: "Two candles burning down",
        text: "Light a tall candle that burns quickly and a short one that burns slowly. Each height falls steadily with time, so each is a straight line, and the moment they stand equally tall is where the lines cross. Stand both on a 10 cm block and both heights go up by 10 cm, but they still match at the same moment: adding or taking the same from both sides moves the crossing up or down, never sideways.",
      },
    ],

    uses: [
      {
        title: "Trim round a planter",
        text: "You have 120 cm of trim to run round the rim of a planter. A square planter of side $s$ uses $4s$ of it, so $4s = 120$ and $s = 30$ cm. A round one of diameter $d$ uses $\\pi d$, so $d = 120 \\div \\pi \\approx 38.2$ cm: for the same trim, the round planter can be wider across.",
        tags: ["gardening", "carpentry"],
        image: {
          src: planterTrimSquareRoundImage,
          caption: "Two planters with the same 120 cm of trim round the rim: the square one is 30 cm a side, the round one about 38 cm across.",
          alt: "Top view of a square wooden planter marked 30 and a round terracotta planter marked 38 across, each rim traced in dashed gold.",
        },
      },
      {
        title: "Which phone plan is cheaper?",
        text: "One plan costs 20 a month plus 2 for each gigabyte; another costs 35 a month plus 0.50 a gigabyte. Setting the two bills equal, $2x + 20 = 0.5x + 35$, gives $x = 10$: under 10 GB a month the first plan is cheaper, over it the second.",
        tags: ["money"],
        image: {
          src: phonePlanBillsImage,
          caption: "Two phone plans as lines of cost against data: they cross at 10 GB, where the two bills are equal.",
          alt: "A phone beside a graph of a red and a teal line crossing at a gold dot above 10 on the horizontal axis.",
        },
      },
      {
        title: "Equal shelves from one board",
        text: "A 90 cm board is to be cut into three equal shelves, and each of the two saw cuts turns 0.3 cm of wood to dust. So $3x + 0.6 = 90$, and each shelf is $x = 29.8$ cm. Marking off 30 cm for each would leave the last one short.",
        tags: ["carpentry", "trade-tricks"],
        image: {
          src: shelfBoardCutsImage,
          caption: "A 90 cm board cut into three shelves: the two saw cuts take 0.6 cm between them, so each shelf is 29.8 cm.",
          alt: "A board on a bench with two saw cuts and a saw in the second, three equal gold dashed spans below marked 29.8.",
        },
      },
      {
        title: "Oven temperatures",
        text: "A recipe gives the oven in °F and your oven reads °C. Solving $F = \\tfrac95 C + 32$ for $C$ takes this lesson's two moves: subtract 32 from both sides, then divide both by $\\tfrac95$. For 350 °F that is about 177 °C.",
        tags: ["home"],
        image: {
          src: ovenDialTemperatureImage,
          caption: "An oven and a thermometer read in both scales: 350 °F lines up with about 177 °C.",
          alt: "An oven beside a thermometer, with a gold dashed line across it labelled 350°F on one side and 177°C on the other.",
        },
      },
      {
        title: "Casting on to a gauge",
        text: "Knitting patterns give a gauge, such as 22 stitches to 10 cm, and the number of stitches to cast on follows from it. A pattern asks for 112 stitches across a jumper's front: 2 for the seams and 2.2 for every centimetre, so $2.2w + 2 = 112$ and the front is $w = 50$ cm wide. A knitter whose swatch has only 20 stitches to 10 cm gets $2w + 2 = 112$ instead, a front 55 cm wide, which is why knitters measure a swatch before casting on.",
        tags: ["fiber-arts", "trade-tricks"],
        image: {
          src: knittingGaugeSwatchImage,
          caption: "A knitted swatch: counting the stitches across 10 cm gives the gauge, and the cast-on is that rate times the width plus the seam stitches.",
          alt: "A red knitted swatch of V-shaped stitches lying on a ruler, with two knitting needles beside it and a dashed gold bracket marking 10 cm across ten stitches.",
        },
      },
    ],
  };
});
