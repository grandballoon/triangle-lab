// Factoring a quadratic. A product is zero only when one of its factors is,
// so y = a(x − r)(x − s) meets the x-axis exactly at r and s. Multiplying out
// shows the roots' sum and product sitting in the coefficients; factoring is
// that multiplication run backwards — two numbers from their sum and product.
// The finished figure is the curve through the two roots, which can be moved.

import { C } from "../draw.ts";
import { clamp, fmt } from "../geo.ts";
import { axes, plot, texQuadratic, onStage, type Graph } from "../kit/algebra.ts";
import { lesson, type Readout } from "../scene.ts";
import chairsInRowsImage from "../../images/chairs-in-rows.svg";
import pictureFrameBorderImage from "../../images/picture-frame-border.svg";

const ROOT = C.gold;
const GRAPH: Graph = { origin: { x: 0, y: 0 }, unit: { x: 1, y: 2 } };

const LEADS = ["1", "2", "−1"] as const;

/** `(x - 3)`, `(x + 2)`, or `x` for a root at 0. */
const factor = (r: number): string => (r === 0 ? "x" : `(x ${r > 0 ? "-" : "+"} ${fmt(Math.abs(r))})`);

/** The roots' factors multiplied, a root at 0 written first: `x(x - 3)`, `(x + 1)^2`. */
function texFactors(r: number, s: number): string {
  if (r === s) return r === 0 ? "x^2" : `${factor(r)}^2`;
  return s === 0 ? `${factor(s)}${factor(r)}` : `${factor(r)}${factor(s)}`;
}

/** Which of the three special shapes a pair of roots makes, if any. */
function shape(r: number, s: number): Readout | null {
  if (r === s) return { label: "Perfect square: one double root", tex: texFactors(r, s), tone: "good" };
  if (r === 0 || s === 0) return { label: "No constant term: x is a factor", tex: texFactors(r, s), tone: "good" };
  if (r === -s) return { label: "Difference of squares", tex: `x^2 - ${fmt(r * r)} = (x - ${fmt(Math.abs(r))})(x + ${fmt(Math.abs(r))})`, tone: "good" };
  return null;
}

export default lesson((s) => {
  const lead = s.choice("a", LEADS);
  const onAxis = (p: { x: number; y: number }) => ({ x: clamp(Math.round(p.x), -7, 7), y: 0 });
  const R = s.point(-1, 0, { label: "r", color: ROOT, constrain: onAxis });
  const S = s.point(3, 0, { label: "s", color: ROOT, constrain: onAxis });

  const a = (): number => (lead.value === "2" ? 2 : lead.value === "−1" ? -1 : 1);
  const coefficients = (): [number, number, number] => {
    const k = a();
    return [k, -k * (R.x + S.x) + 0, k * R.x * S.x + 0];
  };

  return {
    idea: {
      title: "Roots and factors",
      text: "A product is zero only when one of its factors is, so $y = a(x - r)(x - s)$ meets the $x$-axis exactly at $x = r$ and $x = s$, and changing $a$ stretches the curve without moving either root. Multiplied out, $(x - r)(x - s) = x^2 - (r + s)x + rs$: the $x$ coefficient is minus the sum of the roots and the constant is their product. Factoring $x^2 + bx + c$ runs this backwards, looking for two numbers with sum $-b$ and product $c$.",
    },

    draw(g) {
      const [A, B, Cc] = coefficients();
      axes(g, GRAPH, { xName: "x" });
      plot(g, GRAPH, (x) => A * x * x + B * x + Cc, { color: g.accent });
      for (const p of [R, S]) g.label(onStage(GRAPH, p), fmt(p.x), { color: ROOT, size: 14, bold: true, dy: R.x === S.x && p === S ? -48 : -26 });
    },

    readout() {
      const [A, B, Cc] = coefficients();
      const lead = A === 1 ? "" : A === -1 ? "-" : fmt(A);
      const rows: Readout[] = [
        { label: "Factored", tex: `y = ${lead}${texFactors(R.x, S.x)}` },
        { label: "Multiplied out", tex: `y = ${texQuadratic(A, B, Cc)}` },
        {
          label: "Sum and product of the roots",
          tex: `r + s = ${fmt(R.x + S.x)} = -\\tfrac{b}{a},\\quad rs = ${fmt(R.x * S.x)} = \\tfrac{c}{a}`,
        },
      ];
      const special = shape(R.x, S.x);
      if (special) rows.push(special);
      return rows;
    },

    likes: [
      {
        title: "Old fairy lights wired in a chain",
        text: "On an old string of fairy lights wired one bulb after another, the whole string goes dark when any single bulb fails, and only then. A product behaves the same way: it is zero exactly when one of its factors is. So to find where $a(x - r)(x - s)$ is zero, you test the factors one at a time, as you would the bulbs: $x = r$ or $x = s$.",
      },
      {
        title: "Choosing a rectangle of paving",
        text: "You want 12 paving slabs laid as a rectangle whose length and width add up to 7 slabs. List the pairs that multiply to 12 (1 and 12, 2 and 6, 3 and 4) and pick the one that adds to 7. That hunt for two numbers from their product and sum is exactly factoring $x^2 - 7x + 12 = (x - 3)(x - 4)$.",
      },
    ],

    uses: [
      {
        title: "A frame for a picture",
        text: "A 20 by 30 cm print goes in a frame with a border $w$ wide all round, and the whole frame should cover 1200 cm² of wall. Then $(20 + 2w)(30 + 2w) = 1200$, which tidies up to $w^2 + 25w - 150 = 0$ and factors as $(w + 30)(w - 5) = 0$. A border of $-30$ cm makes no sense, so it is 5 cm.",
        tags: ["home", "carpentry"],
        image: {
          src: pictureFrameBorderImage,
          caption: "A frame round a 20 by 30 cm print: a border of the same width all round, solved from a factored quadratic, comes out at 5 cm.",
          alt: "A wooden frame round a picture of a hill and sun, with the outer edge and the print edge in gold dashes and the border's width marked 5.",
        },
      },
      {
        title: "Chairs in rows",
        text: "48 chairs are to be set out in rows, each row two chairs longer than there are rows. With $r$ rows, $r(r + 2) = 48$, so $r^2 + 2r - 48 = (r + 8)(r - 6) = 0$: 6 rows of 8.",
        tags: ["home"],
        image: {
          src: chairsInRowsImage,
          caption: "48 chairs set out in rows, each row two longer than the number of rows: factoring gives 6 rows of 8.",
          alt: "Rows of red chairs seen from above, 6 rows of 8, inside a gold dashed rectangle marked 8 along the top and 6 down the side.",
        },
      },
    ],
  };
});
