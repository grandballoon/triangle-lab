// The space diagonal of a box, found with the Pythagorean theorem twice. The
// finished figure shows both right triangles: ABC across the floor, and ACG
// standing up on the floor's diagonal.

import { C, tint } from "../draw.ts";
import { fmt } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import { faces, label3, Orbit, p3, polygon3, segment3, type P3 } from "../solid.ts";
import { rightAngle3 } from "../kit/solids.ts";
import game3dDistanceBoxImage from "../../images/game-3d-distance-box.svg";
import rollingPipeOffsetImage from "../../images/rolling-pipe-offset.svg";
import suitcaseTripodDiagonalImage from "../../images/suitcase-tripod-diagonal.svg";

export default lesson((s) => {
  const cam = s.orbit(new Orbit(0.65, 0.4, { x: 0, y: 0.6 }));
  const length = s.slider({ label: "l =", at: { x: -7.6, y: -4.3 }, width: 3.4, min: 1, max: 6, value: 4, step: 0.5 });
  const width = s.slider({ label: "w =", at: { x: -3.2, y: -4.3 }, width: 3.4, min: 1, max: 6, value: 3, step: 0.5 });
  const height = s.slider({ label: "h =", at: { x: 1.2, y: -4.3 }, width: 3.4, min: 1, max: 6, value: 2.5, step: 0.5 });

  return {
    idea: {
      title: "The diagonal of a box",
      text: "The space diagonal $AG$ of an $l \\times w \\times h$ box is found with Pythagoras twice. Across the floor, the shaded right triangle $ABC$ gives the floor diagonal $AC^2 = l^2 + w^2$. The edge $CG$ rises square to the floor, so $ACG$ is a right triangle standing on $AC$, and $AG^2 = AC^2 + h^2 = l^2 + w^2 + h^2$.",
    },
    likes: [
      {
        title: "Hanging bunting across a room",
        text: "Run a string of bunting from a floor corner $A$ of a room to the opposite ceiling corner $G$. Look down from above and the string follows the floor diagonal $AC$, the long way across the rug. Then it also climbs the height $h$, so the string is the hypotenuse of an upright triangle standing on that floor line: Pythagoras twice.",
      },
      {
        title: "Giving directions in two steps",
        text: "Ask the way to a flat and you might hear: across the square, then up three floors. The straight-line distance to the door does not care about the order. Fold the two flat directions into one first, the floor diagonal, and then combine that with the climb, just as $l^2 + w^2$ becomes $AC^2$ before $h^2$ is added.",
      },
    ],
    uses: [
      {
        title: "Packing a tripod in a suitcase",
        text: "A cabin suitcase measuring $55 \\times 40 \\times 20$ cm has no edge long enough for a $70$ cm tripod. Its space diagonal is $\\sqrt{55^2 + 40^2 + 20^2} \\approx 70.9$ cm, though, so a thin tripod laid from one corner to the opposite one just fits.",
        tags: ["travel", "home"],
        image: {
          src: suitcaseTripodDiagonalImage,
          caption: "A cabin suitcase: no edge is long enough for a 70 cm tripod, but the space diagonal of about 70.9 cm just takes it.",
          alt: "A purple wire-frame suitcase on wheels with a folded grey tripod lying along the gold dashed diagonal from a bottom front corner to the opposite top back corner.",
        },
      },
      {
        title: "Distances in a 3D game",
        text: "A game engine stores every object's position as three coordinates. The straight-line distance between two of them is $\\sqrt{\\Delta x^2 + \\Delta y^2 + \\Delta z^2}$, exactly the box diagonal with the differences as $l$, $w$ and $h$. To check whether an enemy is within $10$ metres, engines often skip the square root and compare the sum of squares with $100$.",
        tags: ["game-design"],
        image: {
          src: game3dDistanceBoxImage,
          caption: "Distance in a 3D game: the straight line from player to enemy is the diagonal of a box whose sides are the differences in the three coordinates.",
          alt: "A game screen with a player on the floor and a floating purple monster at opposite corners of a dashed box, joined by a solid gold diagonal and a gold dashed path along three edges.",
        },
      },
      {
        title: "Measuring a rolling offset",
        text: "A rolling offset takes a pipe sideways and upwards at once, round an obstacle. Measured between centre lines, a pipe that must rise $40$ cm, the set, and shift $30$ cm sideways, the roll, has a true offset of $\\sqrt{40^2 + 30^2} = 50$ cm across the end of the box. With $45^\\circ$ fittings it also advances $50$ cm along the run, so the travel piece is the space diagonal $\\sqrt{40^2 + 30^2 + 50^2} \\approx 70.7$ cm. That is the plumber's rule for $45^\\circ$ offsets: travel is the true offset times $1.414$.",
        tags: ["plumbing", "trade-tricks"],
        image: {
          src: rollingPipeOffsetImage,
          caption: "A rolling offset: the travel pipe that climbs and shifts sideways at once is the space diagonal of a box made by the rise, the roll and the run.",
          alt: "A grey pipe coming in low from the left, climbing diagonally through a gold dashed box drawn in perspective, and leaving high on the right into a wall, with orange elbow fittings at both bends and the box edges marked 50, 40 and 30.",
        },
      },
    ],

    draw(g) {
      const l = length.value / 2;
      const w = width.value / 2;
      const h = height.value / 2;
      // Floor ABCD, ceiling EFGH directly above.
      const A = p3(-l, -h, w);
      const B = p3(l, -h, w);
      const Cc = p3(l, -h, -w);
      const D = p3(-l, -h, -w);
      const E = p3(-l, h, w);
      const F = p3(l, h, w);
      const G = p3(l, h, -w);
      const H = p3(-l, h, -w);

      const glass = { fill: tint(g.accent, 0.08), stroke: tint(g.accent, 0.9), width: 2 };
      const quads: P3[][] = [
        [A, B, Cc, D], [E, F, G, H], [A, B, F, E], [B, Cc, G, F], [Cc, D, H, G], [D, A, E, H],
      ];
      faces(g, cam, quads.map((pts) => ({ pts, ...glass })));

      polygon3(g, cam, [A, B, Cc], { fill: tint(C.gold, 0.22), stroke: null });
      rightAngle3(g, cam, B, A, Cc, { color: C.gold });
      polygon3(g, cam, [A, Cc, G], { fill: tint(C.pink, 0.22), stroke: null });
      segment3(g, cam, Cc, G, { color: C.blue, width: 4 });
      rightAngle3(g, cam, Cc, A, G, { color: C.blue });
      segment3(g, cam, A, Cc, { color: C.gold, width: 4, term: "floor" });
      segment3(g, cam, A, G, { color: C.pink, width: 4, term: "space" });

      label3(g, cam, A, "A", { dx: -14, dy: -12 });
      label3(g, cam, B, "B", { dx: 14, dy: -12 });
      label3(g, cam, Cc, "C", { dx: 14, dy: -12 });
      label3(g, cam, G, "G", { dx: 14, dy: 12 });
    },

    readout() {
      const floor = Math.hypot(length.value, width.value);
      return [{ label: "Floor diagonal", tex: `AC = \\sqrt{l^2 + w^2} = ${term("floor", fmt(floor, 2))}` }];
    },

    key() {
      const diagonal = Math.hypot(length.value, width.value, height.value);
      return { label: "Space diagonal", tex: `AG = \\sqrt{l^2 + w^2 + h^2} = ${term("space", fmt(diagonal, 2))}` };
    },
  };
});
