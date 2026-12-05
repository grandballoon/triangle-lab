// The shortest way across a can. A is on the top rim and B on the bottom rim,
// half way round. Unrolled, the wall is a flat rectangle and the shortest
// route is a straight line: the hypotenuse of a right triangle with legs h
// and πr. The figure opens unrolled; rolling it up turns the line into the
// spiral the ant walks.

import { C, tint } from "../draw.ts";
import { fmt, TAU } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import { faces, label3, lerp3, Orbit, p3, path3, point3, segment3, type Face, type P3 } from "../solid.ts";
import { glass, outlineRulings } from "../kit/solids.ts";
import spiralHandrailUnrolledImage from "../../images/spiral-handrail-unrolled.svg";

const N = 72; // chords round the rim
const ROUTE = C.gold;
const LEG = C.green;

/**
 * The rim as a chain of N chords of length `step` in the xz-plane: curled
 * into a circle at `u = 0`, laid out straight at `u = 1`, every joint opened
 * by the same share in between. The middle of the chain stays at the back.
 */
function chain(step: number, u: number): { x: number; z: number }[] {
  const bend = ((1 - u) * TAU) / N;
  const pts = [{ x: 0, z: 0 }];
  for (let i = 0; i < N; i++) {
    const heading = (i - (N - 1) / 2) * bend;
    const last = pts[i];
    pts.push({ x: last.x + step * Math.cos(heading), z: last.z + step * Math.sin(heading) });
  }
  const back = step / (2 * Math.sin(Math.PI / N));
  const a = pts[N / 2];
  return pts.map((p) => ({ x: p.x - a.x, z: p.z - back - a.z }));
}

export default lesson((s) => {
  const cam = s.orbit(new Orbit(0.45, 0.36, { x: 0, y: 0.6 }));
  const radius = s.slider({ label: "r =", at: { x: -7.6, y: -4.3 }, width: 3.4, min: 0.8, max: 1.4, value: 1.2, step: 0.1 });
  // Tall enough that going round the wall always beats crossing a lid.
  const height = s.slider({ label: "h =", at: { x: -3.2, y: -4.3 }, width: 3.4, min: 2.2, max: 3.6, value: 3, step: 0.2 });
  const unroll = s.slider({
    label: "unroll",
    at: { x: 1.2, y: -4.3 },
    width: 3.4,
    min: 0,
    max: 1,
    value: 1,
    format: (v) => `${Math.round(v * 100)}%`,
  });

  const model = () => {
    const r = radius.value;
    const h = height.value;
    const wall = chain((TAU * r) / N, unroll.value);
    // The route from A (top rim) to B (bottom rim, half way round), one point per chord.
    const route: P3[] = Array.from({ length: N / 2 + 1 }, (_, k) => {
      const p = wall[N / 4 + k];
      return p3(p.x, h / 2 - (h * k) / (N / 2), p.z);
    });
    return { r, h, wall, route };
  };

  return {
    idea: {
      title: "The shortest way round a can",
      text: "An ant walks over the curved wall of a can from $A$ on the top rim to $B$ on the bottom rim, half way round. Unrolled, the wall is a flat rectangle, and on the flat the shortest route is a straight line: the hypotenuse of the right triangle whose legs are the height $h$ and half the rim, $\\pi r$. So the shortest route is $\\sqrt{h^2 + (\\pi r)^2}$, and rolled back up the straight line becomes a spiral.",
    },
    likes: [
      {
        title: "The seam on a kitchen roll tube",
        text: "Peel open the cardboard tube from a kitchen roll and its spiral seam turns out to be a straight line on the flat card. Rolled up, a straight line on the card becomes a spiral round the tube. That is why the ant's shortest route from $A$ to $B$ is easy to find unrolled: it is a straight line, the hypotenuse with legs $h$ and $\\pi r$.",
      },
    ],
    uses: [
      {
        title: "The handrail of a spiral staircase",
        text: "The handrail of a spiral staircase is a spiral on a cylinder. If the rail rises $3$ m in one full turn at a radius of $0.8$ m, unrolling the cylinder turns it into the hypotenuse of a right triangle with legs $3$ and $2\\pi \\cdot 0.8$. So the rail is about $\\sqrt{3^2 + 5.03^2} \\approx 5.85$ m long.",
        tags: ["building", "carpentry"],
        image: {
          src: spiralHandrailUnrolledImage,
          caption: "A spiral staircase handrail: unrolling the cylinder turns the spiral into the hypotenuse of a right triangle with legs 3 m and 5.03 m.",
          alt: "A wooden handrail spiralling once round a pale cylinder with a gold dashed seam, beside the unrolled rectangle where the rail becomes the hypotenuse of a gold right triangle marked 3 and 5.03.",
        },
      },
    ],

    draw(g) {
      const { h, wall, route } = model();
      const u = unroll.value;
      const bottom = wall.map((p) => p3(p.x, -h / 2, p.z));
      const top = wall.map((p) => p3(p.x, h / 2, p.z));

      const pane = glass(g.accent);
      const list: Face[] = bottom.slice(0, N).map((p, i) => ({ pts: [p, bottom[i + 1], top[i + 1], top[i]], ...pane, stroke: null }));
      if (u < 1) {
        // The lids fade as the wall opens.
        const closed = chain((TAU * radius.value) / N, 0).slice(0, N);
        for (const y of [-h / 2, h / 2]) list.push({ pts: closed.map((p) => p3(p.x, y, p.z)), ...pane, alpha: 1 - u });
      }
      faces(g, cam, list);

      const edge = { color: tint(g.accent, 0.9), width: 2 };
      path3(g, cam, bottom, edge);
      path3(g, cam, top, edge);
      for (const i of outlineRulings(cam, bottom, top)) segment3(g, cam, bottom[i], top[i], edge);

      // The legs: straight down from A, and half way round the bottom rim.
      const A = route[0];
      const B = route[route.length - 1];
      const K = p3(A.x, -h / 2, A.z);
      segment3(g, cam, A, K, { color: LEG, width: 3, dash: [6, 5], term: "rise" });
      path3(g, cam, bottom.slice(N / 4, (3 * N) / 4 + 1), { color: LEG, width: 4, term: "half-rim" });
      label3(g, cam, lerp3(A, K, 0.5), "h", { color: LEG, dx: -12 });
      label3(g, cam, bottom[N / 2], "πr", { color: LEG, dy: -14 });

      path3(g, cam, route, { color: ROUTE, width: 4, term: "route" });
      point3(g, cam, A, { color: ROUTE, label: "A" });
      point3(g, cam, B, { color: ROUTE, label: "B" });
    },

    readout() {
      const { r, h } = model();
      return [
        { label: "Legs", tex: `h = ${term("rise", fmt(h))},\\quad \\pi r = ${term("half-rim", fmt(Math.PI * r, 2))}` },
        { label: "Over a lid instead", tex: `2r + h = ${fmt(2 * r + h, 2)} \\ \\text{(longer)}`, tone: "dim" },
      ];
    },

    key() {
      const { r, h } = model();
      return {
        label: "Shortest route",
        tex: `AB = \\sqrt{h^2 + (\\pi r)^2} = ${term("route", fmt(Math.hypot(h, Math.PI * r), 2))}`,
        tone: "good",
      };
    },
  };
});
