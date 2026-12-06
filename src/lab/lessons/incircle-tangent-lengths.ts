// The incircle touches each side of a triangle once, and the two tangent
// segments from each corner are equal. Calling them x, y, z, the sides are
// y + z, z + x and x + y, so the semiperimeter is x + y + z and each tangent
// length is s minus the opposite side. The finished figure colours and ticks
// the three equal pairs and names every side.

import { C } from "../draw.ts";
import { dist, fmt, inBox, incenter, onSegment, project, vec, type Vec } from "../geo.ts";
import { lesson } from "../scene.ts";
import incircleBedPegsImage from "../../images/incircle-bed-pegs.svg";

const BASE_Y = -3.2;

const FROM_A = C.gold; // x
const FROM_B = C.blue; // y
const FROM_C = C.pink; // z

export default lesson((s) => {
  // A and B slide along a base line and cannot meet; C stays above it.
  const A = s.point(-5.2, BASE_Y, { label: "A", constrain: onSegment(vec(-7.2, BASE_Y), vec(-1.5, BASE_Y)) });
  const B = s.point(5.4, BASE_Y, { label: "B", constrain: onSegment(vec(1.5, BASE_Y), vec(7.2, BASE_Y)) });
  const ptC = s.point(-1.6, 3.4, { label: "C", constrain: inBox(-7.2, 7.2, BASE_Y + 0.75, 4.3) });

  const measure = () => {
    const a = dist(B, ptC);
    const b = dist(ptC, A);
    const c = dist(A, B);
    const I = incenter(A, B, ptC);
    const X = project(I, B, ptC);
    const Y = project(I, ptC, A);
    const Z = project(I, A, B);
    return { a, b, c, s: (a + b + c) / 2, I, X, Y, Z, r: dist(I, Z) };
  };

  return {
    idea: {
      title: "Tangent lengths round the incircle",
      text: "The incircle touches each side of the triangle once, and the two tangents from each corner to it are equal, so the pieces of the sides pair up by corner, coloured and ticked alike: $x$ at $A$, $y$ at $B$, $z$ at $C$. Each side is two pieces, $a = y + z$, $b = z + x$ and $c = x + y$, and the perimeter uses every piece twice, so the semiperimeter is $s = x + y + z$. Taking a side away from $s$ leaves the piece at the opposite corner: $x = s - a$, $y = s - b$ and $z = s - c$.",
    },

    likes: [
      {
        title: "Weighing three parcels in pairs",
        text: "Suppose you can only weigh three parcels two at a time, and the readings are $y + z$, $z + x$ and $x + y$. Adding all three readings counts every parcel twice, so half the total is $x + y + z$, and taking one reading away from that leaves the parcel that was not in it. The sides of the triangle are those readings and the tangent pieces are the parcels: $x = s - a$.",
      },
    ],

    uses: [
      {
        title: "Pegging out a round bed in a triangular plot",
        text: "To set the largest round bed into a triangular plot, first find where it touches the edges. With sides $a = 5$ m opposite corner $A$, $b = 6$ m and $c = 7$ m, the semiperimeter is $s = 9$ m, so measure $s - a = 4$ m from $A$ along both of its edges, $3$ m from $B$ and $2$ m from $C$. The three marks are the points of contact, and the bed's centre is where lines square to the edges through them meet.",
        tags: ["gardening", "trade-tricks"],
        image: {
          src: incircleBedPegsImage,
          caption: "Pegs where the round bed touches each edge split the sides into pairs of equal pieces, one pair at each corner.",
          alt: "A triangular green plot with a dashed gold round bed touching all three edges, gold pegs at the three points of contact, and matching tick marks on the two equal pieces at each corner.",
        },
      },
    ],

    draw(g) {
      const m = measure();
      const { I, X, Y, Z } = m;
      const piece = (corner: Vec, touch: Vec, color: string, name: string, ticks: number, outside: number): void => {
        g.segment(corner, touch, { color, width: 5 });
        g.ticks(corner, touch, ticks, { color: C.ink });
        g.along(corner, touch, name, { color, offset: outside * 16 });
      };

      g.polygon([A, B, ptC], { fill: "rgba(255, 255, 255, 0.05)", stroke: null });
      g.circle(I, m.r, { color: g.accent, width: 2.5 });
      // A, B, C run counter-clockwise, so the outside of each side is on the right.
      piece(A, Z, FROM_A, "x", 1, -1);
      piece(A, Y, FROM_A, "x", 1, 1);
      piece(B, Z, FROM_B, "y", 2, 1);
      piece(B, X, FROM_B, "y", 2, -1);
      piece(ptC, X, FROM_C, "z", 3, 1);
      piece(ptC, Y, FROM_C, "z", 3, -1);
      g.along(B, ptC, "a", { offset: -40, bold: true });
      g.along(ptC, A, "b", { offset: -40, bold: true });
      g.along(A, B, "c", { offset: -40, bold: true });

      for (const touch of [X, Y, Z]) g.point(touch, { color: C.ink, r: 4 });
      g.point(I, { color: g.accent, r: 3.5 });
    },

    readout() {
      const m = measure();
      return [
        { label: "Sides opposite A, B, C", tex: `a, b, c = ${fmt(m.a, 2)},\\ ${fmt(m.b, 2)},\\ ${fmt(m.c, 2)}` },
        { label: "Semiperimeter", tex: `s = \\tfrac12(a + b + c) = ${fmt(m.s, 2)}` },
        { label: "From A", tex: `AZ = AY = ${fmt(dist(A, m.Z), 2)},\\quad s - a = ${fmt(m.s - m.a, 2)}`, tone: "good" },
        { label: "From B", tex: `BZ = BX = ${fmt(dist(B, m.Z), 2)},\\quad s - b = ${fmt(m.s - m.b, 2)}`, tone: "good" },
        {
          label: "From C",
          tex: `CX = CY = ${fmt(dist(ptC, m.X), 2)},\\quad s - c = ${fmt(m.s - m.c, 2)}`,
          tone: "good",
        },
      ];
    },
  };
});
