// The volume of a prism or cylinder: its base carried straight up. Every
// level slice is a copy of the base, drawn at a few heights, so the solid is
// a stack of base-sized layers h deep, and its volume is base area times
// height.

import { C, tint } from "../draw.ts";
import { fmt } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import { faces, Orbit, path3, polygon3, segment3, type Face } from "../solid.ts";
import { glass, outlineRulings, polygonY, prismSides } from "../kit/solids.ts";
import concreteColumnPourImage from "../../images/concrete-column-pour.svg";
import raisedBedSoilImage from "../../images/raised-bed-soil.svg";

const BASES = ["triangle", "square", "hexagon", "circle"] as const;
const SIDES: Record<(typeof BASES)[number], number> = { triangle: 3, square: 4, hexagon: 6, circle: 72 };
const SLICES = [0.25, 0.5, 0.75]; // the copies of the base drawn part way up

const BASE = C.gold;
const HEIGHT = C.pink;

export default lesson((s) => {
  const cam = s.orbit(new Orbit(0.45, 0.36, { x: 0, y: 0.6 }));
  const radius = s.slider({ label: "r =", at: { x: -7.6, y: -4.3 }, width: 3.4, min: 0.8, max: 2, value: 1.6, step: 0.1 });
  const height = s.slider({ label: "h =", at: { x: -3.2, y: -4.3 }, width: 3.4, min: 1.5, max: 4, value: 3, step: 0.1 });
  const base = s.choice("Base", BASES, "hexagon");

  const model = () => {
    const round = base.value === "circle";
    const n = SIDES[base.value];
    const r = radius.value;
    const h = height.value;
    // A polygon is inscribed in the circle of radius r.
    const area = round ? Math.PI * r * r : (n / 2) * r * r * Math.sin((2 * Math.PI) / n);
    return { round, n, r, h, area, ring: (y: number) => polygonY(n, r, y, Math.PI / 2 - Math.PI / n) };
  };

  return {
    idea: {
      title: "Base times height",
      text: "A prism or a cylinder is its base carried straight up, so every level slice through it is a copy of the base. The solid is a stack of these base-sized layers, $h$ deep, and its volume is the base area times the height: $V = Bh$. For a cylinder of radius $r$ that is $V = \\pi r^2 h$.",
    },
    likes: [
      {
        title: "A stack of coins",
        text: "A stack of identical coins is a cylinder built one layer at a time. Each coin is a copy of the base, and the height counts how many layers there are, so the volume is the area of one coin times the height: $V = Bh$. Swap the coins for square crackers and the same reasoning gives a prism.",
      },
    ],
    uses: [
      {
        title: "Concrete for a round column",
        text: "A builder pouring a round column $0.6$ m across and $3$ m tall orders $V = Bh = \\pi \\cdot 0.3^2 \\cdot 3 \\approx 0.85$ cubic metres of concrete. The same base-times-height rule works for square or hexagonal columns, with $B$ the area of their cross-section.",
        tags: ["building"],
        image: {
          src: concreteColumnPourImage,
          caption: "A round concrete column being poured: its volume is the circular base area times the 3 m height.",
          alt: "A grey cylindrical column with a chute pouring concrete into its top; the top circle is shaded gold and marked 0.6, and the height is marked 3.",
        },
      },
      {
        title: "Filling a raised bed",
        text: "A raised bed $2.4$ m long, $1.2$ m wide and $0.3$ m deep is a prism with a rectangular base. It takes $V = Bh = 2.4 \\cdot 1.2 \\cdot 0.3 \\approx 0.86$ cubic metres of soil, which is $864$ litres, so a little over seventeen $50$-litre bags; a gardener buys eighteen. Many fill a new bed slightly above the rim, since fresh soil settles in its first season.",
        tags: ["gardening"],
        image: {
          src: raisedBedSoilImage,
          caption: "Filling a raised bed: its soil is a prism, base area times depth, 2.4 by 1.2 by 0.3 metres, about 0.86 cubic metres.",
          alt: "A wooden raised bed full of brown soil with four green seedlings, standing on grass, outlined by a gold dashed box with edges marked 2.4, 1.2 and 0.3.",
        },
      },
    ],

    draw(g) {
      const { round, h, ring } = model();
      const bottom = ring(-h / 2);
      const top = ring(h / 2);

      polygon3(g, cam, bottom, { fill: tint(BASE, 0.3), stroke: BASE, width: 3, term: "base", feature: "area" });

      const pane = glass(g.accent);
      const list: Face[] = [top, ...prismSides(bottom, top)].map((pts, i) => ({
        pts,
        ...pane,
        stroke: round && i > 0 ? null : pane.stroke,
        term: "solid",
        feature: "area" as const,
      }));
      faces(g, cam, list);
      if (round) {
        for (const i of outlineRulings(cam, bottom, top)) segment3(g, cam, bottom[i], top[i], { color: tint(g.accent, 0.9), width: 2 });
      }

      // Every level slice is a copy of the base.
      for (const t of SLICES) {
        path3(g, cam, [...ring(-h / 2 + t * h), ring(-h / 2 + t * h)[0]], { color: tint(BASE, 0.7), width: 1.5, dash: [5, 5] });
      }

      segment3(g, cam, bottom[0], top[0], { color: HEIGHT, width: 4, term: "height" });
      g.along(cam.project(bottom[0]), cam.project(top[0]), "h", { color: HEIGHT, offset: -14 });
    },

    readout() {
      const { round, h, area } = model();
      return [
        { label: "Base area", tex: `B = ${round ? "\\pi r^2 = " : ""}${term("base", fmt(area, 2))}` },
        { label: "Height", tex: `h = ${term("height", fmt(h))}` },
      ];
    },

    key() {
      const { h, area } = model();
      return { label: "Volume", tex: `V = Bh = ${fmt(area, 2)} \\cdot ${fmt(h)} = ${term("solid", fmt(area * h, 2))}` };
    },
  };
});
