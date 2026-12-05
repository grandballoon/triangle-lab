// The distance from a point to a plane. From P, the perpendicular PH drops
// straight to the plane, and a slanted route PF reaches it elsewhere. The two
// make a right triangle PHF with the slanted route as its hypotenuse, so the
// perpendicular is the shortest way down.

import { C, tint } from "../draw.ts";
import { fmt, toRad } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import { dist3, label3, Orbit, p3, point3, polygon3, segment3 } from "../solid.ts";
import { rightAngle3 } from "../kit/solids.ts";
import laserCeilingHeightImage from "../../images/laser-ceiling-height.svg";

const PLANE_HALF = 4.6;
const EPS = 1e-6;

const PLANE = C.blue;
const DROP = C.gold;
const SLANT = C.pink;

export default lesson((s) => {
  const cam = s.orbit(new Orbit(0.5, 0.42, { x: 0, y: -0.8 }));
  const lift = s.slider({ label: "PH =", at: { x: -7.6, y: -4.3 }, width: 3.4, min: 0.4, max: 2.4, value: 1.6, step: 0.2 });
  const slope = s.slider({
    label: "slant",
    at: { x: -3.2, y: -4.3 },
    width: 3.4,
    min: 30,
    max: 90,
    value: 45,
    step: 5,
    format: (v) => `${v}°`,
  });
  const turn = s.slider({
    label: "turn",
    at: { x: 1.2, y: -4.3 },
    width: 3.4,
    min: 0,
    max: 180,
    value: 30,
    step: 15,
    format: (v) => `${v}°`,
  });

  // P sits `lift` above H, the plane's centre; the slanted route meets the
  // plane at F, making the angle `slope` with it.
  const model = () => {
    const h = lift.value;
    const theta = toRad(slope.value);
    const phi = toRad(turn.value);
    const run = h / Math.tan(theta);
    const H = p3(0, 0, 0);
    return { h, theta, H, P: p3(0, h, 0), F: p3(run * Math.cos(phi), 0, run * Math.sin(phi)) };
  };

  return {
    idea: {
      title: "The distance to a plane",
      text: "The distance from a point $P$ to a plane is the length of the perpendicular $PH$, dropped straight down to meet the plane at $H$. Any other route $PF$ reaches the plane at a slant. Together they make the right triangle $PHF$ with the right angle at $H$, so the slanted route is its hypotenuse and always longer than $PH$.",
    },
    likes: [
      {
        title: "Lowering a bucket from a window",
        text: "Lower a bucket on a rope from a window at $P$ and it hangs straight down, landing at the spot $H$ right below you. That is the shortest rope that reaches the ground. To land the bucket anywhere else, at $F$, the rope runs at a slant and becomes the hypotenuse of the right triangle $PHF$, so it must be longer.",
      },
    ],
    uses: [
      {
        title: "Measuring a ceiling with a laser",
        text: "A laser measure held on the floor and pointed straight up gives the true ceiling height, the perpendicular distance. Tilt it by $10^\\circ$ under a $2.4$ m ceiling and the beam travels along a hypotenuse instead, reading about $2.44$ m. That is why such tools are held against a flat surface, or take the smallest of several readings.",
        tags: ["building", "home"],
        image: {
          src: laserCeilingHeightImage,
          caption: "A laser measure on the floor: straight up it reads the true 2.4 m ceiling height, but tilted by 10° the beam runs along a longer hypotenuse.",
          alt: "A red laser measure on the floor sending one beam straight up to the ceiling and another tilted 10°, forming a thin gold right triangle.",
        },
      },
    ],

    draw(g) {
      const { H, P, F } = model();
      const corners = [
        p3(-PLANE_HALF, 0, PLANE_HALF),
        p3(PLANE_HALF, 0, PLANE_HALF),
        p3(PLANE_HALF, 0, -PLANE_HALF),
        p3(-PLANE_HALF, 0, -PLANE_HALF),
      ];
      polygon3(g, cam, corners, { fill: tint(PLANE, 0.13), stroke: tint(PLANE, 0.8), width: 2 });

      const apart = dist3(F, H) > EPS;
      if (apart) {
        polygon3(g, cam, [P, H, F], { fill: tint(SLANT, 0.12), stroke: null });
        segment3(g, cam, H, F, { color: C.dim, width: 2, dash: [6, 5] });
        segment3(g, cam, P, F, { color: SLANT, width: 5, term: "slant" });
        rightAngle3(g, cam, H, P, F, { color: DROP }, 0.24);
        point3(g, cam, F, { color: SLANT, label: "F" });
      } else {
        rightAngle3(g, cam, H, P, p3(1, 0, 0), { color: DROP }, 0.24);
      }
      segment3(g, cam, P, H, { color: DROP, width: 4, term: "drop" });
      label3(g, cam, H, "H", { color: DROP, dx: -13, dy: -11 });
      point3(g, cam, P, { color: g.accent, label: "P" });
      label3(g, cam, corners[2], "plane", { color: PLANE, size: 13, dx: -30, dy: -12 });
    },

    readout() {
      const { h, theta } = model();
      return [
        {
          label: "Slanted route",
          tex: `PF = \\frac{PH}{\\sin ${slope.value}^\\circ} = ${term("slant", fmt(h / Math.sin(theta), 2))} \\ge PH`,
        },
      ];
    },

    key() {
      return { label: "Distance from P to the plane", tex: `PH = ${term("drop", fmt(lift.value))}` };
    },
  };
});
