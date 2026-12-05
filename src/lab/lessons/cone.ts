// A right circular cone beside its own lateral surface, cut along one slant
// line and laid flat. The finished figure shows the right triangle that gives
// the slant height l, and the flat sector of radius l whose arc is the rim,
// inside the dashed circle it is a fraction of: its area is πrl.

import { C, tint } from "../draw.ts";
import { fmt, polar, TAU } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import { label3, lerp3, Orbit, p3, path3, point3, polygon3, ringY, segment3 } from "../solid.ts";
import { cone3, rightAngle3 } from "../kit/solids.ts";
import funnelSheetSectorImage from "../../images/funnel-sheet-sector.svg";

const RIM = C.gold;
const SLANT = C.pink;
const ALTITUDE = C.blue;
const RADIUS = C.green;

const RULINGS = 12; // slant lines drawn on the cone and on its flat copy
const SECTOR_CENTRE = { x: 4.2, y: 0.2 };

export default lesson((s) => {
  const cam = s.orbit(new Orbit(0.4, 0.3, { x: -4, y: 0.5 }));
  const radius = s.slider({ label: "r =", at: { x: -7.6, y: -4.3 }, width: 3.4, min: 0.8, max: 1.6, value: 1.4, step: 0.1 });
  const height = s.slider({ label: "h =", at: { x: -3.2, y: -4.3 }, width: 3.4, min: 1.5, max: 3, value: 2.6, step: 0.1 });

  return {
    idea: {
      title: "Unrolling a cone",
      text: "Cut along one slant line and laid flat, a cone's curved surface becomes a sector. Every point of the rim is the slant height $l$ from the apex, with $l^2 = r^2 + h^2$ from the right triangle inside, so the rim becomes an arc of a circle of radius $l$, still $2\\pi r$ long. The arc is the fraction $\\tfrac{2\\pi r}{2\\pi l} = \\tfrac{r}{l}$ of the dashed circle, so the sector is that fraction of its disc: the cone's curved surface has area $\\tfrac{r}{l} \\cdot \\pi l^2 = \\pi r l$.",
    },
    likes: [
      {
        title: "Rolling a party hat",
        text: "Cut a wedge out of a paper circle and roll the rest into a party hat. The paper circle's radius becomes the slant height $l$ of the hat, and the curved edge of the paper becomes the rim. Cut a bigger wedge away and the rim gets shorter, so the hat comes out narrower: that is why the sector's share of the full circle is $\\tfrac{r}{l}$.",
      },
    ],
    uses: [
      {
        title: "Cutting a funnel from sheet metal",
        text: "To make a funnel with a rim of radius $10$ cm and sides $15$ cm long, a metalworker cuts a sector of a circle of radius $15$ cm. Its arc must be as long as the rim, so it is $\\tfrac{10}{15}$ of the full circle: an angle of $\\tfrac23 \\cdot 360^\\circ = 240^\\circ$. Rolled up and seamed, it is the cone.",
        tags: ["machines"],
        image: {
          src: funnelSheetSectorImage,
          caption: "Cutting a funnel: a 240° sector of sheet metal rolls up into a cone whose rim is exactly as long as the sector's arc.",
          alt: "A steel sector of a circle with a wedge missing, its angle marked 240°, an arrow, and the funnel it rolls into; the sector's arc and the funnel's rim are both dashed gold.",
        },
      },
    ],

    draw(g) {
      const r = radius.value;
      const h = height.value;
      const l = Math.hypot(r, h);
      const apex = p3(0, h / 2, 0);
      const O = p3(0, -h / 2, 0);
      // Parametrised from the cut, which faces the viewer at the start.
      const rim = ringY(O, r, Math.PI / 2, Math.PI / 2 + TAU, 72).slice(0, 72);
      const cutFoot = rim[0];

      cone3(g, cam, apex, rim, g.accent);
      for (let i = 1; i < RULINGS; i++) {
        segment3(g, cam, apex, rim[(i * rim.length) / RULINGS], { color: C.faint, width: 1.5 });
      }
      path3(g, cam, [...rim, rim[0]], { color: RIM, width: 4 });
      segment3(g, cam, apex, cutFoot, { color: SLANT, width: 4 });

      const Q = p3(r, -h / 2, 0);
      polygon3(g, cam, [apex, O, Q], { fill: tint(ALTITUDE, 0.18), stroke: null });
      segment3(g, cam, apex, O, { color: ALTITUDE, width: 4 });
      segment3(g, cam, O, Q, { color: RADIUS, width: 4 });
      segment3(g, cam, apex, Q, { color: SLANT, width: 4, term: "slant" });
      rightAngle3(g, cam, O, apex, Q, { color: ALTITUDE }, 0.22);
      label3(g, cam, lerp3(apex, O, 0.5), "h", { color: ALTITUDE, dx: -12 });
      label3(g, cam, lerp3(O, Q, 0.5), "r", { color: RADIUS, dy: -13 });
      label3(g, cam, lerp3(apex, Q, 0.5), "l", { color: SLANT, dx: 13, dy: 4 });
      point3(g, cam, apex, { r: 3.5 });

      // The sector opens upward, symmetric about the vertical through its centre.
      const sweep = (TAU * r) / l;
      const from = Math.PI / 2 - sweep / 2;
      const to = Math.PI / 2 + sweep / 2;
      const c = SECTOR_CENTRE;
      g.circle(c, l, { stroke: C.dim, width: 1.5, dash: [5, 6] });
      g.sector(c, l, from, to, { fill: tint(g.accent, 0.22), stroke: null, term: "sector", feature: "area" });
      for (let i = 1; i < RULINGS; i++) {
        g.segment(c, polar(c, l, from + (sweep * i) / RULINGS), { color: C.faint, width: 1.5 });
      }
      g.arc(c, l, from, to, { color: RIM, width: 4 });
      g.segment(c, polar(c, l, from), { color: SLANT, width: 4, term: "slant" });
      g.segment(c, polar(c, l, to), { color: SLANT, width: 4 });
      g.angleMark(c, from, to, { color: RIM, r: 26, square: false });
      g.point(c, { r: 3.5 });
      g.along(c, polar(c, l, from), "l", { color: SLANT, offset: -14 });
      g.label(polar(c, l, Math.PI / 2), "arc = 2πr", { color: RIM, dy: 15, size: 14 });
    },

    readout() {
      const r = radius.value;
      const h = height.value;
      const l = Math.hypot(r, h);
      return [
        {
          label: "Slant height",
          tex: `l = \\sqrt{r^2 + h^2} = \\sqrt{${fmt(r * r, 2)} + ${fmt(h * h, 2)}} = ${term("slant", fmt(l, 2))}`,
        },
        { label: "Angle of the sector", tex: `\\tfrac{r}{l} \\cdot 360^\\circ = ${fmt((360 * r) / l, 0)}^\\circ` },
      ];
    },

    key() {
      const r = radius.value;
      const l = Math.hypot(r, height.value);
      return { label: "Curved surface", tex: `\\pi r l = ${term("sector", fmt(Math.PI * r * l, 2))}`, tone: "good" };
    },
  };
});
