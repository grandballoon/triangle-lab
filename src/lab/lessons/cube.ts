// The diagonals of a cube of edge s. The finished figure shows both right
// triangles at once: ABC across the floor, whose hypotenuse is the face
// diagonal AC = s√2, and ACG standing up on it, whose hypotenuse is the space
// diagonal AG = s√3.

import { C, tint } from "../draw.ts";
import { fmt } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import { dist3, faces, label3, Orbit, p3, polygon3, segment3 } from "../solid.ts";
import { glass, rightAngle3 } from "../kit/solids.ts";
import umbrellaCubeBoxImage from "../../images/umbrella-cube-box.svg";

const FACE_DIAGONAL = C.gold;
const SPACE_DIAGONAL = C.pink;
const EDGE = C.blue;

export default lesson((s) => {
  const cam = s.orbit(new Orbit(0.62, 0.38, { x: 0, y: 0.6 }));
  const side = s.slider({ label: "s =", at: { x: -7.6, y: -4.3 }, width: 3.4, min: 2, max: 4.4, value: 3.6, step: 0.2 });

  // Floor ABCD, ceiling EFGH directly above.
  const corners = () => {
    const k = side.value / 2;
    return {
      A: p3(-k, -k, k),
      B: p3(k, -k, k),
      Cc: p3(k, -k, -k),
      D: p3(-k, -k, -k),
      E: p3(-k, k, k),
      F: p3(k, k, k),
      G: p3(k, k, -k),
      H: p3(-k, k, -k),
    };
  };

  return {
    idea: {
      title: "The diagonals of a cube",
      text: "A cube of edge $s$ has two kinds of diagonal. Across a face, $AC$ is the hypotenuse of the right triangle $ABC$ with legs $s$, so $AC = s\\sqrt2$. Through the middle, the edge $CG$ stands square to the floor and so to $AC$, which makes $ACG$ a right triangle too: $AG^2 = 2s^2 + s^2$, and the space diagonal is $AG = s\\sqrt3$.",
    },
    likes: [
      {
        title: "A fly crossing a room",
        text: "A fly in a cube-shaped room goes from a floor corner $A$ to the opposite ceiling corner $G$. Its shadow on the floor runs along the floor diagonal, $s\\sqrt2$, and the fly also has to rise the height $s$. The flight path is the hypotenuse of the upright triangle standing on that shadow, $s\\sqrt3$.",
      },
    ],
    uses: [
      {
        title: "Will it fit in the box?",
        text: "The longest straight thing that fits in a box runs along the space diagonal. A cube-shaped box with $50$ cm edges is too short for an $80$ cm umbrella along any edge, and even across a face ($50\\sqrt2 \\approx 70.7$ cm). But from corner to opposite corner it has $50\\sqrt3 \\approx 86.6$ cm, so the umbrella fits.",
        tags: ["home", "travel"],
        image: {
          src: umbrellaCubeBoxImage,
          caption: "An umbrella in a cube-shaped box: too long for any 50 cm edge, it fits along the space diagonal of about 87 cm.",
          alt: "A wire-frame cube with edges marked 50 and a closed red umbrella lying along the gold dashed diagonal from one corner to the opposite one, marked 87.",
        },
      },
    ],

    draw(g) {
      const { A, B, Cc, D, E, F, G, H } = corners();
      faces(
        g,
        cam,
        [[A, B, Cc, D], [E, F, G, H], [A, B, F, E], [B, Cc, G, F], [Cc, D, H, G], [D, A, E, H]].map((pts) => ({
          pts,
          ...glass(g.accent),
        })),
      );

      polygon3(g, cam, [A, B, Cc], { fill: tint(FACE_DIAGONAL, 0.2), stroke: null });
      rightAngle3(g, cam, B, A, Cc, { color: FACE_DIAGONAL });
      polygon3(g, cam, [A, Cc, G], { fill: tint(SPACE_DIAGONAL, 0.2), stroke: null });
      segment3(g, cam, Cc, G, { color: EDGE, width: 4 });
      rightAngle3(g, cam, Cc, A, G, { color: EDGE });
      segment3(g, cam, A, Cc, { color: FACE_DIAGONAL, width: 4, term: "face" });
      segment3(g, cam, A, G, { color: SPACE_DIAGONAL, width: 4, term: "space" });

      label3(g, cam, A, "A", { dx: -14, dy: -12 });
      label3(g, cam, B, "B", { dx: 14, dy: -12 });
      label3(g, cam, Cc, "C", { dx: 14, dy: -12 });
      label3(g, cam, G, "G", { dx: 14, dy: 12 });
    },

    readout() {
      const { A, Cc } = corners();
      return [{ label: "Face diagonal", tex: `AC = s\\sqrt2 = ${term("face", fmt(dist3(A, Cc), 2))}` }];
    },

    key() {
      const { A, G } = corners();
      return { label: "Space diagonal", tex: `AG = s\\sqrt3 = ${term("space", fmt(dist3(A, G), 2))}` };
    },
  };
});
