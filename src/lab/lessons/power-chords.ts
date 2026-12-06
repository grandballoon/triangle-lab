// Two chords crossing inside a circle cut each other so that the products of
// their pieces agree: AE·EB = CE·ED. Joining the ends makes two triangles with
// equal vertical angles at E and equal inscribed angles on the same arc, so
// they are similar, and the equal ratios rearrange into the equal products.
// The finished figure draws both triangles with their equal angles marked.

import { C, tint } from "../draw.ts";
import { dist, fmt, lineLine, toRad, vec, wrapAngle } from "../geo.ts";
import { bearing, nameOutside, ring } from "../kit/circle-angles.ts";
import { lesson, term } from "../scene.ts";
import archSettingOutImage from "../../images/arch-setting-out.svg";
import brokenPlateChordImage from "../../images/broken-plate-chord.svg";

const O = vec(0, 0.2);
const R = 3.8;
const GAP = 0.3;

const FIRST = C.gold; // chord AB and triangle EAC's side of the ratios
const SECOND = C.blue; // chord CD
const EQUAL = C.green; // the equal inscribed angles and their arc

export default lesson((s) => {
  // Counter-clockwise order A, C, B, D, so chords AB and CD always cross.
  const [A, ptC, B, D] = ring(s, O, R, [toRad(155), toRad(215), toRad(340), toRad(75)], GAP);

  const measure = () => {
    const E = lineLine(A, B, ptC, D) ?? O;
    return { E, ae: dist(A, E), eb: dist(E, B), ce: dist(ptC, E), ed: dist(E, D) };
  };

  return {
    idea: {
      title: "Crossing chords",
      text: "Two chords crossing at $E$ cut each other so that the products of their pieces agree: $AE \\cdot EB = CE \\cdot ED$. Joining $A$ to $C$ and $D$ to $B$ makes triangles $EAC$ and $EDB$, with equal vertical angles at $E$ and equal inscribed angles at $A$ and $D$, both standing on the green arc $CB$. So the triangles are similar, $\\dfrac{AE}{DE} = \\dfrac{CE}{BE}$, and cross-multiplying gives the equal products.",
    },

    draw(g) {
      const { E, ae, eb, ce, ed } = measure();
      const c = bearing(O, ptC);

      g.circle(O, R, { color: C.dim, width: 2 });
      g.polygon([E, A, ptC], { fill: tint(FIRST, 0.16), stroke: null });
      g.polygon([E, D, B], { fill: tint(SECOND, 0.16), stroke: null });
      g.segment(A, ptC, { color: C.dim, width: 2.5 });
      g.segment(D, B, { color: C.dim, width: 2.5 });
      g.arc(O, R, c, c + wrapAngle(bearing(O, B) - c), { color: EQUAL, width: 6 });
      g.angle(ptC, A, B, { color: EQUAL, fill: true, r: 40, arcs: 2 });
      g.angle(ptC, D, B, { color: EQUAL, fill: true, r: 40, arcs: 2 });

      g.segment(A, B, { color: FIRST, width: 4 });
      g.segment(ptC, D, { color: SECOND, width: 4 });
      g.angle(A, E, ptC, { color: g.accent, fill: true, r: 24 });
      g.angle(D, E, B, { color: g.accent, fill: true, r: 24 });
      g.along(A, E, fmt(ae), { color: FIRST });
      g.along(E, B, fmt(eb), { color: FIRST });
      g.along(ptC, E, fmt(ce), { color: SECOND });
      g.along(E, D, fmt(ed), { color: SECOND });

      g.point(E, { color: C.ink, label: "E", term: "power" });
      nameOutside(g, O, A, "A");
      nameOutside(g, O, ptC, "C");
      nameOutside(g, O, B, "B");
      nameOutside(g, O, D, "D");
    },

    readout() {
      const { ae, eb, ce, ed } = measure();
      return [
        { label: "Pieces of chord AB", tex: `AE = ${fmt(ae, 2)},\\quad EB = ${fmt(eb, 2)}` },
        { label: "Pieces of chord CD", tex: `CE = ${fmt(ce, 2)},\\quad ED = ${fmt(ed, 2)}` },
        {
          label: "Matching sides of the similar triangles",
          tex: `\\frac{AE}{DE} = ${fmt(ae / ed, 2)},\\quad \\frac{CE}{BE} = ${fmt(ce / eb, 2)}`,
          tone: "good",
        },
      ];
    },

    key() {
      const { ae, eb } = measure();
      return { label: "Product of the pieces", tex: `AE \\cdot EB = CE \\cdot ED = ${term("power", fmt(ae * eb, 2))}`, tone: "good" };
    },

    likes: [
      {
        title: "Rearranging a rectangle of tiles",
        text: "Lay 24 tiles as 4 by 6, or as 3 by 8: one side shorter, the other longer, the area the same. The two pieces of each chord through $E$ behave like that: whichever chord you take, $AE \\cdot EB$ is the area of a rectangle of the same size. A shorter piece on one side of $E$ is always paid for by a longer one on the other.",
      },
      {
        title: "Enlarging a photo",
        text: "Triangle $EDB$ is triangle $EAC$ turned over and printed at a different size, like a photo and its enlargement. In an enlargement every length grows by the same factor, so matching sides keep the same ratio, $\\dfrac{AE}{DE} = \\dfrac{CE}{BE}$, and cross-multiplying gives the equal products.",
      },
    ],

    uses: [
      {
        title: "Sizing a broken plate",
        text: "A piece of a round plate's rim is enough to tell how big the whole plate was. Lay a ruler across the curved edge as a chord, say 16 cm long, and measure how far the curve bulges out from the ruler's midpoint, say 2 cm. The line through that midpoint at right angles to the ruler is a diameter $D$, cut into 2 cm and $D - 2$, so $8 \\cdot 8 = 2(D - 2)$ and the plate was $D = 34$ cm across. The same works for any arc: a broken wheel, a round tabletop, a pipe.",
        tags: ["home"],
        image: {
          src: brokenPlateChordImage,
          caption: "A broken plate: a 16 cm ruler across the rim and a 2 cm bulge give the whole plate's diameter of 34 cm.",
          alt: "A curved shard of plate with a ruler laid across its edge marked 16, a dashed line at right angles through its midpoint marked 2 above the ruler, running down as the diameter D past the centre, and the rest of the rim dashed.",
        },
      },
      {
        title: "Setting out an arch",
        text: "A builder wants a round-topped arch 2 m wide that rises 0.5 m above the level where the curve starts, and needs its radius to cut the curved former it is built on. The span is a chord halved by the arch's centre line, which is a diameter, so $1 \\cdot 1 = 0.5\\,(2R - 0.5)$. That gives $2R = 2.5$, a radius of 1.25 m.",
        tags: ["building", "carpentry"],
        image: {
          src: archSettingOutImage,
          caption: "A round-topped arch 2 m wide rising 0.5 m: the halved span and the centre line give a radius of 1.25 m.",
          alt: "A wall with a brick arch over an opening, the dashed span marked 2, the rise marked 0.5, and a dashed radius marked 1.25 down to the centre.",
        },
      },
    ],
  };
});
