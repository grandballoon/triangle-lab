// The volume of a cone: a third of the cylinder on the same base with the
// same height, as for every pyramid. The finished figure shows the cone
// standing inside the ghost of that cylinder.

import { C, tint } from "../draw.ts";
import { fmt, TAU } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import { faces, label3, lerp3, Orbit, p3, point3, polygon3, ringY, segment3 } from "../solid.ts";
import { cone3, outlineRulings, prismSides, rightAngle3 } from "../kit/solids.ts";
import gravelPileConeImage from "../../images/gravel-pile-cone.svg";

const BASE = C.gold;
const ALTITUDE = C.blue;
const RADIUS = C.green;

export default lesson((s) => {
  const cam = s.orbit(new Orbit(0.4, 0.3, { x: 0, y: 0.3 }));
  const radius = s.slider({ label: "r =", at: { x: -7.6, y: -4.3 }, width: 3.4, min: 0.8, max: 2.2, value: 1.8, step: 0.1 });
  const height = s.slider({ label: "h =", at: { x: -3.2, y: -4.3 }, width: 3.4, min: 1.5, max: 4, value: 3.2, step: 0.1 });

  return {
    idea: {
      title: "A third of the cylinder",
      text: "A cone is a pyramid with a round base, and like every pyramid it fills exactly one third of the solid standing on the same base with the same height, here the cylinder drawn around it. The base is a disc of area $\\pi r^2$, so the cylinder holds $\\pi r^2 h$ and the cone holds $V = \\tfrac13 \\pi r^2 h$.",
    },
    likes: [
      {
        title: "Pouring from a paper cone cup",
        text: "Fill a paper cone cup with water and pour it into a straight-sided cup with the same rim and the same height. It fills only a third of the cup: you would need three cone cups to fill it. The cone narrows to a point, so most of its layers are far smaller than the rim.",
      },
    ],
    uses: [
      {
        title: "How much gravel is in the pile?",
        text: "Sand and gravel poured from a chute settle into a cone. A pile $4$ m across and $1.5$ m tall holds about $\\tfrac13 \\pi \\cdot 2^2 \\cdot 1.5 = 2\\pi \\approx 6.3$ cubic metres. Builders' merchants and quarries estimate stockpiles this way from just the width and height.",
        tags: ["building", "trade-tricks"],
        image: {
          src: gravelPileConeImage,
          caption: "A gravel pile poured from a conveyor settles into a cone, so its volume follows from just its width and height.",
          alt: "A conveyor drops gravel onto a pile; a gold dashed cone outlines it with its height marked 1.5 and its base across marked 4.",
        },
      },
    ],

    draw(g) {
      const r = radius.value;
      const h = height.value;
      const apex = p3(0, h / 2, 0);
      const O = p3(0, -h / 2, 0);
      const bottom = ringY(O, r, 0, TAU, 72).slice(0, 72);
      const top = ringY(apex, r, 0, TAU, 72).slice(0, 72);

      // The cylinder on the same base, as a ghost.
      const ghost = { fill: tint(C.ink, 0.04), stroke: null, term: "cylinder", feature: "area" as const };
      faces(g, cam, [top, ...prismSides(bottom, top)].map((pts) => ({ pts, ...ghost })));
      polygon3(g, cam, top, { stroke: C.dim, width: 1.5 });
      for (const i of outlineRulings(cam, bottom, top)) segment3(g, cam, bottom[i], top[i], { color: C.dim, width: 1.5 });

      polygon3(g, cam, bottom, { fill: tint(BASE, 0.25), stroke: BASE, width: 2, term: "base", feature: "area" });
      cone3(g, cam, apex, bottom, g.accent, "solid");

      const Q = p3(r, -h / 2, 0);
      segment3(g, cam, apex, O, { color: ALTITUDE, width: 4 });
      segment3(g, cam, O, Q, { color: RADIUS, width: 4 });
      rightAngle3(g, cam, O, apex, Q, { color: ALTITUDE }, 0.22);
      label3(g, cam, lerp3(apex, O, 0.5), "h", { color: ALTITUDE, dx: -12 });
      label3(g, cam, lerp3(O, Q, 0.5), "r", { color: RADIUS, dy: -13 });
      point3(g, cam, apex, { r: 3.5 });
    },

    readout() {
      const r = radius.value;
      const h = height.value;
      return [
        { label: "Base", tex: `\\pi r^2 = ${term("base", fmt(Math.PI * r * r, 2))}` },
        { label: "Cylinder on the same base", tex: `\\pi r^2 h = ${term("cylinder", fmt(Math.PI * r * r * h, 2))} = 3V`, tone: "good" },
      ];
    },

    key() {
      const r = radius.value;
      const h = height.value;
      return { label: "Volume", tex: `V = \\tfrac13 \\pi r^2 h = ${term("solid", fmt((Math.PI * r * r * h) / 3, 2))}` };
    },
  };
});
