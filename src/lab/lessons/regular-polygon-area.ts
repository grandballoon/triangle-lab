// The area of a regular polygon is half its perimeter times its apothem. Its
// n triangles from the centre each have a side l for a base and the apothem r
// for a height, so together they make ½ · nl · r.

import { C, tint } from "../draw.ts";
import { angleOf, dist, fmt, inRing, mid, polygonArea, regularPolygon, sub, vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import gazeboOctagonFloorImage from "../../images/gazebo-octagon-floor.svg";
import honeycombCellsImage from "../../images/honeycomb-cells.svg";

const O = vec(0, 0.5);
const PERIMETER = C.gold;
const APOTHEM = C.green;
const PIECES = [C.blue, C.pink] as const;

export default lesson((s) => {
  const sides = s.slider({ label: "n =", at: vec(-7.4, -4.3), width: 4.5, min: 3, max: 12, value: 6, step: 1 });
  // One vertex sets the size and the tilt of the whole polygon.
  const A = s.point(O.x - 1.9, O.y + 2.5, { label: "A", constrain: inRing(O, 1.8, 3.4) });

  const figure = () => {
    const n = sides.value;
    const pts = regularPolygon(O, dist(O, A), n, angleOf(sub(A, O)));
    const X = mid(pts[0], pts[1]);
    return { n, pts, X, r: dist(O, X), side: dist(pts[0], pts[1]) };
  };

  return {
    idea: {
      title: "Area of a regular polygon",
      text: "The area of a regular polygon is half its perimeter times its apothem: $\\tfrac12 (nl) r$. Lines from the centre $O$ to the vertices cut it into $n$ congruent triangles, each with a side $l$ for its base and the apothem $r$ for its height, so each has area $\\tfrac12 l r$. The $n$ of them together have the whole gold perimeter $nl$ as their bases.",
    },

    likes: [
      {
        title: "Laying the slices in a row",
        text: "Take the $n$ triangular slices of a regular polygon and lay them in a row, alternately point up and point down. They fit together into a parallelogram whose height is the apothem $r$ and whose length is half the perimeter, so the area is $\\tfrac12 (nl) r$. This works neatly when $n$ is even, though the area is the same either way.",
      },
    ],

    uses: [
      {
        title: "Flooring an octagonal gazebo",
        text: "A regular octagonal gazebo floor with sides of $1.5$ m has apothem $r = \\tfrac{0.75}{\\tan 22.5^\\circ} \\approx 1.81$ m and perimeter $12$ m. Its area is $\\tfrac12 \\cdot 12 \\cdot 1.81 \\approx 10.9$ square metres, which is how much decking to order before allowing for waste.",
        tags: ["carpentry", "building"],
        image: {
          src: gazeboOctagonFloorImage,
          caption: "An octagonal gazebo floor: half the 12 m perimeter times the 1.81 m apothem gives about 10.9 square metres of decking.",
          alt: "An octagonal wooden floor seen from above with posts at the corners, one triangle from the centre to a side labelled 1.5 and its apothem marked at a right angle.",
        },
      },
      {
        title: "The wax in a honeycomb",
        text: "Honeybees build comb from hexagonal cells, and in 1999 Thomas Hales proved that regular hexagons divide a flat sheet into equal cells with the least total wall. A worker cell about $5.4$ mm across its flats has apothem $2.7$ mm and sides of $\\frac{5.4}{\\sqrt3} \\approx 3.12$ mm, so its area is $\\tfrac12 \\cdot 18.7 \\cdot 2.7 \\approx 25.3$ square millimetres. A square cell of the same area needs sides of about $5.03$ mm, a perimeter of $20.1$ mm against the hexagon's $18.7$: around $7\\%$ more wax.",
        tags: ["nature"],
        image: {
          src: honeycombCellsImage,
          caption: "A honeycomb: each hexagonal cell's area is half its perimeter times its apothem, and no shape of equal cells uses less wall.",
          alt: "A wooden frame holding a comb of honey-coloured hexagonal cells, some capped in cream and one empty. One cell is outlined in dashed gold, with a gold line from its centre square to the middle of a side.",
        },
      },
    ],

    draw(g) {
      const { n, pts, X } = figure();

      g.polygon(pts, { fill: "rgba(255, 255, 255, 0.05)", stroke: null, term: "area", feature: "area" });
      for (let i = 0; i < n; i++) {
        const piece = PIECES[i % 2];
        g.polygon([O, pts[i], pts[(i + 1) % n]], { fill: tint(piece, 0.18), color: tint(piece, 0.6), width: 1.5 });
      }
      g.polygon(pts, { color: PERIMETER, width: 4, term: "perimeter" });
      g.segment(O, X, { color: APOTHEM, width: 3, term: "apothem" });
      g.along(O, X, "r", { color: APOTHEM });
      g.angle(O, X, A, { color: APOTHEM, r: 16, width: 2 });
      g.along(A, pts[1], "l", { color: PERIMETER, offset: -18 });
      g.point(O, { label: "O" });
    },

    readout() {
      const { n, side, r } = figure();
      return [
        { label: "Perimeter", tex: `nl = ${n}(${fmt(side, 2)}) = ${term("perimeter", fmt(n * side, 2))}` },
        { label: "Apothem", tex: `r = ${term("apothem", fmt(r, 2))}` },
      ];
    },

    key() {
      const { n, pts, side, r } = figure();
      const area = (n * side * r) / 2;
      return {
        label: "Area",
        tex: `\\tfrac12 (nl) r = \\tfrac12 (${fmt(n * side, 2)})(${fmt(r, 2)}) = ${term("area", fmt(area, 2))}`,
        tone: Math.abs(polygonArea(pts) - area) < 1e-6 ? "good" : "warn",
      };
    },
  };
});
