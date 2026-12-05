// The regular hexagon is six equilateral triangles around its centre. That
// one picture gives its circumradius, its long diagonal and its area, each
// triangle's altitude (the apothem) showing why an equilateral triangle has
// area (√3/4)s². The short diagonal has a lesson of its own
// (hexagon-short-diagonal).

import { C, tint } from "../draw.ts";
import { angleOf, dist, fmt, inRing, mid, polygonArea, regularPolygon, sub, vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import hexMoveRangeImage from "../../images/hex-move-range.svg";
import hexagonFloorTilesImage from "../../images/hexagon-floor-tiles.svg";
import offsetPlantingRowsImage from "../../images/offset-planting-rows.svg";

const O = vec(0, 0.3);
const SIDE = C.gold;
const SPOKE = C.blue;
const LONG = C.pink;
const ALTITUDE = C.green;
const SQRT3 = Math.sqrt(3);
const close = (a: number, b: number): boolean => Math.abs(a - b) < 1e-6;

export default lesson((s) => {
  // One vertex sets the size and the tilt of the whole hexagon.
  const A = s.point(O.x - 3.2, O.y, { label: "A", constrain: inRing(O, 1.8, 3.8) });
  const corners = () => regularPolygon(O, dist(O, A), 6, angleOf(sub(A, O)));

  return {
    idea: {
      title: "Six equilateral triangles",
      text: "A regular hexagon is six equilateral triangles round its centre $O$: triangle $OAB$ has two radii for sides and $\\angle AOB = \\tfrac{360^\\circ}{6} = 60^\\circ$, so its base angles are $60^\\circ$ as well, and the circumradius equals the side, $R = s$. The long diagonal $AD$ runs straight through $O$, two sides end to end, so $AD = 2s$. Each triangle's altitude, the green $OM$, splits it into two halves with hypotenuse $s$ and short leg $\\tfrac{s}{2}$, so $OM = \\tfrac{\\sqrt3}{2}s$ and each triangle has area $\\tfrac12 \\cdot s \\cdot \\tfrac{\\sqrt3}{2}s = \\tfrac{\\sqrt3}{4}s^2$, making the hexagon $6 \\cdot \\tfrac{\\sqrt3}{4}s^2 = \\tfrac{3\\sqrt3}{2}s^2$.",
    },

    likes: [
      {
        title: "Six coins round one",
        text: "Lay one coin on the table and push six identical coins round it: they fit exactly, each touching the middle one and its two neighbours. Their centres are the vertices of a regular hexagon, and the middle coin's centre is $O$. Every centre-to-centre distance is two radii, so the side $s$ equals the circumradius $R$, and the hexagon is six equilateral triangles.",
      },
    ],

    uses: [
      {
        title: "Ordering hexagonal floor tiles",
        text: "A hexagonal tile with $10$ cm sides covers $\\tfrac{3\\sqrt3}{2} \\cdot 10^2 \\approx 260$ square centimetres, so a square metre of floor takes about $\\tfrac{10000}{260} \\approx 38.5$ tiles. Tilers work from that figure and add a margin for the cut pieces at the edges.",
        tags: ["building", "home"],
        image: {
          src: hexagonFloorTilesImage,
          caption: "A floor of hexagonal tiles: each tile with 10 cm sides covers about 260 square centimetres, so a square metre takes about 38 and a half tiles.",
          alt: "A honeycomb of cream, teal and grey hexagonal tiles filling a floor, with one tile outlined in dashed gold and its side marked 10.",
        },
      },
      {
        title: "Planting in offset rows",
        text: "Gardeners often set plants in offset rows, each at a corner of equilateral triangles, rather than in a square grid. At spacing $d$ each plant then has a hexagon of ground $d$ across its flats, so its side is $\\frac{d}{\\sqrt3}$ and its area is $\\frac{3\\sqrt3}{2} \\cdot \\frac{d^2}{3} \\approx 0.866\\,d^2$, against $d^2$ in a square grid. At $30$ cm spacing a $3$ m by $3$ m bed holds $100$ plants in squares but about $115$ in offset rows, every one still $30$ cm from its neighbours.",
        tags: ["gardening", "trade-tricks"],
        image: {
          src: offsetPlantingRowsImage,
          caption: "A bed planted in offset rows: each plant has a hexagon of ground 30 cm across its flats, so the bed holds about 15% more than a square grid.",
          alt: "A brown soil bed with four rows of green plants, every other row shifted half a space along. One plant sits in a dashed gold hexagon touching its neighbours' halfway points, and a gold line to the next plant is marked 30.",
        },
      },
      {
        title: "How far a piece reaches on hexes",
        text: "In board and video games played on hexes, a piece that can move $n$ steps reaches a big hexagon of cells around it. Like the hexagon in this lesson it splits into six triangular wedges, and ring $k$ out holds $6k$ cells, so the count is $1 + 6(1 + 2 + \\dots + n) = 3n(n + 1) + 1$. A move of $3$ reaches $37$ hexes and a move of $6$ reaches $127$, more than three times as many.",
        tags: ["game-design"],
        image: {
          src: hexMoveRangeImage,
          caption: "A playing piece on a hex grid: the cells it can reach in 3 moves make a big hexagon of six wedges, 37 cells in all.",
          alt: "A grid of small hexagons with a red playing piece on a cream cell in the middle, surrounded by rings of blue, teal and green cells. A dashed gold hexagon joins the six corner cells of the outer ring, with dashed gold spokes from the piece to each corner.",
        },
      },
    ],

    draw(g) {
      const pts = corners();
      const [, B, , D] = pts;
      const M = mid(A, B);

      g.polygon(pts, { fill: "rgba(255, 255, 255, 0.05)", stroke: null, term: "area", feature: "area" });
      pts.forEach((p, i) => {
        const fill = tint(i % 2 ? SPOKE : SIDE, 0.2);
        g.polygon([O, p, pts[(i + 1) % 6]], { fill, stroke: null });
      });
      for (const p of pts) g.segment(O, p, { color: SPOKE, width: 2.5 });
      g.angle(A, O, B, { color: SPOKE, r: 26, label: "60°" });
      g.ticks(O, A, 1, { color: SIDE });
      g.ticks(O, B, 1, { color: SIDE });

      g.segment(A, D, { color: LONG, width: 4, term: "long" });
      g.along(O, D, "2s", { color: LONG });

      g.segment(O, M, { color: ALTITUDE, width: 3.5, term: "altitude" });
      g.angle(O, M, B, { color: ALTITUDE, r: 14, width: 2 });
      g.along(M, O, "√3/2 s", { color: ALTITUDE, offset: 16 });
      g.point(M, { label: "M", color: ALTITUDE });

      pts.forEach((p, i) => {
        g.ticks(p, pts[(i + 1) % 6], 1, { color: SIDE });
        if (i > 0) g.point(p, { label: "ABCDEF"[i] });
      });
      g.point(O, { label: "O" });
      g.along(A, B, "s", { color: SIDE, offset: -18 });
    },

    readout() {
      const pts = corners();
      const [, B, , D] = pts;
      const side = dist(A, B);
      const altitude = dist(O, mid(A, B));
      return [
        { label: "Side", tex: `s = AB = ${fmt(side, 2)}` },
        { label: "Circumradius", tex: `R = OA = ${fmt(dist(O, A), 2)} = s`, tone: close(dist(O, A), side) ? "good" : "warn" },
        { label: "Long diagonal", tex: `AD = ${term("long", fmt(dist(A, D), 2))} = 2s`, tone: close(dist(A, D), 2 * side) ? "good" : "warn" },
        {
          label: "Altitude of an equilateral triangle",
          tex: `OM = \\tfrac{\\sqrt3}{2}(${fmt(side, 2)}) = ${term("altitude", fmt(altitude, 2))}`,
          tone: close(altitude, (SQRT3 / 2) * side) ? "good" : "warn",
        },
        { label: "One equilateral triangle", tex: `\\tfrac12 s \\cdot \\tfrac{\\sqrt3}{2}s = \\tfrac{\\sqrt3}{4}(${fmt(side, 2)})^2 = ${fmt((SQRT3 / 4) * side * side, 2)}` },
      ];
    },

    key() {
      const pts = corners();
      const side = dist(pts[0], pts[1]);
      const area = ((3 * SQRT3) / 2) * side * side;
      return {
        label: "Area",
        tex: `\\tfrac{3\\sqrt3}{2}(${fmt(side, 2)})^2 = ${term("area", fmt(area, 2))}`,
        tone: close(polygonArea(pts), area) ? "good" : "warn",
      };
    },
  };
});
