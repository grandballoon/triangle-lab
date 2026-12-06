// A sphere and a plane that slices it, in a circle. The finished figure joins
// the sphere's centre O to the cut's centre B and to both ends of a diameter
// AC of the cut: the two triangles are congruent (ticks), so OB meets the cut
// at right angles, and Pythagoras in the shaded triangle OBA gives the cut's
// radius.

import { C, tint } from "../draw.ts";
import { fmt } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import { label3, Orbit, p3, point3, polygon3, ringY, segment3, sphere3 } from "../solid.ts";
import { rightAngle3 } from "../kit/solids.ts";
import globeLatitude60Image from "../../images/globe-latitude-60.svg";
import lensSpherometerImage from "../../images/lens-spherometer.svg";

const PLANE_HALF = 3.7;
const GREAT = 0.05; // below this distance the cut passes through the centre

const RADIUS = C.gold;
const CUT = C.pink;
const DISTANCE = C.blue;

export default lesson((s) => {
  const cam = s.orbit(new Orbit(0.5, 0.3, { x: 0, y: 0.5 }));
  const radius = s.slider({ label: "r =", at: { x: -7.6, y: -4.3 }, width: 3.4, min: 2, max: 3.2, value: 3, step: 0.1 });
  const offset = s.slider({ label: "d =", at: { x: -3.2, y: -4.3 }, width: 3.4, min: 0, max: 3.4, value: 1.8, step: 0.1 });

  /** Radius of the cut, or null when the plane misses (or only touches) the sphere. */
  const cutRadius = (): number | null => {
    const r = radius.value;
    const d = offset.value;
    return d < r - 1e-9 ? Math.sqrt(r * r - d * d) : null;
  };

  return {
    idea: {
      title: "Slicing a sphere",
      text: "A plane at distance $d$ from the centre $O$ of a sphere of radius $r$ cuts it in a circle with centre $B$. The triangles $OBA$ and $OBC$ have equal sides by SSS (two radii of the cut, two radii of the sphere, and $OB$ shared), so they are congruent and $OB$ meets the cut at right angles. Pythagoras in the shaded right triangle $OBA$ then gives the radius of the cut: $AB = \\sqrt{r^2 - d^2}$. At $d = 0$ the cut is a great circle, as wide as the sphere.",
    },
    likes: [
      {
        title: "Slicing an orange",
        text: "Cut an orange straight through and the slice through the middle is the biggest round; slices nearer the end are smaller. Your knife is the plane, and its distance from the centre is $d$. Every point of a slice's edge is still on the peel, so it is $r$ from the centre of the orange, and that is what forces the slice's radius to be $\\sqrt{r^2 - d^2}$: the slices shrink slowly near the middle and very fast near the end.",
      },
      {
        title: "Resting a ball on a cup",
        text: "Set a ball on top of a cup and the rim touches it all the way round, in a circle. The ball settles with its centre straight above the centre of the rim, just as $O$ sits above $B$. A wider cup lets the ball sink lower, so a larger cut circle goes with a smaller distance $d$.",
      },
    ],
    uses: [
      {
        title: "Lines of latitude",
        text: "Each line of latitude on a globe is the cut of a plane parallel to the equator. At $60^\\circ$ north the plane sits $d = R\\sin 60^\\circ$ above the centre, so the circle has radius $\\sqrt{R^2 - d^2} = R\\cos 60^\\circ = \\tfrac12 R$. That is why, near Oslo or Helsinki, one degree of longitude spans only about $56$ km, half the $111$ km it spans at the equator.",
        tags: ["navigation", "travel"],
        image: {
          src: globeLatitude60Image,
          caption: "A globe: the 60° north line of latitude is a plane's cut parallel to the equator, a circle with half the radius of the equator.",
          alt: "A globe on a stand with the equator drawn and a small gold dashed circle near the top, joined to the centre by a gold right triangle with a 60° angle.",
        },
      },
      {
        title: "Measuring a lens with a spherometer",
        text: "Opticians measure how curved a lens is with a spherometer: three legs stand on a circle of radius $a$ and a central screw measures how far the surface bulges, $h$. The legs' circle is a cut of the sphere at distance $d = R - h$ from its centre, so $a^2 = R^2 - (R - h)^2$, giving $R = \\frac{a^2 + h^2}{2h}$. With $a = 2$ cm and $h = 0.1$ cm, the lens surface is part of a sphere of radius about $20$ cm.",
        tags: ["light"],
        image: {
          src: lensSpherometerImage,
          caption: "A spherometer on a lens: its legs stand on a circle of radius a, its centre screw measures the bulge h, and the right triangle to the sphere's centre gives the radius R.",
          alt: "A blue domed lens on a bench with a three-legged spherometer on top; the lens's sphere continues as a gold dashed arc below, with a gold right triangle labelled a, h and R.",
        },
      },
    ],

    draw(g) {
      const r = radius.value;
      const d = offset.value;
      const rho = cutRadius();
      const O = p3(0, 0, 0);
      const B = p3(0, d, 0);

      sphere3(g, cam, O, r, { fill: tint(g.accent, 0.07), stroke: tint(g.accent, 0.9), color: tint(g.accent, 0.5) });
      polygon3(
        g,
        cam,
        [p3(-PLANE_HALF, d, PLANE_HALF), p3(PLANE_HALF, d, PLANE_HALF), p3(PLANE_HALF, d, -PLANE_HALF), p3(-PLANE_HALF, d, -PLANE_HALF)],
        { fill: tint(C.ink, 0.07), stroke: C.dim, width: 1.5 },
      );
      point3(g, cam, O, { label: "O" });

      if (rho === null) {
        if (d - r < 1e-9) point3(g, cam, B, { color: CUT, label: "tangent" });
        return;
      }
      const circle = ringY(B, rho);
      polygon3(g, cam, circle, { fill: tint(CUT, 0.16), stroke: CUT, width: 3 });
      if (d < GREAT) label3(g, cam, p3(0, 0, rho), "great circle", { color: CUT, dy: -16, size: 13 });

      // A diameter AC of the cut, and the two triangles OBA and OBC on it.
      const A = p3(-rho, d, 0);
      const Cc = p3(rho, d, 0);
      const through = d >= GREAT;
      if (through) polygon3(g, cam, [O, B, A], { fill: tint(RADIUS, 0.22), stroke: null });
      segment3(g, cam, B, Cc, { color: CUT });
      segment3(g, cam, O, A, { color: RADIUS, term: "radius" });
      segment3(g, cam, O, Cc, { color: RADIUS });
      g.ticks(cam.project(A), cam.project(B), 1, { color: CUT });
      g.ticks(cam.project(B), cam.project(Cc), 1, { color: CUT });
      g.ticks(cam.project(O), cam.project(A), 2, { color: RADIUS });
      g.ticks(cam.project(O), cam.project(Cc), 2, { color: RADIUS });
      g.along(cam.project(O), cam.project(A), "r", { color: RADIUS, offset: 14 });
      if (through) {
        segment3(g, cam, O, B, { color: DISTANCE, width: 4, term: "distance" });
        rightAngle3(g, cam, B, O, A, { color: DISTANCE }, 0.26);
        rightAngle3(g, cam, B, O, Cc, { color: DISTANCE }, 0.26);
        g.along(cam.project(B), cam.project(O), "d", { color: DISTANCE, offset: 12 });
      }
      segment3(g, cam, A, B, { color: CUT, width: 5, term: "cut" });
      label3(g, cam, A, "A", { dx: -14 });
      label3(g, cam, Cc, "C", { dx: 14 });
      label3(g, cam, B, "B", { dy: 14 });
    },

    readout() {
      const r = radius.value;
      const d = offset.value;
      const rho = cutRadius();
      if (rho === null || d < GREAT) return [];
      return [
        {
          label: "Right triangle OBA",
          tex: `OB^2 + AB^2 = ${term("distance", fmt(d))}^2 + ${term("cut", fmt(rho, 2))}^2 = ${term("radius", fmt(r))}^2`,
          tone: "good",
        },
      ];
    },

    key() {
      const r = radius.value;
      const d = offset.value;
      const rho = cutRadius();
      if (rho === null) {
        return {
          label: "The cut",
          tex: d - r < 1e-9 ? "d = r:\\ \\text{the plane is tangent}" : "d > r:\\ \\text{the plane misses}",
          tone: "warn",
        };
      }
      return {
        label: d < GREAT ? "Radius of the great circle" : "Radius of the cut",
        tex: `AB = \\sqrt{r^2 - d^2} = \\sqrt{${fmt(r * r, 2)} - ${fmt(d * d, 2)}} = ${term("cut", fmt(rho, 2))}`,
      };
    },
  };
});
