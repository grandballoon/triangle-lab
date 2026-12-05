// The equation of a circle. A circle is every point at distance R from its
// centre (p, q), so the distance formula turns it into
// (x − p)² + (y − q)² = R². The finished figure draws the legs x − p and
// y − q that make the radius a hypotenuse, and a test point whose left side
// falls short of, matches or exceeds R². The general form and completing the
// square to read it are the next lesson, circle-general-form.

import { C, tint } from "../draw.ts";
import { both, dist, fmt, inBox, inRing, snapToGrid } from "../geo.ts";
import { lattice, num, pair, par, plane, riseRun, settle, texPoint, texShiftSquared } from "../kit/coordinates.ts";
import { lesson } from "../scene.ts";
import phoneTwoMastsImage from "../../images/phone-two-masts.svg";
import takeawayDeliveryZoneImage from "../../images/takeaway-delivery-zone.svg";

const RADIUS = C.gold;
// With the centre this near the middle and R at most MAX_R, the whole circle
// stays on the stage.
const MAX_R = 3;
const CENTRE_BOX = both(snapToGrid(1), inBox(-4, 4, -1, 1));

type Place = "inside" | "on" | "outside";
const PLACE: Record<Place, { color: string; sign: string; text: string }> = {
  inside: { color: C.blue, sign: "<", text: "inside" },
  on: { color: C.green, sign: "=", text: "on the circle" },
  outside: { color: C.orange, sign: ">", text: "outside" },
};

export default lesson((s) => {
  const O = s.point(-2, 0, { label: "O", constrain: CENTRE_BOX });
  // On the lattice wherever that keeps 1 ≤ R ≤ MAX_R, else on the nearer limit.
  const rim = s.point(1, 0, {
    label: "(x, y)",
    color: RADIUS,
    constrain: both(snapToGrid(1), inRing(() => O, 1, MAX_R)),
  });
  const T = s.point(2, 2, { label: "T", color: C.ink, constrain: lattice });

  let lastO = { x: O.x, y: O.y };

  const radiusSquared = (): number => dist(O, rim) ** 2;
  const leftSide = (): number => (T.x - O.x) ** 2 + (T.y - O.y) ** 2;
  function place(): Place {
    const excess = leftSide() - radiusSquared();
    return Math.abs(excess) < 1e-6 ? "on" : excess < 0 ? "inside" : "outside";
  }

  return {
    idea: {
      title: "The equation of a circle",
      text: "A circle is every point at one distance $R$ from its centre $O = (p, q)$. A point $(x, y)$ on it is across $x - p$ and up $y - q$ from $O$, the legs of a right triangle with the radius as hypotenuse, so the distance formula makes the circle $(x - p)^2 + (y - q)^2 = R^2$. For the test point $T$ the left side is its squared distance from $O$: less than $R^2$ inside, equal on the circle, greater outside.",
    },

    likes: [
      {
        title: "A dog on a lead",
        text: "Tie a dog to a post with a 3 m lead. The spots it can reach at full stretch form a circle round the post. Any spot nearer than 3 m it can reach with the lead slack, any further it cannot: that is the test of comparing $(x - p)^2 + (y - q)^2$ with $R^2$.",
      },
      {
        title: "Marking out a round flowerbed",
        text: "Push a stake into the lawn, tie on a string, and walk round with the string tight to mark a circle. Every point you mark is as many steps across from the stake, $x - p$, and as many up, $y - q$, as fit a hypotenuse the length of the string. Pythagoras turns that into $(x - p)^2 + (y - q)^2 = R^2$.",
      },
    ],
    uses: [
      {
        title: "Finding a phone from two masts",
        text: "If a phone is 5 km from a mast at $(0, 0)$, it lies on $x^2 + y^2 = 25$; if it is also 5 km from a mast at $(8, 0)$, it lies on $(x - 8)^2 + y^2 = 25$. Subtracting the equations leaves $x = 4$, so $y = \\pm 3$, and a third mast settles which. GPS works on the same idea, with spheres round satellites.",
        tags: ["computing", "navigation"],
        image: {
          src: phoneTwoMastsImage,
          caption: "Finding a phone from two masts: it lies on a circle round each mast, so it is where the two circles cross.",
          alt: "Two phone masts with dashed gold circles round them crossing at a phone above, and again at a second point below.",
        },
      },
      {
        title: "Is the address in the delivery zone?",
        text: "A takeaway delivers within 5 km. A house 3 km east and 4 km north of it has $3^2 + 4^2 = 25 = 5^2$, so it is right on the edge. Testing the squared distance against $R^2$ answers inside, on or outside without taking a square root.",
        tags: ["navigation"],
        image: {
          src: takeawayDeliveryZoneImage,
          caption: "A takeaway's delivery zone is a circle of radius 5 km, and a house 3 km east and 4 km north sits right on its edge.",
          alt: "A takeaway shop among streets inside a dashed gold circle, with a 3, 4, 5 right triangle reaching a house on the circle.",
        },
      },
    ],

    draw(g) {
      // The rim point rides along with the centre, keeping the radius.
      rim.x += O.x - lastO.x;
      rim.y += O.y - lastO.y;
      lastO = { x: O.x, y: O.y };
      settle(rim);
      const R = dist(O, rim);

      plane(g);
      g.circle(O, R, { color: g.accent, fill: tint(g.accent, 0.08) });
      riseRun(g, O, rim, { run: `x − p = ${num(rim.x - O.x, 2)}`, rise: `y − q = ${num(rim.y - O.y, 2)}` });
      g.segment(O, rim, { color: RADIUS });
      g.along(O, rim, `R = ${num(R, 2)}`, { color: RADIUS, offset: rim.x >= O.x ? 16 : -16 });
      g.label(O, pair(O), { color: g.accent, dx: -18, dy: -18, align: "right", size: 13 });

      const where = PLACE[place()];
      g.segment(O, T, { color: where.color, width: 2, dash: [6, 5] });
      g.label(T, where.text, { color: where.color, dx: 18, dy: -18, align: "left", bold: true });
    },

    readout() {
      const R2 = radiusSquared();
      const where = place();
      return [
        { label: "Centre and radius", tex: `(p,\\,q) = ${texPoint(O)},\\quad R = ${fmt(Math.sqrt(R2), 2)}` },
        { label: "Equation", tex: `${texShiftSquared("x", O.x)} + ${texShiftSquared("y", O.y)} = ${fmt(R2, 2)}` },
        {
          label: `T is ${PLACE[where].text}`,
          tex: `(${fmt(T.x)} - ${par(O.x)})^2 + (${fmt(T.y)} - ${par(O.y)})^2 = ${fmt(leftSide(), 2)} ${PLACE[where].sign} ${fmt(R2, 2)}`,
          tone: where === "on" ? "good" : "plain",
        },
      ];
    },
  };
});
