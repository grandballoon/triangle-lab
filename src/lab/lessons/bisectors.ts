// The angle bisector: the segment CD that splits the angle at C into two
// equal angles, both marked alike. A second case holds C over the middle of
// AB: in an isosceles triangle the bisector of the apex angle meets the base
// square on, at its midpoint.

import { C as COLOR } from "../draw.ts";
import { angleAt, dist, fmt, lerp } from "../geo.ts";
import { degTex } from "../kit/circle-angles.ts";
import { CAPTION_AT, overMidpoint, stageTriangle } from "../kit/triangle-stage.ts";
import { lesson, type Idea, type Readout } from "../scene.ts";
import goalkeeperAngleImage from "../../images/goalkeeper-angle.svg";
import pictureFrameMitreImage from "../../images/picture-frame-mitre.svg";

const TERMS = ["angle bisector", "isosceles apex"] as const;

const CAPTION: Record<(typeof TERMS)[number], string> = {
  "angle bisector": "Angle bisector: a line that splits an angle into two equal angles.",
  "isosceles apex": "Isosceles: the apex angle's bisector meets the base at right angles, at its midpoint.",
};

const IDEA: Record<(typeof TERMS)[number], Idea> = {
  "angle bisector": {
    title: "The angle bisector",
    text: "The angle bisector $CD$ cuts the angle at $C$ exactly in half: the two marked parts, $\\angle ACD$ and $\\angle DCB$, are equal. However the corners move, $D$ stays where the bisector from $C$ meets $AB$.",
  },
  "isosceles apex": {
    title: "The bisector of an isosceles apex",
    subtitle: "When CA = CB",
    text: "Here $C$ is held over the middle of $AB$, so $CA = CB$ and the triangle is isosceles. The bisector of the apex angle then meets the base at a right angle, and lands on its midpoint, so $AD = DB$.",
  },
};

export default lesson((s) => {
  const pick = s.choice("Term", TERMS);
  const isosceles = (): boolean => pick.value === "isosceles apex";
  const t = stageTriangle(s, (p, base) => (isosceles() ? overMidpoint(p, base) : p));
  // Where the bisector from C lands: it cuts AB in the ratio CA : CB.
  const foot = () => lerp(t.A, t.B, dist(t.C, t.A) / (dist(t.C, t.A) + dist(t.C, t.B)));

  return {
    idea: () => IDEA[pick.value],

    likes: [
      {
        title: "Halving a slice of pie",
        text: "To share a slice of pie, cut it from the tip so both pieces have the same angle at the point. That cut is the angle bisector. The comparison stops at the crust: if the slice is lopsided, with one straight edge longer than the other, the two pieces get the same angle but not the same amount of pie.",
      },
      {
        title: "Walking out of a room's corner",
        text: "Stand in the corner of a room and walk out so that you always stay as far from one wall as from the other. Your path is the angle bisector of the corner. Every point on it is the same distance from both walls, and every point off it is closer to one wall.",
      },
    ],

    uses: [
      {
        title: "Mitring a picture frame",
        text: "Each corner of a picture frame is $90^\\circ$, and the two pieces of moulding meet along the corner's bisector, each cut at $45^\\circ$. Cutting both at half the corner angle makes their ends exactly the same length, so the decorative profile lines up all the way round the joint.",
        tags: ["carpentry", "home"],
        image: {
          src: pictureFrameMitreImage,
          caption: "A picture frame: each 90° corner is cut along its bisector, so both pieces of moulding meet at 45°.",
          alt: "A square wooden frame around a landscape picture, with a dashed line along one corner's mitre joint marked 45°.",
        },
      },
      {
        title: "Where a goalkeeper stands",
        text: "Goalkeepers in football and hockey are coached to stand on the line that bisects the angle between the ball and the two goalposts. From the ball's point of view, the keeper then covers the same angle of goal on each side, leaving no easier side to shoot at.",
        tags: ["sport"],
        image: {
          src: goalkeeperAngleImage,
          caption: "A goalkeeper standing on the line that bisects the angle between the ball and the two goalposts covers the same angle of goal on each side.",
          alt: "A football pitch seen from above, with dashed lines from the ball to each post and a dashed bisector running through the keeper.",
        },
      },
    ],

    draw(g) {
      t.C.set(t.C);
      const { A, B, C } = t;
      const D = foot();
      const hot = g.accent;
      g.polygon([A, B, C], { color: COLOR.dim, width: 2.5, fill: "rgba(255, 255, 255, 0.04)" });
      g.angle(A, C, D, { color: hot, r: 40, fill: true, square: false });
      g.angle(D, C, B, { color: hot, r: 40, fill: true, square: false });
      g.segment(C, D, { color: hot, width: 4 });
      g.point(D, { color: hot, r: 4 });
      g.label(D, "D", { color: hot, dy: -20 });
      if (isosceles()) {
        g.ticks(C, A, 2, { color: COLOR.dim });
        g.ticks(C, B, 2, { color: COLOR.dim });
        g.ticks(A, D, 1, { color: hot });
        g.ticks(D, B, 1, { color: hot });
        g.angle(C, D, B, { color: hot, r: 18 });
      }
      g.label(CAPTION_AT, CAPTION[pick.value], { size: 16 });
    },

    readout() {
      t.C.set(t.C);
      const { A, B, C } = t;
      const D = foot();
      const rows: Readout[] = [
        { label: "The two parts of the angle at C", tex: `\\angle ACD = ${degTex(angleAt(A, C, D))},\\ \\angle DCB = ${degTex(angleAt(D, C, B))}`, tone: "good" },
      ];
      if (isosceles()) {
        rows.push({ label: "Where the bisector meets the base", tex: `\\angle CDB = ${degTex(angleAt(C, D, B))}`, tone: "good" });
        rows.push({ label: "Halves of the base", tex: `AD = ${fmt(dist(A, D), 2)},\\ DB = ${fmt(dist(D, B), 2)}`, tone: "good" });
      }
      return rows;
    },
  };
});
