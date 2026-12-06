// Join the midpoints of the sides of any quadrilateral and a parallelogram
// appears. Each of its sides is a midsegment of a triangle cut off by a
// diagonal, so it is parallel to that diagonal and half as long. Perpendicular
// diagonals therefore make it a rectangle, and its area is always half the
// quadrilateral's. The finished figure draws both diagonals beside the sides
// of EFGH that copy them, and tints the four corners cut away.

import { C, tint } from "../draw.ts";
import { angleAt, centroid, dist, fmt, lineLine, mid, perp, polygonArea, project, add, sub, toDeg, type Vec } from "../geo.ts";
import { freeQuad, GLASS, isConvexQuad, same } from "../kit/quadrilaterals.ts";
import { lesson, term } from "../scene.ts";
import boardDiamondImage from "../../images/board-diamond.svg";
import meshCellCentreImage from "../../images/mesh-cell-centre.svg";
import quiltSquareInSquareImage from "../../images/quilt-square-in-square.svg";

const AC = C.gold;
const BD = C.blue;
const TURN = C.pink;
// A dragged corner clicks into place when the diagonals are this close to perpendicular.
const SNAP = 0.15;

export default lesson((s) => {
  const Q = freeQuad(
    s,
    [
      { x: -5.2, y: -3.2 },
      { x: 4.6, y: -3.6 },
      { x: 5.8, y: 2.2 },
      { x: -2.6, y: 3.6 },
    ],
    {
      labels: ["A", "B", "C", "D"],
      // Convex, so that the four corner triangles cut away lie inside.
      ok: isConvexQuad,
      // The spot on the perpendicular from the opposite corner to the other diagonal.
      snap: (i, p) => {
        const opposite = Q[(i + 2) % 4];
        const across = sub(Q[(i + 1) % 4], Q[(i + 3) % 4]);
        const foot = project(p, opposite, add(opposite, perp(across)));
        return dist(p, foot) < SNAP ? foot : p;
      },
    },
  );
  const [A, B, Cc, D] = Q;

  const measure = () => {
    const [E, F, G, H] = [mid(A, B), mid(B, Cc), mid(Cc, D), mid(D, A)];
    const X = lineLine(A, Cc, B, D) ?? centroid(Q);
    const crossing = angleAt(Cc, X, D);
    return { E, F, G, H, X, crossing, right: same(crossing, Math.PI / 2) };
  };

  return {
    idea: {
      title: "The midpoint parallelogram",
      text: "Join the midpoints $E$, $F$, $G$, $H$ of the sides of any quadrilateral, however lopsided, and they make a parallelogram with half its area. In triangle $ABC$ the midsegment $EF$ is parallel to $AC$ and half as long, and in triangle $ACD$ so is $HG$; likewise $FG$ and $EH$ are half-length copies of $BD$. So the opposite sides of $EFGH$ are parallel and equal, and its angle at $E$ is the angle between the diagonals: perpendicular diagonals make it a rectangle. Each tinted corner is a half-scale copy of a triangle cut off by a diagonal, a quarter of its area, so the gold corners are a quarter of $ABCD$, the blue ones another quarter, and half is left.",
    },

    likes: [
      {
        title: "Shrinking on a photocopier",
        text: "Shrink triangle $ABC$ to half size on a photocopier, keeping corner $B$ where it was, and the side across from $B$ becomes $EF$: pointing the same way as $AC$ and half as long. Shrink triangle $ACD$ about $D$ and $AC$ becomes $HG$, another half-size copy of the same segment. Two copies of one segment must be parallel and equal, so $EFGH$ is a parallelogram, however lopsided $ABCD$ is.",
      },
      {
        title: "Trimming the corners of a pastry",
        text: "Roll out any four-sided sheet of pastry, then trim its four corners by cutting straight between the middles of neighbouring sides. The trimmings at $B$ and $D$ are half-scale copies of triangles $ABC$ and $ACD$, each with a quarter of its area, so together they are a quarter of the sheet; the trimmings at $A$ and $C$ are another quarter. The scraps and the piece you keep weigh the same.",
      },
      {
        title: "Folding napkin corners to the middle",
        text: "Fold all four corners of a square napkin into the centre and you get a smaller square standing on its point, with its corners at the middles of the old sides. Each fold lays a corner triangle exactly over an inside one, so the new square is two layers thick and has half the napkin's area.",
      },
    ],

    uses: [
      {
        title: "Finding the centre of a mesh cell",
        text: "Simulation programs often split a surface into four-sided cells and take each cell's centre to be the average of its four corners. That point is where the two lines joining midpoints of opposite sides cross, since they are the diagonals of $EFGH$ and bisect each other. For corners $(0, 0)$, $(4, 0)$, $(5, 3)$ and $(1, 2)$ both lines meet at $(2.5, 1.25)$.",
        tags: ["game-design"],
        image: {
          src: meshCellCentreImage,
          caption: "A simulation mesh: the lines joining midpoints of a cell's opposite sides cross at its centre, the average of its four corners.",
          alt: "A monitor showing a mesh of four-sided coloured cells; one cell has its side midpoints marked and joined, crossing at a centre dot.",
        },
      },
      {
        title: "A diamond panel from a board",
        text: "A woodworker who joins the midpoints of a rectangular board's sides gets a diamond, since a rectangle's diagonals are equal and so are the sides of $EFGH$. Whatever the board's size, the diamond uses exactly half of it, and the four corner offcuts make up the other half.",
        tags: ["carpentry"],
        image: {
          src: boardDiamondImage,
          caption: "A diamond cut from a board: joining the midpoints of a rectangle's sides gives a diamond with equal sides that uses exactly half the board.",
          alt: "A rectangular wooden board with a lighter diamond marked out by joining the midpoints of its sides, the darker corner offcuts around it.",
        },
      },
      {
        title: "Square in a square",
        text: "Quilters call the midpoint figure of a square a square-in-a-square block: a square set on its point inside a bigger one, its corners at the middles of the sides. The four corner triangles are cut as isosceles right triangles, and together they take up exactly half the block.",
        tags: ["fiber-arts"],
        image: {
          src: quiltSquareInSquareImage,
          caption: "A square-in-a-square quilt block: the four corner triangles are isosceles right triangles, and together they make up exactly half the block.",
          alt: "A quilt block with four coloured corner triangles around a square set on its point, its corners at the middles of the sides, each half-side marked equal.",
        },
      },
    ],

    draw(g) {
      const { E, F, G, H, X, right } = measure();
      const inner = [E, F, G, H];

      g.polygon(Q, { fill: GLASS, color: C.dim, width: 2.5, term: "outer" });
      g.polygon([E, B, F], { fill: tint(AC, 0.3), stroke: null });
      g.polygon([H, D, G], { fill: tint(AC, 0.3), stroke: null });
      g.polygon([H, A, E], { fill: tint(BD, 0.3), stroke: null });
      g.polygon([F, Cc, G], { fill: tint(BD, 0.3), stroke: null });

      g.polygon(inner, { fill: tint(g.accent, 0.14), color: g.accent, width: 3.5, term: "inner" });

      g.segment(A, Cc, { color: AC, width: 2.5, dash: [8, 6] });
      g.chevrons(A, Cc, 1, { color: AC });
      g.segment(B, D, { color: BD, width: 2.5, dash: [8, 6] });
      g.chevrons(B, D, 2, { color: BD });
      for (const [p, q] of [[E, F], [H, G]] as const) {
        g.segment(p, q, { color: AC, width: 4.5 });
        g.chevrons(p, q, 1, { color: AC });
      }
      for (const [p, q] of [[F, G], [E, H]] as const) {
        g.segment(p, q, { color: BD, width: 4.5 });
        g.chevrons(p, q, 2, { color: BD });
      }
      // EF runs along XC and EH along XD, so these two angles are equal.
      g.angle(Cc, X, D, { color: TURN, fill: true, r: 22, label: !right });
      g.angle(F, E, H, { color: TURN, fill: true, r: 22, label: !right });

      const sides: [Vec, Vec, Vec][] = [[A, E, B], [B, F, Cc], [Cc, G, D], [D, H, A]];
      sides.forEach(([p, m, q], i) => {
        g.ticks(p, m, i + 1, { color: C.dim, width: 1.5 });
        g.ticks(m, q, i + 1, { color: C.dim, width: 1.5 });
        g.point(m, { color: g.accent });
      });
      const away = centroid(Q);
      for (const [p, name] of [[E, "E"], [F, "F"], [G, "G"], [H, "H"]] as const) {
        const out = sub(p, away);
        const l = Math.hypot(out.x, out.y) || 1;
        g.label(p, name, { color: g.accent, dx: (out.x / l) * 17, dy: (out.y / l) * 17, bold: true });
      }

      if (right) g.label({ x: 0, y: 4.6 }, "rectangle", { color: TURN, size: 20, bold: true });
    },

    readout() {
      const { E, F, G, H, crossing, right } = measure();
      return [
        {
          label: "Along AC",
          tex: `EF = ${fmt(dist(E, F), 2)},\\; HG = ${fmt(dist(H, G), 2)},\\; \\tfrac12 AC = ${fmt(dist(A, Cc) / 2, 2)}`,
          tone: "good",
        },
        {
          label: "Along BD",
          tex: `FG = ${fmt(dist(F, G), 2)},\\; EH = ${fmt(dist(E, H), 2)},\\; \\tfrac12 BD = ${fmt(dist(B, D) / 2, 2)}`,
          tone: "good",
        },
        {
          label: "Angle between the diagonals",
          tex: `${fmt(toDeg(crossing))}^\\circ = \\angle FEH = ${fmt(toDeg(angleAt(F, E, H)))}^\\circ`,
          tone: right ? "good" : "plain",
        },
        { label: "Inner figure", tex: right ? "\\text{rectangle}" : "\\text{parallelogram}", tone: right ? "good" : "plain" },
      ];
    },

    key() {
      const { E, F, G, H } = measure();
      return {
        label: "Midpoint parallelogram over the whole",
        tex: `\\frac{[EFGH]}{[ABCD]} = \\frac{${term("inner", fmt(polygonArea([E, F, G, H])))}}{${term("outer", fmt(polygonArea(Q)))}} = \\tfrac12`,
        tone: "good",
      };
    },
  };
});
