// The AM–GM inequality. For x, y ≥ 0 the arithmetic mean (x + y)/2 is at
// least the geometric mean √(xy). The finished figure is a semicircle with
// diameter x + y: its radius is the arithmetic mean and the half-chord over
// the join is the geometric mean.

import { C } from "../draw.ts";
import { fmt, type Vec } from "../geo.ts";
import { num } from "../kit/inequalities.ts";
import { lesson, term } from "../scene.ts";
import unequalArmBalanceImage from "../../images/unequal-arm-balance.svg";
import growthRatesAverageImage from "../../images/growth-rates-average.svg";

const XC = C.cyan;
const YC = C.pink;
const AM = C.gold;
const GM = C.green;

export default lesson((s) => {
  const x = s.slider({ label: "x =", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 0.5, max: 8, value: 2, step: 0.5, format: (v) => num(v) });
  const y = s.slider({ label: "y =", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 0.5, max: 8, value: 8, step: 0.5, format: (v) => num(v) });

  return {
    idea: {
      title: "The arithmetic mean beats the geometric mean",
      text: "For $x, y \\ge 0$ the arithmetic mean is $\\frac{x + y}{2}$, halfway between them, and the geometric mean is $\\sqrt{xy}$. Laid end to end as the diameter of a semicircle, $x$ and $y$ show both: the gold radius is $\\frac{x + y}{2}$, and the green half-chord over the join is the altitude of a right triangle, so its square is $xy$ and it is $\\sqrt{xy}$ long. A half-chord is never longer than a radius, so $\\sqrt{xy} \\le \\frac{x + y}{2}$, with equality only at the centre, when $x = y$.",
    },

    draw(g) {
      const [X, Y] = [x.value, y.value];
      const am = (X + Y) / 2;
      const gm = Math.sqrt(X * Y);
      const u = 12 / (X + Y);
      const L: Vec = { x: -6, y: -2.4 };
      const O: Vec = { x: 0, y: -2.4 };
      const J: Vec = { x: L.x + X * u, y: L.y };
      const r = am * u;
      g.arc(O, r, 0, Math.PI, { color: C.ink, width: 2.5 });
      g.segment(L, J, { color: XC, width: 5 });
      g.segment(J, { x: 6, y: L.y }, { color: YC, width: 5 });
      g.label({ x: (L.x + J.x) / 2, y: L.y }, `x = ${num(X)}`, { color: XC, size: 14, bold: true, dy: -16 });
      g.label({ x: (J.x + 6) / 2, y: L.y }, `y = ${num(Y)}`, { color: YC, size: 14, bold: true, dy: -16 });
      const top: Vec = { x: J.x, y: L.y + gm * u };
      g.segment({ x: -6, y: L.y }, top, { color: C.dim, width: 1.5 });
      g.segment({ x: 6, y: L.y }, top, { color: C.dim, width: 1.5 });
      g.segment(J, top, { color: GM, width: 4, term: "gm" });
      g.label({ x: J.x, y: (L.y + top.y) / 2 }, `√(xy) = ${num(gm, 2)}`, { color: GM, size: 14, bold: true, dx: J.x < 0 ? 10 : -10, align: J.x < 0 ? "left" : "right" });
      g.segment(O, { x: 0, y: L.y + r }, { color: AM, width: 4, term: "am" });
      g.label({ x: 0, y: L.y + r }, `radius (x + y)/2 = ${num(am, 2)}`, { color: AM, size: 14, bold: true, dy: 16 });
      g.point(O, { color: AM, r: 4 });
    },

    readout() {
      const [X, Y] = [x.value, y.value];
      const am = (X + Y) / 2;
      const gm = Math.sqrt(X * Y);
      const eq = X === Y;
      return [
        { label: "Arithmetic mean", tex: `\\frac{x + y}{2} = ${term("am", fmt(am, 2))}` },
        { label: eq ? "Equal, since x = y" : "AM–GM", tex: `${fmt(am, 2)} ${eq ? "=" : "\\ge"} ${fmt(gm, 3)}`, tone: "good" },
      ];
    },

    key() {
      const [X, Y] = [x.value, y.value];
      return { label: "Geometric mean", tex: `\\sqrt{xy} = \\sqrt{${fmt(X * Y, 2)}} = ${term("gm", fmt(Math.sqrt(X * Y), 3))}` };
    },

    likes: [
      {
        title: "Average of a stretch and a squash",
        text: "A photo stretched to twice its width and then squashed to half is back where it started, so the right average of the factors 2 and $\\frac12$ is 1, the geometric mean, not $1\\frac14$, the arithmetic mean. For growth and scaling, the geometric mean is the honest average, and it is never the larger of the two.",
      },
    ],

    uses: [
      {
        title: "A balance with unequal arms",
        text: "On a balance whose arms are not quite equal, an object weighs 4 kg in one pan and 9 kg in the other. The arm lengths cancel when the two readings are multiplied, so its true mass is $\\sqrt{4 \\cdot 9} = 6$ kg, the geometric mean. Averaging the readings would give 6.5 kg, too much by AM–GM.",
        tags: ["trade-tricks"],
        image: {
          src: unequalArmBalanceImage,
          caption: "Weighed in each pan of a balance with unequal arms, readings of 4 kg and 9 kg give a true mass of √(4 × 9) = 6 kg, below their average 6.5 kg.",
          alt: "Two drawings of a balance with a short and a long arm, the same box balanced by a 4 kg weight one way and by 9 kg the other, with the line √(4 × 9) = 6 kg in gold.",
        },
      },
      {
        title: "Average growth",
        text: "Something that grows 10% one year and 30% the next has been multiplied by $1.1 \\cdot 1.3 = 1.43$. The steady yearly rate with the same effect has $(1 + r)^2 = 1.43$, so $1 + r = \\sqrt{1.43} \\approx 1.196$, about 19.6%. By AM–GM that is never more than the plain average of 20%, and equal only when every year is the same.",
        tags: ["money", "nature"],
        image: {
          src: growthRatesAverageImage,
          caption: "Growth of 10% then 30% multiplies by 1.43, the same as about 19.6% twice: the geometric mean, below the 20% average.",
          alt: "Two bar charts growing from 100 to 143, one by 110 then 143 and one by about 119.6 then 143, with 19.6% in gold and 20% crossed out.",
        },
      },
    ],
  };
});
