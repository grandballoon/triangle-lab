// The distance formula. The segment between two points is the hypotenuse of a
// right triangle whose legs follow the grid — the difference of the x's and
// the difference of the y's — so the Pythagorean theorem gives its length.
// The finished figure draws that triangle under the segment, and the key
// number is the distance d.

import { dist, fmt } from "../geo.ts";
import { keepApart, num, pair, par, plane, riseRun, settle, snapping } from "../kit/coordinates.ts";
import { lesson, term } from "../scene.ts";
import gameMonsterDistanceImage from "../../images/game-monster-distance.svg";
import tvDiagonalImage from "../../images/tv-diagonal.svg";

export default lesson((s) => {
  const snap = s.toggle("Snap to grid", true);
  const A = s.point(-4, -2, { label: "A" });
  const B = s.point(4, 4, { label: "B" });
  keepApart(A, B, snapping(snap));

  return {
    idea: {
      title: "The distance formula",
      text: "The segment $AB$ is the hypotenuse of a right triangle whose legs run along the grid: the blue leg across, $x_2 - x_1$, and the pink leg up, $y_2 - y_1$. The Pythagorean theorem then gives its length, $d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$. Squaring wipes out the signs, so it does not matter which point comes first, and when the points line up level or upright the formula returns the plain difference.",
    },

    likes: [
      {
        title: "Cutting across the park",
        text: "Walk 3 blocks east and 4 blocks north along the streets and you have walked 7 blocks. Cut straight across the park instead and it is only 5. The streets are the legs of the right triangle and your shortcut is the hypotenuse, so $\\sqrt{3^2 + 4^2} = 5$.",
      },
      {
        title: "Going there and coming back",
        text: "The walk home is as long as the walk out, even though every step goes the other way. In the formula, swapping the points makes both differences negative, but squaring them gives the same numbers, so the distance comes out the same.",
      },
    ],
    uses: [
      {
        title: "Measuring a television",
        text: "Screens are sold by their diagonal. A screen 120 cm wide and 67.5 cm tall measures $\\sqrt{120^2 + 67.5^2} \\approx 137.7$ cm corner to corner, which is about 54 inches, the size on the box.",
        tags: ["light", "home"],
        image: {
          src: tvDiagonalImage,
          caption: "A television is sold by its diagonal, the distance from corner to corner found from its width and height.",
          alt: "A television on a stand with a dashed gold right triangle across its screen, the diagonal marked 55.",
        },
      },
      {
        title: "Is the enemy in range?",
        text: "A video game checks distances all the time: is the player close enough to open a door, or within reach of an enemy? With the player at $(3, 4)$ and an enemy at $(0, 0)$ with reach 6, it compares $3^2 + 4^2 = 25$ with $6^2 = 36$. Comparing the squares skips the square root, which saves time when the game does it thousands of times a second.",
        tags: ["game-design"],
        image: {
          src: gameMonsterDistanceImage,
          caption: "A game checks whether an enemy is in reach by comparing the squared distance, 3² + 4² = 25, with the reach squared.",
          alt: "A player and a purple monster on a game grid joined by a dashed gold right triangle with sides 3, 4 and 5.",
        },
      },
    ],

    draw(g) {
      settle(A, B);
      const dx = B.x - A.x;
      const dy = B.y - A.y;
      const rightward = dx >= 0;

      plane(g);
      riseRun(g, A, B, {
        run: `x₂ − x₁ = ${num(dx, 2)}`,
        rise: `y₂ − y₁ = ${num(dy, 2)}`,
      });
      g.segment(A, B, { color: g.accent, width: 4 });

      // The length caption sits on the far side of AB from the triangle.
      const side = dx * dy >= 0 ? 1 : -1;
      g.along(A, B, `d = ${num(dist(A, B), 2)}`, { color: g.accent, size: 16, bold: true, offset: 22 * side, term: "d" });

      g.label(A, pair(A, 2), { dx: rightward ? -18 : 18, dy: -20, align: rightward ? "right" : "left", size: 13 });
      g.label(B, pair(B, 2), { dx: rightward ? 18 : -18, dy: -20, align: rightward ? "left" : "right", size: 13 });
    },

    readout() {
      const dx = B.x - A.x;
      const dy = B.y - A.y;
      return [
        { label: "Across", tex: `x_2 - x_1 = ${fmt(B.x, 2)} - ${par(A.x, 2)} = ${fmt(dx, 2)}` },
        { label: "Up", tex: `y_2 - y_1 = ${fmt(B.y, 2)} - ${par(A.y, 2)} = ${fmt(dy, 2)}` },
        { label: "Pythagorean theorem", tex: `d^2 = ${par(dx, 2)}^2 + ${par(dy, 2)}^2 = ${fmt(dx * dx + dy * dy, 2)}` },
      ];
    },

    key() {
      const dx = B.x - A.x;
      const dy = B.y - A.y;
      return { label: "Distance from A to B", tex: `d = \\sqrt{${fmt(dx * dx + dy * dy, 2)}} = ${term("d", fmt(Math.hypot(dx, dy), 2))}` };
    },
  };
});
