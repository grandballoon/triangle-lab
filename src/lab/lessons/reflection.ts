// A reflection flips the plane over a mirror line: the mirror is the
// perpendicular bisector of the segment from each point to its image. The
// learner drags the two ends of the mirror and the triangle. The finished
// figure marks each vertex's jump to its image, cut in half at a right angle
// by the mirror, and spins both triangles to show the orientation reversed.

import { C } from "../draw.ts";
import { angleAt, dist, distToLine, fmt, inBox, project, reflect, toDeg, vec, type Vec } from "../geo.ts";
import {
  drawFigure,
  drawImage,
  IMAGE,
  mapTriple,
  ORIGINAL,
  spin,
  testTriangle,
  turnTex,
  type Triple,
} from "../kit/transformations.ts";
import { lesson } from "../scene.ts";
import ambulanceMirrorWritingImage from "../../images/ambulance-mirror-writing.svg";
import fabricCutOnFoldImage from "../../images/fabric-cut-on-fold.svg";
import knittedHorseshoeCableImage from "../../images/knitted-horseshoe-cable.svg";
import snookerCushionBankImage from "../../images/snooker-cushion-bank.svg";
import spriteMirrorFlipImage from "../../images/sprite-mirror-flip.svg";

/** Closer to the mirror than this, a point is treated as lying on it. */
const ON_MIRROR = 0.05;

export default lesson((s) => {
  // One end stays above the figure and one below, so the mirror never collapses.
  const M = s.point(1, 4.2, { constrain: inBox(-2.5, 4, 2.6, 4.5) });
  const N = s.point(0, -4.2, { constrain: inBox(-2.5, 4, -4.5, -2.6) });
  const [A, B, K] = testTriangle(s, [vec(-5.5, -2), vec(-2, -1), vec(-4, 2)], inBox(-7, 3, -4, 4));

  const flip = (p: Vec): Vec => reflect(p, M, N);
  const original = (): Triple => [A, B, K];

  return {
    idea: {
      title: "A flip over a mirror",
      text: "A reflection flips the plane over the mirror line, as if folding along it. Each dashed jump from a point to its image crosses the mirror at a right angle and is cut in half there, as the ticks show: the mirror is the perpendicular bisector of every jump, and a point on the mirror stays put. The image is congruent, but $A \\to B \\to C$ and $A' \\to B' \\to C'$ turn opposite ways round, as the arrows show: a reflection reverses orientation.",
    },
    likes: [
      {
        title: "Making a folded paint blot",
        text: "Dab paint on one half of a sheet, fold it along the crease and press: the blot prints on the other half. The crease is the mirror. Each blot and its print sit at equal distances on either side of the crease, joined by a line square to it, and paint that was already on the crease stays exactly where it was. The print is the blot turned over, so writing done this way comes out backwards.",
      },
      {
        title: "Looking in a mirror",
        text: "Your reflection stands as far behind the glass as you stand in front of it, straight across from you, so the glass is the perpendicular bisector of the line from you to your image. Touch the glass and your fingertip meets its reflection, because a point on the mirror is its own image. Raise your right hand and the person in the glass raises the hand on the same side, which would be their left: the reflection has reversed orientation.",
      },
    ],
    uses: [
      {
        title: "Writing on an ambulance",
        text: "The word AMBULANCE is often painted on the front of the vehicle in mirror writing. A driver ahead sees it in their rear-view mirror, which reflects it a second time and turns it the right way round, so they can read it at a glance and pull over.",
        tags: ["travel", "light"],
        image: {
          src: ambulanceMirrorWritingImage,
          caption: "An ambulance: the word on its front is painted in mirror writing, so a rear-view mirror reflects it back the right way round.",
          alt: "The front of an ambulance with AMBULANCE written backwards, a gold dashed mirror line, and a rear-view mirror showing the word the right way round.",
        },
      },
      {
        title: "Banking a ball off a cushion",
        text: "In snooker and pool, to bounce the cue ball off a cushion onto a target, players aim at the target's reflection in the cushion. The straight line to that reflection crosses the cushion at the bounce point, and since the real path and its reflection meet the cushion at equal angles, the ball comes off the cushion heading straight for the real target.",
        tags: ["sport"],
        image: {
          src: snookerCushionBankImage,
          caption: "Banking a snooker ball: aim at the target's reflection in the cushion, and the ball bounces off at equal angles straight to the real target.",
          alt: "A green table with a cue, a white cue ball and a red target ball; a gold dashed path bounces off the cushion, its straight continuation running to a gold dashed reflected ball beyond the cushion, with equal angles marked.",
        },
      },
      {
        title: "Cutting on the fold",
        text: "Sewing patterns for symmetric pieces, like the back of a shirt, give only half the shape and say place on fold. You fold the fabric, line the pattern's straight edge up with the fold and cut through both layers at once. Unfolded, the second half is the reflection of the first in the fold, so the two sides match exactly.",
        tags: ["fiber-arts", "trade-tricks"],
        image: {
          src: fabricCutOnFoldImage,
          caption: "Cutting on the fold: the pattern gives half a shirt back, and unfolded the second half is its reflection in the fold, so both sides match.",
          alt: "A half shirt-back paper pattern pinned to folded purple fabric against the fold, with a gold fold line and the reflected other half outlined in gold dashes.",
        },
      },
      {
        title: "Mirror-image cables in knitting",
        text: "A knitted cable crosses stitches over one another. Holding two stitches at the front of the work while knitting the next two makes the cross lean left; holding them at the back makes it lean right. A horseshoe cable sets a cross of each kind side by side, so the right half of the pattern is the reflection of the left half in the line down its middle.",
        tags: ["fiber-arts"],
        image: {
          src: knittedHorseshoeCableImage,
          caption: "A horseshoe cable: a left-leaning cross beside a right-leaning one, each half the mirror image of the other.",
          alt: "A purple knitted cable panel with two pairs of crossing strands, the left pair leaning one way and the right pair the other, either side of a gold dashed vertical mirror line, with a ball of yarn and a knitting needle beside it.",
        },
      },
      {
        title: "Flipping a sprite to face the other way",
        text: "Games often store a character drawn facing one way and flip it to face the other, reflecting it in the vertical line through its middle. In a sprite $16$ pixels wide, with columns numbered $0$ to $15$, the pixel in column $x$ moves to column $15 - x$: column $3$ goes to column $12$, and the mirror falls between columns $7$ and $8$. The NES games console could flip any sprite this way with a single bit, which saved storing a second picture.",
        tags: ["game-design"],
        image: {
          src: spriteMirrorFlipImage,
          caption: "Flipping a game sprite: the character facing left is the reflection of the one facing right in a vertical mirror line.",
          alt: "A game screen with two green pixel-art birds facing each other on the grass, one the mirror image of the other in a gold dashed vertical line between them.",
        },
      },
    ],

    draw(g) {
      const src = original();
      const img = mapTriple(src, flip);
      const feet = mapTriple(src, (p) => project(p, M, N));

      g.line(M, N, { color: g.accent, width: 3 });
      g.label(M, "mirror", { color: g.accent, dx: 46, dy: 4, size: 14 });

      drawFigure(g, src, ORIGINAL);
      drawImage(g, img);

      src.forEach((p, i) => {
        if (dist(p, feet[i]) < ON_MIRROR) return;
        g.segment(p, img[i], { color: C.dim, width: 2, dash: [5, 5] });
        g.ticks(p, feet[i], i + 1);
        g.ticks(feet[i], img[i], i + 1);
        // Measure the right angle against whichever end of the mirror is farther off.
        const end = dist(feet[i], M) > dist(feet[i], N) ? M : N;
        g.angle(p, feet[i], end, { color: C.ink, r: 16 });
      });
      spin(g, src, ORIGINAL);
      spin(g, img, IMAGE);
    },

    readout() {
      const src = original();
      const img = mapTriple(src, flip);
      const foot = project(A, M, N);
      const onMirror = dist(A, foot) < ON_MIRROR;
      return [
        {
          label: "Distance to the mirror",
          tex: `A:\\ ${fmt(distToLine(A, M, N), 2)} \\qquad A':\\ ${fmt(distToLine(img[0], M, N), 2)}`,
          tone: "good",
        },
        onMirror
          ? { label: "$A$ is on the mirror", tex: "A' = A", tone: "good" }
          : {
              label: "Angle between $AA'$ and the mirror",
              tex: `${fmt(toDeg(angleAt(A, foot, dist(foot, M) > dist(foot, N) ? M : N)), 0)}^\\circ`,
              tone: "good",
            },
        {
          label: "A side and its image",
          tex: `AB = ${fmt(dist(A, B), 2)}, \\quad A'B' = ${fmt(dist(img[0], img[1]), 2)}`,
          tone: "good",
        },
        { label: "Orientation", tex: `ABC\\ ${turnTex(src)} \\qquad A'B'C'\\ ${turnTex(img)}`, tone: "plain" },
      ];
    },
  };
});
