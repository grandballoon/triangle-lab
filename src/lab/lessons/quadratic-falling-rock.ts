// Why quadratic equations come up. A rock thrown down from a tower would, at
// a steady speed, lose height along a straight line, and the moment it lands
// would solve a linear equation. Gravity adds a term in t², which bends the
// line into a curve, and the landing time then solves an equation of degree
// two — one that the moves of the linear chapter cannot untangle. The
// finished figure draws the steady line and the real curve together, with
// the landing marked.

import { C } from "../draw.ts";
import { clamp, fmt } from "../geo.ts";
import { axes, onStage, plot, type Graph } from "../kit/algebra.ts";
import { lesson, term } from "../scene.ts";
import carBrakingDistanceImage from "../../images/car-braking-distance.svg";
import fountainJetArcImage from "../../images/fountain-jet-arc.svg";
import gannetDiveImage from "../../images/gannet-dive.svg";
import wellPebbleDropImage from "../../images/well-pebble-drop.svg";

const ROCK = C.orange;
const STEADY = C.cyan;
/** Half-seconds across and 20 feet up per stage unit, from the tower's foot. */
const GRAPH: Graph = { origin: { x: -4, y: -3.5 }, unit: { x: 0.5, y: 20 } };
const LAST_SECOND = 5.6;
const TOWER_X = -6;
/** Gravity's pull, in feet per second squared, halved: h loses 16t² feet. */
const G_HALF = 16;

export default lesson((s) => {
  const tower = s.slider({ label: "H =", format: (v) => `${v} ft`, at: { x: -7.6, y: -4.3 }, width: 3.4, min: 40, max: 150, value: 100, step: 10 });
  const speed = s.slider({ label: "v =", format: (v) => `${v} ft/s`, at: { x: -2.4, y: -4.3 }, width: 3.4, min: 0, max: 30, value: 5, step: 5 });
  const clock = s.point(GRAPH.origin.x + 2, GRAPH.origin.y, {
    label: "t",
    color: C.ink,
    constrain: (p) => ({ x: clamp(p.x, GRAPH.origin.x, GRAPH.origin.x + LAST_SECOND / GRAPH.unit.x), y: GRAPH.origin.y }),
  });

  const steady = (t: number): number => tower.value - speed.value * t;
  const real = (t: number): number => tower.value - speed.value * t - G_HALF * t * t;
  /** The positive root of 16t² + vt − H = 0. */
  const landing = (): number => {
    const [v, H] = [speed.value, tower.value];
    return (-v + Math.sqrt(v * v + 4 * G_HALF * H)) / (2 * G_HALF);
  };

  return {
    idea: {
      title: "Gravity makes a quadratic",
      text: "A rock thrown down from a tower $H$ feet high at $v$ feet a second would, at a steady speed, lose height along the dashed line $h = H - vt$ and land at $t = \\frac{H}{v}$. Gravity speeds it up, so its real height is $h = H - vt - 16t^2$, and the orange curve bends down ever more steeply. It lands, at the gold point, when $16t^2 + vt - H = 0$: an equation of degree two, which the moves for linear equations cannot solve, since solving for $t$ leaves $t = \\frac{H - 16t^2}{v}$ with $t$ still on the right.",
    },

    draw(g) {
      const now = (clock.x - GRAPH.origin.x) * GRAPH.unit.x;
      const ground = onStage(GRAPH, { x: 0, y: 0 });
      const top = onStage(GRAPH, { x: 0, y: tower.value });

      axes(g, GRAPH, { positive: true, xName: "seconds", yName: "height, ft" });
      // The tower, to the graph's height scale, with the rock beside it.
      g.polygon(
        [
          { x: TOWER_X - 0.6, y: ground.y },
          { x: TOWER_X + 0.6, y: ground.y },
          { x: TOWER_X + 0.6, y: top.y },
          { x: TOWER_X - 0.6, y: top.y },
        ],
        { color: C.dim, fill: "rgba(255, 255, 255, 0.08)", width: 2 },
      );
      g.segment({ x: TOWER_X - 1.6, y: ground.y }, { x: GRAPH.origin.x, y: ground.y }, { color: C.dim, width: 2 });

      const height = real(now);
      const rockY = onStage(GRAPH, { x: 0, y: Math.max(0, height) }).y;
      g.point({ x: TOWER_X + 1.1, y: rockY }, { color: ROCK, r: 9 });
      g.segment({ x: TOWER_X + 1.1, y: rockY }, onStage(GRAPH, { x: now, y: Math.max(0, height) }), {
        color: C.faint,
        width: 1.5,
        dash: [3, 5],
      });

      plot(g, GRAPH, steady, { color: STEADY, dash: [8, 6], alpha: 0.6, from: 0, to: tower.value / Math.max(speed.value, 1e-9) });
      plot(g, GRAPH, real, { color: ROCK, from: 0, to: landing() });
      g.point(onStage(GRAPH, { x: now, y: Math.max(0, height) }), { color: ROCK, r: 6 });

      const t = landing();
      const at = onStage(GRAPH, { x: t, y: 0 });
      g.point(at, { color: C.gold, r: 8, term: "landing" });
      g.label(at, `lands at ${fmt(t, 2)} s`, { color: C.gold, size: 15, bold: true, dy: 22 });
    },

    readout() {
      const [H, v] = [tower.value, speed.value];
      const now = (clock.x - GRAPH.origin.x) * GRAPH.unit.x;
      return [
        {
          label: "Steady speed",
          tex: v === 0 ? `h = ${H}:\\ \\text{never lands}` : `h = ${H} - ${v}t,\\quad \\text{lands at } t = \\frac{${H}}{${v}} = ${fmt(H / v, 2)}`,
          tone: "dim",
        },
        {
          label: `At t = ${fmt(now, 2)} s`,
          tex: `h = ${H} - ${v}(${fmt(now, 2)}) - 16(${fmt(now, 2)})^2 = ${fmt(real(now), 1)}`,
          tone: real(now) < 0 ? "dim" : "plain",
        },
        { label: "Lands when", tex: `16t^2 + ${v}t - ${H} = 0` },
      ];
    },

    key() {
      return { label: "Landing time", tex: `t = ${term("landing", fmt(landing(), 2))}\\ \\text{s}` };
    },

    likes: [
      {
        title: "Freewheeling down a hill",
        text: "Roll down a hill on a bike without pedalling and each second carries you further than the second before. Distance is no longer speed times time, because the speed itself keeps growing, and the extra distance builds up like the $t^2$ in the rock's height. A steady ride would draw a straight line on the graph; this one draws a curve.",
      },
      {
        title: "Pocket money that rises each week",
        text: "Suppose you are given 1 coin the first week, 2 the second, 3 the third, and so on. Your savings no longer grow by the same amount each week: after $t$ weeks you have $\\tfrac12 t(t + 1)$ coins. Asking when you will have 55 means solving $t^2 + t = 110$, and, just as with the rock, dividing alone cannot get $t$ out. (It is week 10.)",
      },
    ],

    uses: [
      {
        title: "How deep is the well?",
        text: "Drop a pebble down a well and count 2 seconds to the splash. Ignoring the moment the sound takes to come back up, it fell $16t^2 = 16 \\cdot 2^2 = 64$ feet. For a well you know is 100 feet deep, you solve $16t^2 = 100$ instead: the splash comes after 2.5 seconds.",
        tags: ["trade-tricks"],
        image: {
          src: wellPebbleDropImage,
          caption: "A pebble dropped down a well: it falls 16t² feet in t seconds, so a splash after 2 seconds means the water is 64 feet down.",
          alt: "A person dropping a pebble into a well shown in cross-section, the pebble drawn at equal moments with ever wider gaps, and a gold dashed line from the rim to the water marked 64.",
        },
      },
      {
        title: "Anything thrown or dropped",
        text: "A ball's height, a fountain's jet and a diver's path all carry the same $-16t^2$ (in feet) or $-4.9t^2$ (in metres). Asking when they reach a given height is always a quadratic equation.",
        tags: ["sport"],
        image: {
          src: fountainJetArcImage,
          caption: "A fountain's jet follows a parabola, so asking when the water is at a given height is a quadratic equation with two answers, on the way up and on the way down.",
          alt: "Two arcs of water from a fountain nozzle into a basin; one arc traced as a gold dashed parabola, crossed by a gold dashed height line at two gold dots.",
        },
      },
      {
        title: "Stopping distance",
        text: "A car braking from speed $v$ travels $vt - \\tfrac12 a t^2$ in $t$ seconds, so the time to cover a given distance, or to stop short of something, comes from a quadratic.",
        tags: ["travel"],
        image: {
          src: carBrakingDistanceImage,
          caption: "A car braking before a zebra crossing: it covers less ground each second as it slows, so the time to stop comes from a quadratic.",
          alt: "A purple car on a road heading towards a zebra crossing, with a gold dashed distance line whose ticks, one per second, get closer together until it stops.",
        },
      },
      {
        title: "A gannet's dive",
        text: "A northern gannet hunts by plunging on fish from as high as 30 metres, wings swept back. If it simply fell, its height above the sea would be $30 - 4.9t^2$ metres, which reaches 0 when $t^2 = \\frac{30}{4.9}$: after about 2.5 seconds. By then it would be falling at $9.8 \\times 2.5 \\approx 24$ metres a second, close to 90 km/h. Filmed dives suggest the bird times the final folding of its wings not by its height but by how fast the image of the water grows in its eyes.",
        tags: ["nature"],
        image: {
          src: gannetDiveImage,
          caption: "A diving gannet: dropping from 30 metres, it falls 4.9t² metres in t seconds and reaches the sea after about 2.5 seconds.",
          alt: "A white gannet with black wingtips plunging beak first toward blue waves, beside a dashed gold line from the top of the picture to the sea marked 30 m, with ticks at equal moments spaced ever wider apart.",
        },
      },
    ],
  };
});
