// An inscribed angle is half the arc it stands on, and half the central angle
// standing on the same arc. The finished figure carries the reason: the
// dashed diameter through the vertex P, with ticks on the three equal radii,
// splits it into two isosceles triangles, each with an exterior angle at the
// centre twice its angle at P. The halves add when the diameter runs inside
// the angle and subtract when it runs outside.

import { C } from "../draw.ts";
import { angleAt, fmtDeg, polar, toRad, vec, wrapAngle } from "../geo.ts";
import { arcTex, bearing, degTex, nameOutside, ring } from "../kit/circle-angles.ts";
import { lesson, term } from "../scene.ts";
import photoTwoTowersImage from "../../images/photo-two-towers.svg";
import shipSextantFixImage from "../../images/ship-sextant-fix.svg";

const O = vec(0, 0.2);
const R = 3.8;
const GAP = 0.3;

const ARC = C.gold;
const AUX = C.violet;

export default lesson((s) => {
  // Counter-clockwise order A, B, P: the angle at P stands on the arc from A round to B.
  const [A, B, P] = ring(s, O, R, [toRad(215), toRad(325), toRad(100)], GAP);

  const measure = () => {
    const a = bearing(O, A);
    const b = bearing(O, B);
    const arc = wrapAngle(b - a);
    const D = polar(O, R, bearing(O, P) + Math.PI);
    return {
      a,
      b,
      arc,
      D,
      alpha: angleAt(A, P, D),
      beta: angleAt(B, P, D),
      // Whether the diameter PD passes between PA and PB.
      between: wrapAngle(bearing(O, D) - a) < arc,
      inscribed: angleAt(A, P, B),
    };
  };

  return {
    idea: {
      title: "The inscribed angle",
      text: "An angle inscribed in a circle is always half the measure of the arc it subtends, and half the measure of the angle at the centre which subtends the same arc: $\\angle APB = \\tfrac12\\,\\angle AOB$. The dashed diameter $PD$ shows why: with the radii $OA$, $OP$ and $OB$ all equal, it cuts the figure into two isosceles triangles, $AOP$ and $BOP$, and each one's exterior angle at $O$ is twice its angle at $P$. Adding the two halves (or subtracting them, when $D$ falls outside the angle) gives the whole rule, wherever $P$ sits on the far arc.",
    },

    likes: [
      {
        title: "Watching a stage from a curved row",
        text: "Imagine a curved row of seats lying on the circle through the two ends of a stage. Every seat in that row sees the stage spread across the same angle, as the inscribed angle does. Stand at the centre of that circle instead and the stage spans twice as wide an angle.",
      },
      {
        title: "Stepping back from a doorway",
        text: "Stand at the centre of a round room and a doorway in the wall spans some angle. Walk to the far wall and look back: the doorway now spans exactly half that angle, and it stays half wherever along that wall you stand.",
      },
    ],

    uses: [
      {
        title: "Fixing a ship's position",
        text: "A navigator measures the angle between two lighthouses with a sextant held flat. Every point that sees them at that angle lies on one arc of a circle through both lighthouses, so the ship is somewhere on that arc. A second angle, to a third landmark, gives another arc, and the ship is where they cross.",
        tags: ["navigation"],
        image: {
          src: shipSextantFixImage,
          caption: "A navigator's fix: every point that sees two lighthouses at the same angle lies on one arc through both, so the ship is somewhere on that arc.",
          alt: "Two lighthouses on a shore and a boat at sea, with gold lines from the boat to each lighthouse, the angle between them marked, and a dashed gold arc through the lighthouses and the boat.",
        },
      },
      {
        title: "Framing two buildings in a photo",
        text: "A photographer wants two towers to sit exactly at the edges of a lens that sees $40^\\circ$ across. Any spot on the arc through both towers that sees them at $40^\\circ$ works, so they can walk along that arc to pick the best foreground.",
        tags: ["light", "building"],
        image: {
          src: photoTwoTowersImage,
          caption: "A photographer framing two towers at the edges of a 40° lens can stand anywhere on the arc through both towers and still fit them exactly.",
          alt: "A photographer seen from behind holding a camera towards two towers, with gold lines from their spot to the base of each tower and a dashed gold arc on the ground through both towers and the spot, labelled 40°.",
        },
      },
    ],

    draw(g) {
      const m = measure();

      g.circle(O, R, { color: C.dim, width: 2 });
      g.arc(O, R, m.a, m.a + m.arc, { color: ARC, width: 6, term: "arc" });
      g.segment(O, A, { color: ARC, width: 2.5 });
      g.segment(O, B, { color: ARC, width: 2.5 });
      g.angleMark(O, m.a, m.a + m.arc, { color: ARC, fill: true, r: 26, label: fmtDeg(m.arc, 1), term: "central" });

      // Why: the diameter through P and the three equal radii.
      g.segment(P, m.D, { color: AUX, width: 2, dash: [7, 6] });
      g.segment(O, P, { color: AUX, width: 2 });
      for (const end of [A, B, P]) g.ticks(O, end, 1, { color: AUX });
      g.point(m.D, { color: AUX });
      nameOutside(g, O, m.D, "D", { color: AUX, push: 18 });

      g.segment(P, A);
      g.segment(P, B);
      g.angle(A, P, B, { color: g.accent, fill: true, r: 36, label: fmtDeg(m.inscribed, 1), term: "inscribed" });
      g.point(O, { color: C.ink, label: "O" });
      nameOutside(g, O, A, "A");
      nameOutside(g, O, B, "B");
      nameOutside(g, O, P, "P");
    },

    readout() {
      const m = measure();
      return [
        { label: "Arc, read at the centre", tex: `${arcTex("AB")} = \\angle AOB = ${term("central", degTex(m.arc))}` },
        m.between
          ? {
              label: "Diameter inside the angle: the halves add",
              tex: `\\angle AOB = 2\\angle APD + 2\\angle DPB = 2(${degTex(m.alpha)}) + 2(${degTex(m.beta)})`,
            }
          : {
              label: "Diameter outside the angle: the halves subtract",
              tex: `\\angle AOB = |2\\angle APD - 2\\angle DPB| = |2(${degTex(m.alpha)}) - 2(${degTex(m.beta)})|`,
            },
      ];
    },

    key() {
      const m = measure();
      return {
        label: "Inscribed angle",
        tex: `\\angle APB = \\tfrac12\\,${arcTex("AB")} = ${term("inscribed", degTex(m.inscribed))}`,
        tone: "good",
      };
    },
  };
});
