// The shortest path from A to a line and on to B, with A and B on the same
// side. Reflecting B in the line turns every such path into a path from A to
// the mirror image B′ of the same length, and the shortest of those is the
// straight segment — which meets the line at equal angles. The finished figure
// shows the reflection, the straight segment AB′ and the shortest path through
// P*, beside the reader's own path through P for comparison.

import { C } from "../draw.ts";
import { angleAt, dist, fmt, inBox, lineLine, onSegment, project, reflect, toDeg, vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import mirrorHalfHeightImage from "../../images/mirror-half-height.svg";
import poolBankShotImage from "../../images/pool-bank-shot.svg";

const LINE_Y = -0.6;
const WEST = vec(-7.6, LINE_Y);
const EAST = vec(7.6, LINE_Y);
// A and B stay strictly above the line, low enough that B′ stays on the stage.
const above = inBox(-7, 7, LINE_Y + 0.6, LINE_Y + 3.8);

const EQUAL_DEG = 0.5;
const OUTGOING = C.blue;
const BEST = C.green;

export default lesson((s) => {
  const A = s.point(-5, 1.4, { label: "A", constrain: above });
  const B = s.point(4.2, 2.6, { label: "B", constrain: above });
  const P = s.point(1.8, LINE_Y, { label: "P", constrain: onSegment(vec(-7, LINE_Y), vec(7, LINE_Y)) });

  const image = () => reflect(B, WEST, EAST);
  // A and B′ lie on opposite sides of the line, so segment AB′ always crosses it.
  const best = () => lineLine(A, image(), WEST, EAST) ?? project(A, WEST, EAST);
  s.button("Jump to the best point", () => P.set(best()));

  return {
    idea: {
      title: "The shortest detour",
      text: "The line is the perpendicular bisector of $BB'$, so every point $P$ on it is equally far from $B$ and its mirror image $B'$, and each trip $AP + PB$ is as long as $AP + PB'$. By the triangle inequality that is at least $AB'$, with equality only where segment $AB'$ crosses the line, at $P^*$. So the shortest trip from $A$ to the line and on to $B$ touches at $P^*$, has length $AB'$, and arrives and leaves at equal angles, like light off a mirror: the green angles match.",
    },

    likes: [
      {
        title: "Fetching water on the way to a friend's",
        text: "You walk from home at $A$ to the river, fill a bucket, then carry on to a friend's house at $B$. Imagine your friend's house mirrored across the river to $B'$: every route to $B$ is exactly as long as the matching route to $B'$. The shortest way to $B'$ is a straight line, so aim for $B'$ and stop at the river where that line meets it.",
      },
      {
        title: "A tree reflected in a puddle",
        text: "When you see a tree in a puddle, the light travels from the tree down to the water and up to your eye. The tree seems to stand upside down below the ground, at its mirror image, and the light reaches you as if along a straight line from that image. That is the lesson's trick: replace $B$ by $B'$ and the bent path becomes straight, meeting the mirror at equal angles.",
      },
    ],
    uses: [
      {
        title: "How tall a mirror you need",
        text: "To see yourself head to toe in a wall mirror, the mirror needs to be only half your height. Light from your feet bounces off the mirror at the point level with halfway between your feet and eyes, and light from the top of your head at halfway between your eyes and the top. For someone $1.70$ m tall, an $85$ cm mirror, hung at the right height, is enough, wherever they stand.",
        tags: ["light", "home"],
        image: {
          src: mirrorHalfHeightImage,
          caption: "A wall mirror only half your height shows you head to toe: light from your head and feet reflects at points halfway up to your eyes and halfway down.",
          alt: "A person facing a short wall mirror, with dashed gold light paths from the top of the head and from the feet bouncing off the mirror's top and bottom edges into the eye, and gold bars comparing the person's height with the mirror's.",
        },
      },
      {
        title: "Bank shots in pool",
        text: "To hit a ball off the cushion into a pocket, players aim at the pocket's mirror image on the far side of the cushion. The straight line to that image crosses the cushion at the right spot to bounce off, because the ball leaves at the same angle it arrives. Spin and a soft cushion change this a little in practice.",
        tags: ["sport"],
        image: {
          src: poolBankShotImage,
          caption: "A bank shot in pool: aim at the pocket's mirror image beyond the cushion, and the ball bounces off the cushion at the right spot to drop in.",
          alt: "A pool table seen from above: a dashed gold path from the white ball to the top cushion and down into a corner pocket, with the line continued past the cushion to a dashed ghost pocket reflected above the table.",
        },
      },
    ],

    draw(g) {
      const Bi = image();
      const best_ = best();
      const foot = project(B, WEST, EAST);

      g.segment(WEST, EAST, { color: C.ink, width: 4 });

      g.segment(B, Bi, { color: C.dim, width: 2, dash: [5, 5] });
      g.angle(B, foot, EAST, { color: C.dim, r: 16, width: 2 });
      g.ticks(B, foot, 2, { color: C.dim });
      g.ticks(foot, Bi, 2, { color: C.dim });
      g.segment(P, Bi, { color: OUTGOING, width: 2.5, dash: [8, 6] });
      g.ticks(P, B, 1, { color: OUTGOING });
      g.ticks(P, Bi, 1, { color: OUTGOING });
      g.point(Bi, { label: "B′", color: OUTGOING });

      g.segment(best_, Bi, { color: BEST, width: 2.5, dash: [3, 5] });
      g.path([A, best_, B], { color: BEST, width: 2.5, term: "best" });
      g.angle(A, best_, WEST, { color: BEST, fill: true, r: 40, arcs: 2, label: true });
      g.angle(Bi, best_, EAST, { color: BEST, fill: true, r: 40, arcs: 2 });
      g.angle(B, best_, EAST, { color: BEST, fill: true, r: 40, arcs: 2, label: true });
      g.point(best_, { color: BEST, r: 6 });
      g.label(best_, "P*", { color: BEST, dx: -14, dy: -16 });

      g.segment(A, P, { color: g.accent, term: "yours" });
      g.segment(P, B, { color: g.accent, term: "yours" });
    },

    readout() {
      const Bi = image();
      const ap = dist(A, P);
      const pb = dist(P, B);
      const shortest = dist(A, Bi);
      const extra = ap + pb - shortest;
      const star = best();
      const in_ = toDeg(angleAt(A, star, WEST));
      const out = toDeg(angleAt(B, star, EAST));
      return [
        { label: "The path through $P$", tex: `AP + PB = ${fmt(ap, 2)} + ${fmt(pb, 2)} = ${term("yours", fmt(ap + pb, 2))}` },
        { label: "Reflection keeps length", tex: `PB = ${fmt(pb, 2)},\\quad PB' = ${fmt(dist(P, Bi), 2)}`, tone: "good" },
        {
          label: "Extra distance",
          tex: `AP + PB - AB' = ${fmt(extra, 2)}`,
          tone: extra < 0.005 ? "good" : "plain",
        },
        {
          label: "Angles with the line at $P^*$",
          tex: `${fmt(in_)}^\\circ \\text{ in},\\quad ${fmt(out)}^\\circ \\text{ out}`,
          tone: Math.abs(in_ - out) < EQUAL_DEG ? "good" : "plain",
        },
      ];
    },

    key() {
      return { label: "The shortest trip", tex: `AP^* + P^*B = AB' = ${term("best", fmt(dist(A, image()), 2))}` };
    },
  };
});
