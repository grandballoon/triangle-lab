// Motion word problems: rate × time = distance. On a graph of distance against
// time a steady trip is a straight line whose slope is its speed. A second,
// faster car that leaves later starts its line further right and climbs more
// steeply, and the finished figure marks in gold where it catches the first:
// where the lines cross, which is where the two distance equations are equal.
// "now" runs the clock, and the road along the top shows both cars then.

import { C } from "../draw.ts";
import { clamp, fmt } from "../geo.ts";
import { axes, onStage, type Graph } from "../kit/algebra.ts";
import { lesson, term, type Readout } from "../scene.ts";
import bikeCatchingWalkerImage from "../../images/bike-catching-walker.svg";
import cheetahChaseImage from "../../images/cheetah-chase.svg";
import cyclistsMeetingImage from "../../images/cyclists-meeting.svg";
import navAppArrivalImage from "../../images/nav-app-arrival.svg";

const FIRST = C.cyan;
const SECOND = C.orange;
const MEET = C.gold;
/** Hours across, 80 miles up per stage unit, starting at the lower left. */
const GRAPH: Graph = { origin: { x: -7, y: -3 }, unit: { x: 1, y: 80 } };
const LAST_HOUR = 14.4;
/** The road along the top, drawn to its own scale: miles per stage unit. */
const ROAD_Y = 4.4;
const ROAD_SCALE = 50;

const hours = (t: number): string => `${fmt(t, 2)} h`;
const miles = (d: number): string => `${fmt(d, 1)} mi`;

export default lesson((s) => {
  const v1 = s.slider({ label: "r₁ =", format: (v) => `${v} mph`, at: { x: -7.6, y: -4.3 }, width: 3.4, min: 20, max: 70, value: 40, step: 5 });
  const v2 = s.slider({ label: "r₂ =", format: (v) => `${v} mph`, at: { x: -2.4, y: -4.3 }, width: 3.4, min: 20, max: 90, value: 60, step: 5 });
  const lead = s.slider({ label: "h =", format: (v) => `${v} h`, at: { x: 2.8, y: -4.3 }, width: 3.4, min: 0, max: 5, value: 2, step: 0.5 });
  const clock = s.point(GRAPH.origin.x + 1, GRAPH.origin.y, {
    label: "now",
    color: C.ink,
    constrain: (p) => ({ x: clamp(p.x, GRAPH.origin.x, GRAPH.origin.x + LAST_HOUR), y: GRAPH.origin.y }),
  });

  const first = (t: number): number => v1.value * Math.max(0, t);
  const second = (t: number): number => v2.value * Math.max(0, t - lead.value);
  /** When the second car draws level, or null if it never does after it sets off. */
  const catchUp = (): number | null => {
    const gain = v2.value - v1.value;
    if (gain <= 0) return null;
    return (v2.value * lead.value) / gain;
  };
  /** Whether the catching-up point is on the graph. */
  const onGraph = (t: number | null): t is number => t !== null && t <= LAST_HOUR;

  return {
    idea: {
      title: "Same place, same time",
      text: "At a steady speed each hour adds the same distance, $d = rt$, so on a graph of distance against time a trip is a straight line whose slope is its speed. The second car waits out the head start $h$ and then drives at $r_2$, so it covers $d = r_2(t - h)$: a steeper line that starts later. It draws level where the lines cross, when $r_1 t = r_2(t - h)$, that is at $t = \\frac{r_2 h}{r_2 - r_1}$, marked in gold. A car no faster than the first never gets there.",
    },

    draw(g) {
      const now = clock.x - GRAPH.origin.x;
      const meetAt = catchUp();
      const at = (t: number, d: number) => onStage(GRAPH, { x: t, y: d });

      axes(g, GRAPH, { positive: true, xName: "hours", yName: "miles" });
      g.path([at(0, 0), at(LAST_HOUR, first(LAST_HOUR))], { color: FIRST });
      g.path([at(0, 0), at(lead.value, 0)], { color: SECOND, dash: [4, 6], width: 2 });
      g.path([at(lead.value, 0), at(LAST_HOUR, second(LAST_HOUR))], { color: SECOND });
      if (onGraph(meetAt)) {
        const p = at(meetAt, first(meetAt));
        g.segment(p, at(meetAt, 0), { color: MEET, width: 2, dash: [5, 5] });
        g.segment(p, at(0, first(meetAt)), { color: MEET, width: 2, dash: [5, 5] });
        g.point(at(meetAt, 0), { color: MEET, r: 5, term: "meet" });
        g.point(p, { color: MEET, r: 8 });
        g.label(p, `${hours(meetAt)}, ${miles(first(meetAt))}`, { color: MEET, size: 14, bold: true, dx: -14, dy: 18, align: "right" });
      }

      // The clock on both lines, and the two cars on the road at that moment.
      g.segment(at(now, 0), at(now, Math.max(first(now), second(now))), { color: C.dim, width: 1.5, dash: [3, 5] });
      g.point(at(now, first(now)), { color: FIRST, r: 6 });
      g.point(at(now, second(now)), { color: SECOND, r: 6 });
      const road = (d: number) => ({ x: GRAPH.origin.x + d / ROAD_SCALE, y: ROAD_Y });
      const roadEnd = road(ROAD_SCALE * (7.6 - GRAPH.origin.x));
      g.segment(road(0), roadEnd, { color: C.faint, width: 10 });
      g.label(road(0), "start", { color: C.dim, size: 12, dx: -8, align: "right" });
      g.point(road(Math.min(first(now), ROAD_SCALE * 14.5)), { color: FIRST, r: 8 });
      g.point(road(Math.min(second(now), ROAD_SCALE * 14.5)), { color: SECOND, r: 8 });
    },

    readout() {
      const now = clock.x - GRAPH.origin.x;
      const [r1, r2, h] = [v1.value, v2.value, lead.value];
      const rows: Readout[] = [
        { label: "First car", tex: `d = ${r1}t = ${r1}(${fmt(now, 2)}) = ${fmt(first(now), 1)}` },
        {
          label: "Second car",
          tex: now >= h ? `d = ${r2}(t - ${fmt(h)}) = ${fmt(second(now), 1)}` : `\\text{waiting until } t = ${fmt(h)}`,
          tone: now >= h ? "plain" : "dim",
        },
        { label: "Draw level", tex: `${r1}t = ${r2}(t - ${fmt(h)}) \;\\Rightarrow\; ${fmt(r2 - r1)}t = ${fmt(r2 * h)}` },
      ];
      const t = catchUp();
      if (t !== null) rows.push({ label: "Where", tex: `d = ${r1} \\cdot ${fmt(t, 2)} = ${fmt(r1 * t, 1)}\\ \\text{mi}` });
      return rows;
    },

    key() {
      const [r1, r2, h] = [v1.value, v2.value, lead.value];
      const t = catchUp();
      if (t === null) {
        return {
          label: "Catches up",
          tex: r2 === r1 ? "\\text{never: the lines are parallel}" : `t = ${fmt((r2 * h) / (r2 - r1), 2)} < ${fmt(h)}:\\ \\text{never}`,
          tone: "warn",
        };
      }
      const value = fmt(t, 2);
      return { label: "Catches up", tex: `t = \\frac{r_2 h}{r_2 - r_1} = ${onGraph(t) ? term("meet", value) : value}\\ \\text{h}` };
    },

    likes: [
      {
        title: "Catching up a friend in the street",
        text: "Your friend leaves the café a few minutes before you and strolls off at a steady pace. The gap between you is what they walked in that head start, and each minute you win back the difference between your speed and theirs. Walk at their pace and the gap never closes: on the graph, the two lines are parallel.",
      },
      {
        title: "Lapping someone on a running track",
        text: "On a 400 m track, a faster runner laps a slower one at the moment they have run exactly 400 m more. Both distances grow steadily, so setting the faster runner's distance equal to the slower one's plus 400 is one linear equation in the time, just like the cars'. The lap happens where the two lines on the graph have drawn 400 m apart.",
      },
    ],

    uses: [
      {
        title: "Catching up on a bike",
        text: "A friend sets off walking to the park at 5 km/h, and you leave 20 minutes later on a bike at 15 km/h. Setting the distances equal, $5t = 15\\left(t - \\tfrac13\\right)$, gives $t = \\tfrac12$ hour: you catch them 2.5 km from home, ten minutes after you set off.",
        tags: ["travel"],
        image: {
          src: bikeCatchingWalkerImage,
          caption: "A cyclist leaving 20 minutes after a walker: their distance–time lines meet 2.5 km from home, where the bike catches up.",
          alt: "A house, a cyclist and a walker on a road, with two dashed gold lines from the house meeting at a dot above the point marked 2.5.",
        },
      },
      {
        title: "Meeting on the road",
        text: "Two friends 30 km apart cycle toward each other at 12 and 18 km/h. Their distances add up to the gap, $12t + 18t = 30$, so they meet after 1 hour, 12 km from the slower rider's house: not halfway, because the faster one covers more.",
        tags: ["travel"],
        image: {
          src: cyclistsMeetingImage,
          caption: "Two cyclists riding towards each other from 30 km apart: they meet after an hour, 12 km from the slower rider's house.",
          alt: "Two houses with a cyclist heading out from each towards the other, and a gold dashed span above split at the meeting point into 12 and 18.",
        },
      },
      {
        title: "Arrival estimates",
        text: "A navigation app predicts when you will reach someone driving ahead of you, or meet someone coming the other way, by setting two distance equations equal and solving for the time.",
        tags: ["travel", "navigation"],
        image: {
          src: navAppArrivalImage,
          caption: "A navigation app working out when you reach a car ahead: it sets the two distance equations equal and solves for the time.",
          alt: "A phone map with a red car, a teal car further along the road and a gold pin between them, beside a red and a teal line crossing at a gold dot.",
        },
      },
      {
        title: "A cheetah's sprint",
        text: "A cheetah creeps as close as it can before it sprints, because most of its chases are over within a few hundred metres. Suppose it starts 50 m behind a gazelle, running at 25 m/s to the gazelle's 20 m/s. Setting the distances equal, $25t = 50 + 20t$, gives $t = 10$ seconds and a run of 250 m. From 100 m back it would need 20 seconds and 500 m, longer than most chases last.",
        tags: ["nature"],
        image: {
          src: cheetahChaseImage,
          caption: "A cheetah chasing a gazelle: it closes a 50 m gap at the difference of their speeds, 5 m/s, so it catches up in 10 seconds.",
          alt: "A spotted cheetah stretched out at full sprint behind a running gazelle, with their speeds 25 m/s and 20 m/s above them and a dashed gold bracket on the ground between them marked 50 m.",
        },
      },
    ],
  };
});
