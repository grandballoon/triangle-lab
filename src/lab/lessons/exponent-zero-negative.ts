// Zero and negative exponents, from a ladder of powers. Each rung down
// divides by the base, so carrying on below the first power gives a⁰ = 1 and
// then the reciprocals a⁻ⁿ = 1/aⁿ, the only values that keep the product
// rule true. The finished figure is the whole ladder, from a⁴ down to a⁻³.

import { C, tint } from "../draw.ts";
import { fmt } from "../geo.ts";
import { powerText } from "../kit/powers.ts";
import { lesson, term, type Readout } from "../scene.ts";
import cameraStopsImage from "../../images/camera-stops.svg";
import resistorCapacitorValuesImage from "../../images/resistor-capacitor-values.svg";

const TOP = 4;
const BOTTOM = -3;
const RUNG_X = { left: -4.4, right: 2.4 };
const rungY = (k: number): number => 0.1 + (k - 0.5) * 0.9;

/** a^k written as a fraction when k is negative. */
function valueText(a: number, k: number): string {
  return k >= 0 ? String(a ** k) : `1/${a ** -k}`;
}

export default lesson((s) => {
  const base = s.slider({ label: "a =", at: { x: -7.6, y: -4.3 }, width: 3.4, min: 2, max: 10, value: 2, step: 1 });
  const pick = s.slider({ label: "k =", at: { x: -1.6, y: -4.3 }, width: 4.2, min: BOTTOM, max: TOP, value: 3, step: 1 });

  return {
    idea: {
      title: "Zero and negative powers",
      text: "On the ladder of powers each rung down divides by $a$. Below $a^1$ the same division carries on: the gold rung is $a^0 = \\frac{a}{a} = 1$, and the violet rungs below it are $a^{-1} = \\frac{1}{a}$, $a^{-2} = \\frac{1}{a^2}$, and so on, so $a^{-n} = \\frac{1}{a^n}$. These are the only values that keep the product rule true, since $a^n \\cdot a^{-n} = a^0 = 1$.",
    },

    draw(g) {
      const a = base.value;
      const chosen = pick.value;

      g.segment({ x: RUNG_X.left - 0.3, y: rungY(BOTTOM) - 0.4 }, { x: RUNG_X.left - 0.3, y: rungY(TOP) + 0.4 }, { color: C.dim, width: 3 });
      g.segment({ x: RUNG_X.right + 0.3, y: rungY(BOTTOM) - 0.4 }, { x: RUNG_X.right + 0.3, y: rungY(TOP) + 0.4 }, { color: C.dim, width: 3 });

      for (let k = TOP; k >= BOTTOM; k--) {
        const y = rungY(k);
        const color = k > 0 ? C.cyan : k === 0 ? C.gold : C.violet;
        const lit = k === chosen;
        g.polygon(
          [
            { x: RUNG_X.left, y: y - 0.36 },
            { x: RUNG_X.right, y: y - 0.36 },
            { x: RUNG_X.right, y: y + 0.36 },
            { x: RUNG_X.left, y: y + 0.36 },
          ],
          { color, fill: tint(color, lit ? 0.4 : 0.12), width: lit ? 3 : 1.5, term: lit ? "rung" : undefined },
        );
        g.label({ x: RUNG_X.left + 0.4, y }, powerText(a, k), { color: C.ink, size: 16, bold: true, align: "left", dy: -6 });
        g.label({ x: RUNG_X.right - 0.4, y }, valueText(a, k), { color: C.ink, size: 16, bold: true, align: "right", dy: -6 });

        // The step from this rung down to the next.
        if (k > BOTTOM) {
          const below = rungY(k - 1);
          g.arrow({ x: RUNG_X.right + 0.9, y: y - 0.1 }, { x: RUNG_X.right + 0.9, y: below + 0.1 }, { color: C.dim, width: 2 });
          g.label({ x: RUNG_X.right + 1.2, y: (y + below) / 2 }, `÷ ${a}`, { color: C.dim, size: 13, align: "left", dy: -5 });
        }
      }
    },

    readout() {
      const a = base.value;
      const k = pick.value;
      const rows: Readout[] = [];
      if (k > 0) rows.push({ label: "The rung", tex: `${a}^{${k}} = ${Array.from({ length: k }, () => a).join(" \\cdot ")}` });
      else if (k === 0) rows.push({ label: "The rung", tex: `${a}^{0} = \\frac{${a}^1}{${a}} = 1` });
      else rows.push({ label: "The rung", tex: `${a}^{${k}} = \\frac{1}{${a}^{${-k}}} = \\frac{1}{${a ** -k}}` });
      if (k < TOP) rows.push({ label: "From the rung above", tex: `${a}^{${k}} = ${a}^{${k + 1}} \\div ${a}` });
      if (k !== 0) rows.push({ label: "Product rule", tex: `${a}^{${k}} \\cdot ${a}^{${-k}} = ${a}^{${k} + (${-k})} = ${a}^0 = 1` });
      return rows;
    },

    key() {
      const a = base.value;
      const k = pick.value;
      return { label: "The rung picked", tex: `${a}^{${k}} = ${term("rung", fmt(a ** k, 6))}` };
    },

    likes: [
      {
        title: "Moving the decimal point",
        text: "Each place to the right of a number's units is worth a tenth of the place before it: tenths, hundredths, thousandths. They are the rungs $10^{-1}$, $10^{-2}$, $10^{-3}$ of the same ladder whose rungs above are tens, hundreds and thousands. The units place in the middle is $10^0 = 1$.",
      },
      {
        title: "Halving a pizza",
        text: "Cut a pizza in half, then halve a slice, and halve again. The slices are $\\frac12$, $\\frac14$, $\\frac18$ of the pizza: $2^{-1}$, $2^{-2}$, $2^{-3}$. Each cut moves one rung down. Putting eight of the smallest slices back together climbs three rungs, $2^{-3} \\cdot 2^3 = 1$ whole pizza.",
      },
    ],

    uses: [
      {
        title: "Reading component values",
        text: "Electrical parts are labelled with metric prefixes, each a power of ten: kilo is $10^3$, milli $10^{-3}$, micro $10^{-6}$, nano $10^{-9}$. A 4.7 kΩ resistor is $4.7 \\times 10^3 = 4700$ ohms. A 100 nF capacitor is $100 \\times 10^{-9} = 10^2 \\cdot 10^{-9} = 10^{-7}$ farads, or 0.1 µF.",
        tags: ["electrical"],
        image: {
          src: resistorCapacitorValuesImage,
          caption: "Electrical parts are marked with metric prefixes: a 4.7 kΩ resistor is 4.7 × 10³ ohms, and a 100 nF capacitor is 100 × 10⁻⁹ farads.",
          alt: "A striped resistor labelled 4.7 kΩ = 4.7 × 10³ Ω and a small disc capacitor labelled 100 nF = 10⁻⁷ F.",
        },
      },
      {
        title: "Stops on a camera",
        text: "Photographers measure light in stops, and each stop halves it or doubles it. Closing the lens three stops lets in $2^{-3} = \\frac18$ of the light, so to keep the picture as bright the shutter must stay open $2^3 = 8$ times as long. The two changes cancel: $2^{-3} \\cdot 2^3 = 2^0 = 1$.",
        tags: ["art", "light"],
        image: {
          src: cameraStopsImage,
          caption: "Each stop down on a camera lets in half the light: one stop is 2⁻¹ of it, three stops 2⁻³ = 1/8.",
          alt: "A lens drawn at four apertures, each opening half the area of the one before, labelled 1, 1/2, 1/4 and 1/8.",
        },
      },
    ],
  };
});
