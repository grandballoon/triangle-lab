// Fewer crossings than the degree. Lifting a polynomial's curve, adding a
// constant, keeps its degree but can carry it clear of the axis; crossings
// vanish two at a time, and the roots that leave the axis are complex, in
// conjugate pairs. The finished figure draws the curve through its roots,
// dashed, and the same curve lifted, with the crossings it keeps.

import { C } from "../draw.ts";
import { clamp, fmt } from "../geo.ts";
import { axes, onStage, plot, type Graph } from "../kit/algebra.ts";
import { lesson, term, type Handle } from "../scene.ts";
import bridgeSwayRootsImage from "../../images/bridge-sway-roots.svg";

const ROOT = C.gold;
const DEGREES = ["3", "4"] as const;
/** The vertical axis is squeezed more for higher degrees, whose values grow faster. */
const SQUEEZE: Record<(typeof DEGREES)[number], number> = { "3": 8, "4": 30 };
const SPAN = 8;

/** Where `fn` changes sign between −SPAN and SPAN, each found by halving its bracket. */
export function crossings(fn: (x: number) => number, samples = 1600): number[] {
  const found: number[] = [];
  let [a, fa] = [-SPAN, fn(-SPAN)];
  for (let i = 1; i <= samples; i++) {
    const b = -SPAN + (2 * SPAN * i) / samples;
    const fb = fn(b);
    if (fa !== 0 && fb !== 0 && Math.sign(fa) !== Math.sign(fb)) {
      let [lo, hi, flo] = [a, b, fa];
      for (let k = 0; k < 40; k++) {
        const m = (lo + hi) / 2;
        const fm = fn(m);
        if (Math.sign(fm) === Math.sign(flo)) [lo, flo] = [m, fm];
        else hi = m;
      }
      found.push((lo + hi) / 2);
    }
    if (fb !== 0) [a, fa] = [b, fb];
  }
  return found;
}

export default lesson((s) => {
  const degree = s.choice("Degree", DEGREES, "4");
  const onAxis = (p: { x: number; y: number }) => ({ x: clamp(Math.round(p.x), -6, 6), y: 0 });
  const handles: Handle[] = [-4, -2, 1, 4].map((x, i) => s.point(x, 0, { label: `r${"₁₂₃₄"[i]}`, color: ROOT, constrain: onAxis }));
  const lift = s.slider({ label: "lift", at: { x: 2, y: -4.3 }, width: 4, min: 0, max: 3, value: 1.5, step: 0.25, format: (v) => fmt(v) });

  const n = (): number => Number(degree.value);
  const roots = (): number[] => handles.slice(0, n()).map((h) => h.x);
  const graph = (): Graph => ({ origin: { x: 0, y: 0 }, unit: { x: 1, y: SQUEEZE[degree.value] } });
  const shift = (): number => lift.value * graph().unit.y;
  const base = (x: number): number => roots().reduce((p, r) => p * (x - r), 1);
  const lifted = (x: number): number => base(x) + shift();

  return {
    idea: {
      title: "Fewer crossings than the degree",
      text: "Lifting a polynomial by a constant keeps its degree, but the lifted curve can rise clear of the axis, and its crossings vanish two at a time, never one alone. It still has as many roots as its degree; those that left the axis are complex, in conjugate pairs $a \\pm bi$. So a cubic, of odd degree, always keeps at least one real root.",
    },

    draw(g) {
      handles.forEach((h, i) => {
        h.hidden = i >= n();
        h.enabled = i < n();
      });
      const gr = graph();
      axes(g, gr, { xName: "x" });
      plot(g, gr, base, { color: C.dim, width: 2, dash: [8, 6] });
      plot(g, gr, lifted, { color: g.accent });
      for (const x of crossings(lifted)) g.point(onStage(gr, { x, y: 0 }), { color: ROOT, r: 7, term: "crossings" });
    },

    readout() {
      const real = crossings(lifted).length;
      return [
        { label: "Lifted by", tex: `${fmt(shift())}` },
        { label: "Complex roots", tex: `${n()} - ${real} = ${n() - real}` },
      ];
    },

    key() {
      const real = crossings(lifted).length;
      return { label: "Real roots left", tex: `${real ? term("crossings", String(real)) : "0"} \\text{ of } ${n()}` };
    },

    likes: [
      {
        title: "A road on an embankment",
        text: "Picture the curve as a winding road and the axis as a river it crosses. Raise the road on an embankment and the low crossings disappear two at a time: a dip that went under the water and came back up now stays dry on both sides.",
      },
      {
        title: "Putting socks away in pairs",
        text: "Socks go into the drawer in pairs, so if you started with an odd number, at least one is still out on the bed. Roots leave the axis in conjugate pairs in the same way, so a cubic, with three roots, always keeps at least one real root on the axis.",
      },
    ],

    uses: [
      {
        title: "Whether a bridge sways",
        text: "Engineers check a structure's vibrations by the roots of a polynomial built from its stiffness and mass. Real roots mean motions that die away or grow without swinging; complex pairs mean oscillation, a sway back and forth. Adding damping shifts the polynomial and turns swinging pairs back into real roots.",
        tags: ["building", "machines"],
        image: {
          src: bridgeSwayRootsImage,
          caption: "A bridge deck that swings up and down is the oscillation that complex root pairs describe.",
          alt: "A suspension bridge over water, with gold dashed curves above and below the deck and a gold double arrow showing it swaying up and down.",
        },
      },
    ],
  };
});
