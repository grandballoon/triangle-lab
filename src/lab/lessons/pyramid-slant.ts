// The slant height of a regular pyramid: the altitude PM of a side face.
// The finished figure shows the right triangle POM inside the pyramid, with
// the height h, the distance OM from the base's centre to the middle of an
// edge, and the slant height l as its hypotenuse; one side face is shaded,
// its base a and height l, and the n faces together give the lateral area.

import { C, tint } from "../draw.ts";
import { fmt } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import { faces, label3, Orbit, p3, point3, polygon3, segment3 } from "../solid.ts";
import { glass, mid3, polygonY, pyramidSides, rightAngle3 } from "../kit/solids.ts";
import summerHousePyramidRoofImage from "../../images/summer-house-pyramid-roof.svg";

const ALTITUDE = C.blue;
const APOTHEM = C.green;
const SLANT = C.pink;

export default lesson((s) => {
  const cam = s.orbit(new Orbit(0.5, 0.4, { x: 0, y: 0.5 }));
  const sides = s.slider({ label: "sides n =", at: { x: -7.6, y: -4.3 }, width: 3.4, min: 3, max: 8, value: 4, step: 1 });
  const radius = s.slider({ label: "base radius", at: { x: -3.2, y: -4.3 }, width: 3.4, min: 1.2, max: 2.4, value: 2, step: 0.1 });
  const height = s.slider({ label: "h =", at: { x: 1.2, y: -4.3 }, width: 3.4, min: 1.5, max: 4, value: 3, step: 0.1 });

  const model = () => {
    const n = sides.value;
    const r = radius.value;
    const h = height.value;
    const base = polygonY(n, r, -h / 2, Math.PI / 2 - Math.PI / n);
    const apothem = r * Math.cos(Math.PI / n);
    return {
      n,
      h,
      base,
      apex: p3(0, h / 2, 0),
      O: p3(0, -h / 2, 0),
      M: mid3(base[0], base[1]),
      side: 2 * r * Math.sin(Math.PI / n),
      apothem,
      slant: Math.hypot(h, apothem),
    };
  };

  return {
    idea: {
      title: "The slant height",
      text: "The slant height $l$ of a regular pyramid is the altitude $PM$ of a side face, from the apex $P$ to the midpoint $M$ of a base edge. The pole $PO$ stands square to the base, so $POM$ is a right triangle and $l^2 = h^2 + OM^2$. Each of the $n$ side faces is a triangle with base $a$ and height $l$, so together they cover $n \\cdot \\tfrac12 al = \\tfrac12 pl$, where $p$ is the perimeter of the base.",
    },
    likes: [
      {
        title: "Pitching a pyramid tent",
        text: "A pyramid tent stands on one pole, $PO$, in the middle. To cut its fabric you need the length down the middle of each panel, $PM$, not the pole, and $PM$ is longer because it runs at a slant from the top to the middle of a side. Each panel is a triangle with that slant height, and all the panels together use $\\tfrac12 pl$ of fabric.",
      },
    ],
    uses: [
      {
        title: "Tiles for a pyramid roof",
        text: "A summer house with a square pyramid roof, $4$ m along each side of the base and $1.5$ m tall, needs roofing for its four sloping faces. The slant height is $l = \\sqrt{1.5^2 + 2^2} = 2.5$ m, so the roof area is $\\tfrac12 pl = \\tfrac12 \\cdot 16 \\cdot 2.5 = 20$ square metres, which is what the roofer prices.",
        tags: ["building"],
        image: {
          src: summerHousePyramidRoofImage,
          caption: "A summer house with a square pyramid roof: the slant height up the middle of each face gives the roof area the roofer prices.",
          alt: "A small summer house with a tiled square pyramid roof; a gold right triangle runs from the peak down to the middle of the front eave and the centre of the base, its slanted side marked 2.5.",
        },
      },
    ],

    draw(g) {
      const { base, apex, O, M } = model();
      faces(g, cam, [base, ...pyramidSides(base, apex)].map((pts) => ({ pts, ...glass(g.accent) })));

      polygon3(g, cam, [base[0], base[1], apex], { fill: tint(SLANT, 0.22), stroke: SLANT });
      label3(g, cam, mid3(M, base[1]), "a", { color: SLANT, dy: -15 });
      polygon3(g, cam, [apex, O, M], { fill: tint(ALTITUDE, 0.2), stroke: null });
      segment3(g, cam, apex, O, { color: ALTITUDE, width: 4, term: "height" });
      segment3(g, cam, O, M, { color: APOTHEM, width: 4, term: "apothem" });
      segment3(g, cam, apex, M, { color: SLANT, width: 4, term: "slant" });
      rightAngle3(g, cam, O, apex, M, { color: ALTITUDE }, 0.24);
      rightAngle3(g, cam, M, apex, base[1], { color: SLANT }, 0.24);
      label3(g, cam, mid3(apex, O), "h", { color: ALTITUDE, dx: -12 });
      label3(g, cam, mid3(apex, M), "l", { color: SLANT, dx: 13 });
      point3(g, cam, M, { color: APOTHEM, label: "M" });
      point3(g, cam, O, { color: C.ink, r: 3.5 });
      label3(g, cam, O, "O", { dx: -13, dy: -11 });
      label3(g, cam, apex, "P", { dy: 15 });
    },

    readout() {
      const { n, h, side, apothem, slant } = model();
      const perimeter = n * side;
      return [
        { label: "Height and centre to edge", tex: `h = ${term("height", fmt(h))},\\quad OM = ${term("apothem", fmt(apothem, 2))}` },
        { label: "Perimeter", tex: `p = na = ${n} \\cdot ${fmt(side, 2)} = ${fmt(perimeter, 2)}` },
        { label: "Lateral area", tex: `\\tfrac12 pl = ${fmt((perimeter * slant) / 2, 2)}` },
      ];
    },

    key() {
      const { slant } = model();
      return { label: "Slant height", tex: `l = \\sqrt{h^2 + OM^2} = ${term("slant", fmt(slant, 2))}` };
    },
  };
});
