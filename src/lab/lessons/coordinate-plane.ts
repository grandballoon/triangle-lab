// One point, two addresses. Cartesian coordinates say how far across and how
// far up; polar coordinates say how far from the origin and in which
// direction. The finished figure shows both at once in the right triangle that
// translates between them, the quadrant the point is in, and the dashed guides
// through it along which one coordinate stays fixed.

import { C, tint, type Draw } from "../draw.ts";
import { angleOf, fmt, len, polar, toDeg, wrapAngle, type Vec } from "../geo.ts";
import { num, pair, par, settle, snapping, X_COLOR, Y_COLOR } from "../kit/coordinates.ts";
import { lesson } from "../scene.ts";
import osMapGridReferenceImage from "../../images/os-map-grid-reference.svg";
import radarScreenBlipImage from "../../images/radar-screen-blip.svg";

const R_COLOR = C.gold;
const THETA_COLOR = C.green;
const O: Vec = { x: 0, y: 0 };

// Quadrants run counter-clockwise from the upper right.
const QUADRANTS = [
  { name: "I", sx: 1, sy: 1 },
  { name: "II", sx: -1, sy: 1 },
  { name: "III", sx: -1, sy: -1 },
  { name: "IV", sx: 1, sy: -1 },
];

function quadrantOf(p: Vec): string | null {
  const q = QUADRANTS.find((k) => p.x * k.sx > 0 && p.y * k.sy > 0);
  return q ? q.name : null;
}

/** Circles of whole-number r and rays every 30°: the polar "graph paper". */
function polarGrid(g: Draw): void {
  for (let r = 1; r <= 9; r++) g.circle(O, r, { color: C.faint, width: 1 });
  for (let k = 0; k < 12; k++) g.ray(O, polar(O, 1, (k * Math.PI) / 6), { color: C.faint, width: 1 });
}

export default lesson((s) => {
  const snap = s.toggle("Snap to grid", true);
  const guides = s.choice("Guides", ["Cartesian", "Polar"]);
  const P = s.point(4, 3, { label: "P", constrain: snapping(snap) });

  const theta = (): number => wrapAngle(angleOf(P));

  return {
    idea: {
      title: "Two addresses for one point",
      text: "Point $P$ has two addresses: Cartesian $(x, y)$, how far across and how far up along the blue and pink legs, and polar $(r, \\theta)$, the length of the gold spoke and its green angle from the positive $x$-axis. Both live in one right triangle, so $x = r\\cos\\theta$, $y = r\\sin\\theta$ and $r = \\sqrt{x^2 + y^2}$. Holding one coordinate fixed traces the dashed guides through $P$: a line for fixed $x$ or $y$, a circle for fixed $r$, a ray for fixed $\\theta$. The signs of $x$ and $y$ name the quadrant, numbered counter-clockwise from the upper right.",
    },

    likes: [
      {
        title: "Finding your seat in a cinema",
        text: "A cinema ticket says row F, seat 12: one number for how far back, one for how far across, just like $(x, y)$. Everyone in row F sits on one straight line, which is what freezing one coordinate gives you.",
      },
      {
        title: "Pointing and pacing",
        text: "In an open field you might say “twenty steps that way” and point. That is a polar address: a distance $r$ and a direction $\\theta$. Everyone twenty steps from you stands on a circle, and everyone in the direction you point stands on a ray.",
      },
    ],
    uses: [
      {
        title: "Grid references on a map",
        text: "Ordnance Survey maps name a spot by eastings then northings: how far across, then how far up, just like $(x, y)$. A six-figure reference such as 123 456 means 12.3 km east and 45.6 km north of the south-west corner of its 100 km square. Walkers learn it as “along the corridor, then up the stairs”.",
        tags: ["navigation"],
        image: {
          src: osMapGridReferenceImage,
          caption: "A map grid reference: go along the eastings first, then up the northings, just like finding the point (x, y).",
          alt: "A cream map with a blue grid, a river and woods; a dashed gold path runs along the bottom edge then up a grid line to a red pin.",
        },
      },
      {
        title: "Radar screens",
        text: "Radar finds a ship or aircraft by how far away it is and in which direction, a polar address. To plot it on a map, the computer converts with $x = r\\cos\\theta$ and $y = r\\sin\\theta$. One catch: navigators measure bearings clockwise from north, so a bearing of $90^\\circ$ means due east, $\\theta = 0^\\circ$.",
        tags: ["navigation", "travel"],
        image: {
          src: radarScreenBlipImage,
          caption: "A radar screen: a blip found by its distance and direction is turned into x and y with r cos θ and r sin θ.",
          alt: "A round green radar screen with a sweep; a dashed gold right triangle runs from the centre across and up to a blip, its long side marked r.",
        },
      },
    ],

    draw(g) {
      settle(P);
      const cartesian = guides.value === "Cartesian";
      const foot = { x: P.x, y: 0 };
      const r = len(P);

      if (cartesian) g.grid(1);
      else polarGrid(g);
      g.axes();

      for (const q of QUADRANTS) {
        const here = q.name === quadrantOf(P);
        if (here) {
          const corner = { x: q.sx * 8, y: q.sy * 5 };
          g.polygon([O, { x: corner.x, y: 0 }, corner, { x: 0, y: corner.y }], {
            fill: tint(g.accent, 0.1),
            stroke: null,
          });
        }
        g.label({ x: q.sx * 7.3, y: q.sy * 4.5 }, q.name, {
          color: here ? g.accent : C.dim,
          size: 20,
          bold: true,
        });
      }

      // The guides through P along which one coordinate stays fixed.
      if (cartesian) {
        g.line(P, { x: P.x, y: P.y + 1 }, { color: X_COLOR, width: 2, dash: [8, 6] });
        g.line(P, { x: P.x + 1, y: P.y }, { color: Y_COLOR, width: 2, dash: [8, 6] });
        g.label({ x: P.x, y: P.y < 0 ? 4.5 : -4.5 }, `x = ${num(P.x)}`, { color: X_COLOR, dx: 30 });
        g.label({ x: P.x < 0 ? 7 : -7, y: P.y }, `y = ${num(P.y)}`, { color: Y_COLOR, dy: 14 });
      } else {
        g.circle(O, r, { color: R_COLOR, width: 2, dash: [8, 6] });
        if (r > 0) g.ray(O, P, { color: THETA_COLOR, width: 2, dash: [8, 6] });
      }

      // The right triangle that carries one address to the other.
      g.segment(O, foot, { color: X_COLOR, width: 4 });
      g.segment(foot, P, { color: Y_COLOR, width: 4 });
      // Captions go on the far side of each leg from the triangle.
      g.label({ x: P.x / 2, y: 0 }, `r·cos θ = ${num(P.x)}`, {
        color: X_COLOR,
        size: 14,
        dy: P.y >= 0 ? -30 : 30,
      });
      g.label({ x: P.x, y: P.y / 2 }, `r·sin θ = ${num(P.y)}`, {
        color: Y_COLOR,
        size: 14,
        dx: P.x >= 0 ? 12 : -12,
        align: P.x >= 0 ? "left" : "right",
      });

      g.segment(O, P, { color: R_COLOR, width: 4 });
      if (r > 0.5) {
        g.along(O, P, `r = ${num(r, 2)}`, { color: R_COLOR, offset: P.x >= 0 ? 16 : -16 });
        g.angleMark(O, 0, theta(), {
          color: THETA_COLOR,
          r: 30,
          fill: true,
          square: false,
          label: `θ = ${num(toDeg(theta()))}°`,
        });
      }

      const address = cartesian ? pair(P) : `(${num(r, 2)}, ${num(toDeg(theta()))}°)`;
      g.label(P, address, {
        dx: P.x > 4 ? -20 : 20,
        dy: -20,
        align: P.x > 4 ? "right" : "left",
        color: g.accent,
      });
    },

    readout() {
      const r = len(P);
      const angle = theta();
      const degrees = `${fmt(toDeg(angle))}^\\circ`;
      const quadrant = quadrantOf(P);
      return [
        { label: "Cartesian", tex: `(x,\\,y) = (${fmt(P.x)},\\,${fmt(P.y)})` },
        { label: "Polar", tex: `(r,\\,\\theta) = (${fmt(r, 2)},\\,${degrees})` },
        {
          label: "Distance from the origin",
          tex: `r = \\sqrt{${par(P.x)}^2 + ${par(P.y)}^2} = ${fmt(r, 2)}`,
        },
        {
          label: "Back to x",
          tex: `r\\cos\\theta = ${fmt(r, 2)}\\cos ${degrees} = ${fmt(r * Math.cos(angle))}`,
          tone: "good",
        },
        {
          label: "Back to y",
          tex: `r\\sin\\theta = ${fmt(r, 2)}\\sin ${degrees} = ${fmt(r * Math.sin(angle))}`,
          tone: "good",
        },
        {
          label: "Quadrant",
          tex: quadrant ? `\\text{${quadrant}}` : "\\text{none — on an axis}",
          tone: quadrant ? "plain" : "dim",
        },
      ];
    },
  };
});
