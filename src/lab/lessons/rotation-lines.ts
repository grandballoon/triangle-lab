// A rotation keeps straight lines straight. A segment AB turns about O
// through θ (set by dragging A′ round its circle), and P is any point on it.
// The finished figure shows the proof at once: two pairs of SAS-congruent
// triangles share the vertex O, so the angles at P′ match those at P, and
// those make a straight angle.

import { C, tint } from "../draw.ts";
import { angleAt, angleOf, clamp, dist, dot, fmt, inBox, lerp, rotateAbout, sub, TAU, toDeg, toRad, wrapAngle, type Vec } from "../geo.ts";
import { guard } from "../kit/coordinates.ts";
import { IMAGE, ORIGINAL } from "../kit/transformations.ts";
import { lesson, term } from "../scene.ts";
import rotateLineEditorImage from "../../images/rotate-line-editor.svg";

const NEAR = C.gold; // the triangles on A's side of P, and the angle ∠OPA
const FAR = C.pink; // the triangles on B's side of P, and the angle ∠OPB
const START_ANGLE = toRad(70);
/** Below this the turn is too small to mark. */
const SMALL_ANGLE = toRad(1);
/** A and B keep at least this far apart, so P always has room on AB. */
const GAP = 2;

/** An angle wrapped into (−π, π]: positive counter-clockwise. */
function signedAngle(a: number): number {
  const w = wrapAngle(a);
  return w > Math.PI ? w - TAU : w;
}

/** A degree value in a formula, linked to the figure's marks for `id`. */
const deg = (id: string, radians: number): string => term(id, `${fmt(toDeg(radians), 1)}^\\circ`);

export default lesson((s) => {
  // The centre keeps to the left of the segment, so no endpoint can sit on it.
  const O = s.point(-1.5, -2.5, { label: "O", constrain: inBox(-7, 0, -4.3, 3) });
  const SIDE = inBox(1, 7.5, -4.3, 3.5);
  const A = s.point(2, -3.5, { label: "A", color: ORIGINAL });
  const B = s.point(4.5, -0.5, { label: "B", color: ORIGINAL });
  guard(A, SIDE, (q) => dist(q, B) >= GAP);
  guard(B, SIDE, (q) => dist(q, A) >= GAP);

  // A′ rides the circle through A about O; where it sits on it is the angle.
  let theta = START_ANGLE;
  const start = rotateAbout(A, O, theta);
  const turned = s.point(start.x, start.y, {
    label: "A′",
    color: IMAGE,
    constrain: (p) => {
      theta = signedAngle(angleOf(sub(p, O)) - angleOf(sub(A, O)));
      return rotateAbout(A, O, theta);
    },
  });

  // P rides AB, strictly between its ends.
  let along = 0.45;
  const P = s.point(0, 0, {
    label: "P",
    color: C.ink,
    constrain: (p) => {
      const ab = sub(B, A);
      along = clamp(dot(sub(p, A), ab) / dot(ab, ab), 0.25, 0.75);
      return lerp(A, B, along);
    },
  });

  const turn = (p: Vec): Vec => rotateAbout(p, O, theta);
  /** The angle a point sweeps at the centre, as an arc's two ends. */
  const sweep = (p: Vec): [number, number] => {
    const from = angleOf(sub(p, O));
    return theta >= 0 ? [from, from + theta] : [from + theta, from];
  };

  return {
    idea: {
      title: "Rotations keep lines straight",
      text: "Segment $AB$ turns about $O$ through $\\theta$, and $P$ is any point on it. Both arms of $\\angle AOP$ turn by $\\theta$, so $\\angle A'OP' = \\angle AOP$, and with $OA' = OA$ and $OP' = OP$ the gold triangles are congruent by SAS; the pink triangles on the $B$ side are congruent the same way. So the gold angles at $P$ and $P'$ match, and so do the pink ones. At $P$ they make a straight line, $180^\\circ$, so they do at $P'$ too: $A'$, $P'$ and $B'$ lie on one line.",
    },
    likes: [
      {
        title: "A gate swinging on its hinge",
        text: "The top rail of a garden gate is straight when the gate is shut and still straight when it swings open. Every point along the rail turns through the same angle about the hinge and keeps its distance from it, so no point of the rail can fall out of line with the others.",
      },
    ],
    uses: [
      {
        title: "Turning a line in drawing software",
        text: "To rotate a straight line, a drawing program or a game engine turns only its two endpoints and draws a fresh straight segment between them, never touching the points in between. That shortcut is safe because a rotation sends every point between $A$ and $B$ onto the segment between $A'$ and $B'$.",
        tags: ["computing", "game-design"],
        image: {
          src: rotateLineEditorImage,
          caption: "The program turns just the endpoints A and B about the centre and draws a straight segment between their images.",
          alt: "A drawing program window with a grey segment AB, its gold rotated copy A′B′ with square handles at the ends, dashed gold arcs from A to A′ and B to B′ about a centre point, and a mouse pointer.",
        },
      },
    ],

    draw(g) {
      turned.set(turn(A));
      P.set(lerp(A, B, along));
      const A2 = turn(A);
      const B2 = turn(B);
      const Q = turn(P);

      const wedge = (a: Vec, b: Vec, color: string): void => g.polygon([O, a, b], { fill: tint(color, 0.2), stroke: null });
      wedge(A, P, NEAR);
      wedge(A2, Q, NEAR);
      wedge(B, P, FAR);
      wedge(B2, Q, FAR);

      // Equal spokes from the centre to each point and its image.
      for (const [p, q, ticks] of [
        [A, A2, 1],
        [P, Q, 3],
        [B, B2, 2],
      ] as const) {
        g.segment(O, p, { color: ORIGINAL, width: 2 });
        g.segment(O, q, { color: IMAGE, width: 2 });
        g.ticks(O, p, ticks, { color: ORIGINAL });
        g.ticks(O, q, ticks, { color: IMAGE });
      }

      if (Math.abs(theta) > SMALL_ANGLE) {
        g.arc(O, dist(O, A), ...sweep(A), { color: C.dim, width: 1.5, dash: [4, 5] });
        g.angleMark(O, ...sweep(A), { color: g.accent, fill: true, r: 30, label: `θ = ${fmt(toDeg(theta), 0)}°`, square: false });
      }
      g.angle(A, O, P, { color: C.green, arcs: 2, r: 52 });
      g.angle(A2, O, Q, { color: C.green, arcs: 2, r: 52 });

      g.segment(A, B, { color: ORIGINAL, width: 4 });
      g.segment(A2, B2, { color: IMAGE, width: 4 });
      g.point(B2, { color: IMAGE, label: "B′" });

      g.angle(O, P, A, { color: NEAR, fill: true, r: 22, term: "near" });
      g.angle(O, Q, A2, { color: NEAR, fill: true, r: 22, term: "near" });
      g.angle(O, P, B, { color: FAR, fill: true, arcs: 2, r: 22, term: "far" });
      g.angle(O, Q, B2, { color: FAR, fill: true, arcs: 2, r: 22, term: "far" });
      g.point(Q, { color: C.ink, label: "P′" });
    },

    readout() {
      const p = lerp(A, B, along);
      const q = turn(p);
      return [
        {
          label: "Angles at the centre",
          tex: `\\angle AOP = ${fmt(toDeg(angleAt(A, O, p)), 1)}^\\circ, \\quad \\angle A'OP' = ${fmt(toDeg(angleAt(turn(A), O, q)), 1)}^\\circ`,
          tone: "good",
        },
        {
          label: "Sides around them",
          tex: `OP = ${fmt(dist(O, p), 2)}, \\quad OP' = ${fmt(dist(O, q), 2)}`,
          tone: "good",
        },
        {
          label: "A straight line at P",
          tex: `\\angle OPA + \\angle OPB = ${deg("near", angleAt(O, p, A))} + ${deg("far", angleAt(O, p, B))} = ${fmt(toDeg(angleAt(O, p, A) + angleAt(O, p, B)), 1)}^\\circ`,
        },
      ];
    },

    key() {
      const q = turn(lerp(A, B, along));
      const near = angleAt(O, q, turn(A));
      const far = angleAt(O, q, turn(B));
      return {
        label: "A straight line at P′",
        tex: `\\angle OP'A' + \\angle OP'B' = ${deg("near", near)} + ${deg("far", far)} = ${fmt(toDeg(near + far), 1)}^\\circ`,
        tone: "good",
      };
    },
  };
});
