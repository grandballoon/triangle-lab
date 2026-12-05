// The equation of a line. Starting from the y-intercept (0, b) and climbing m
// for every unit across gives y = mx + b. The finished figure draws the line
// with its rise and run from (0, b) to P, marks both intercepts, and prints
// the equation in slope–intercept and in standard form, Ax + By = C.

import { C } from "../draw.ts";
import { clamp, fmt } from "../geo.ts";
import {
  lattice,
  num,
  pair,
  par,
  plane,
  riseRun,
  texRatio,
  texSum,
} from "../kit/coordinates.ts";
import { lesson } from "../scene.ts";
import ohmsLawLineImage from "../../images/ohms-law-line.svg";
import taxiFareLineImage from "../../images/taxi-fare-line.svg";
import thermometerCelsiusLineImage from "../../images/thermometer-celsius-line.svg";

const INTERCEPT = C.cyan;

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** `y = \tfrac12 x + 1` from a whole-number rise, run and intercept. */
function slopeInterceptTex(rise: number, run: number, b: number): string {
  if (rise === 0) return `y = ${fmt(b)}`;
  const m = texRatio(rise, run);
  const mx = m === "1" ? "x" : m === "-1" ? "-x" : `${m}x`;
  return b === 0 ? `y = ${mx}` : `y = ${mx} ${b < 0 ? "-" : "+"} ${fmt(Math.abs(b))}`;
}

/** The same for a canvas label: "y = (1/2)x + 1". */
function slopeInterceptText(rise: number, run: number, b: number): string {
  if (rise === 0) return `y = ${num(b)}`;
  const k = gcd(Math.abs(rise), Math.abs(run));
  const top = Math.abs(rise) / k;
  const bottom = Math.abs(run) / k;
  const sign = rise * run < 0 ? "−" : "";
  const m = bottom === 1 ? (top === 1 ? sign : `${sign}${top}`) : `${sign}(${top}/${bottom})`;
  return b === 0 ? `y = ${m}x` : `y = ${m}x ${b < 0 ? "−" : "+"} ${Math.abs(b)}`;
}

/** Whole numbers A, B, C with Ax + By = C, no common factor, and A ≥ 0. */
function standardForm(rise: number, run: number, b: number): { A: number; B: number; C: number } {
  // rise·x − run·y = −run·b holds at (0, b) and at (run, b + rise).
  const k = gcd(gcd(Math.abs(rise), Math.abs(run)), Math.abs(run * b));
  const flip = rise < 0 || (rise === 0 && run > 0) ? -1 : 1;
  // Adding 0 turns a −0 into 0.
  return { A: (flip * rise) / k + 0, B: (-flip * run) / k + 0, C: (-flip * run * b) / k + 0 };
}

export default lesson((s) => {
  const Y0 = s.point(0, 1, {
    label: "b",
    color: INTERCEPT,
    constrain: (p) => ({ x: 0, y: clamp(Math.round(p.y), -4, 4) }),
  });
  // P stays off the y-axis, so the line is never vertical.
  const P = s.point(4, 3, {
    label: "P",
    constrain: (p) => {
      const q = lattice(p);
      return q.x === 0 ? { x: p.x < 0 ? -1 : 1, y: q.y } : q;
    },
  });

  return {
    idea: {
      title: "The equation of a line",
      text: "Every line that is not upright is $y = mx + b$: it crosses the $y$-axis at $(0, b)$ and climbs the slope $m$ for every unit to the right, as the rise and run from $b$ to $P$ show. Setting $x = 0$ gives the $y$-intercept $b$, and setting $y = 0$ gives the $x$-intercept $-\\frac{b}{m}$, both marked in cyan; a horizontal line never meets the $x$-axis. Clearing fractions writes the same line in standard form, $Ax + By = C$ with whole numbers, printed under the first.",
    },

    likes: [
      {
        title: "Filling a bath that already has water in it",
        text: "The bath already holds 10 cm of water when you turn the tap on, and the level rises 2 cm a minute. After $x$ minutes the depth is $y = 2x + 10$: the slope is how fast it fills, and the intercept $b$ is where you started at minute $0$. The $x$-intercept, $-5$, is when the bath would have been empty, five minutes before.",
      },
      {
        title: "Saving in a jar",
        text: "You put the same amount into a jar each week. If it held 30 pounds after 2 weeks and 50 pounds after 6, the 20 pounds gained over 4 weeks means 5 pounds a week, the slope. Counting back 2 weeks from 30 pounds gives the 20 pounds you started with, the intercept. Two readings are enough to know the whole line.",
      },
    ],
    uses: [
      {
        title: "Converting temperatures",
        text: "Water freezes at $0^\\circ$C, which is $32^\\circ$F, and boils at $100^\\circ$C, which is $212^\\circ$F. Those two points give the slope $\\frac{212 - 32}{100 - 0} = 1.8$ and the intercept $32$, so $F = 1.8C + 32$. Its $x$-intercept says that $0^\\circ$F is about $-17.8^\\circ$C.",
        tags: ["home"],
        image: {
          src: thermometerCelsiusLineImage,
          caption: "Converting temperatures: freezing at 0°C and 32°F and boiling at 100°C and 212°F fix the straight line F = 1.8C + 32.",
          alt: "A thermometer beside a graph with a dashed gold straight line through two points, marked 32 and 212 on the up axis and 100 along the bottom.",
        },
      },
      {
        title: "A taxi fare",
        text: "A taxi that charges 3 pounds when you get in and 2 pounds a mile costs $y = 2x + 3$ pounds for $x$ miles. The intercept is the fixed charge and the slope the rate, so you can price a 7 mile trip, 17 pounds, before you set off.",
        tags: ["money", "travel"],
        image: {
          src: taxiFareLineImage,
          caption: "A taxi fare: the 3 pound fixed charge is where the line starts and 2 pounds a mile is its slope, so 7 miles costs 17 pounds.",
          alt: "A red taxi beside a graph whose dashed gold line starts at 3 on the up axis and rises to a point marked 17.",
        },
      },
      {
        title: "Ohm's law is a line",
        text: "The voltage across a resistor is its resistance times the current through it, $V = RI$: a line with intercept 0 and slope $R$. Measure 3 V at 0.5 A and 9 V at 1.5 A, and the slope is $\\frac{9 - 3}{1.5 - 0.5} = 6$ ohms, while the intercept $3 - 6 \\times 0.5 = 0$ confirms the line runs through the origin. On a 12 V supply the same resistor then draws $\\frac{12}{6} = 2$ A.",
        tags: ["electrical"],
        image: {
          src: ohmsLawLineImage,
          caption: "A resistor on a meter: Ohm's law, V = RI, is a straight line through the origin whose slope is the resistance.",
          alt: "A red multimeter reading 6 ohms with its probes on a striped resistor, beside a graph of voltage against current whose dashed gold line rises from the origin through two points, with a rise-and-run step labelled R.",
        },
      },
    ],

    draw(g) {
      const rise = P.y - Y0.y;
      const run = P.x;

      plane(g);
      g.line(Y0, P, { color: g.accent });
      riseRun(g, Y0, P);
      g.label({ x: -7.7, y: 4.5 }, slopeInterceptText(rise, run, Y0.y), {
        color: g.accent,
        size: 20,
        bold: true,
        align: "left",
      });

      g.label(Y0, pair(Y0), { color: INTERCEPT, dx: -18, dy: -18, align: "right" });
      if (rise !== 0) {
        const crossing = { x: (-Y0.y * run) / rise, y: 0 };
        if (Math.abs(crossing.x) <= 7.6) {
          g.point(crossing, { color: INTERCEPT, r: 6 });
          g.label(crossing, pair(crossing, 2), { color: INTERCEPT, dx: 14, dy: -30, align: "left" });
        }
      }

      const { A, B, C: c } = standardForm(rise, run, Y0.y);
      // With A = 0 the form reduces to y = C; B is never 0.
      const size = Math.abs(B) === 1 ? "" : String(Math.abs(B));
      const xs = A === 0 ? "" : `${A === 1 ? "" : A}x ${B < 0 ? "−" : "+"} `;
      g.label({ x: -7.7, y: 3.9 }, `${xs}${size}y = ${num(c)}`, { color: C.ink, size: 16, align: "left" });
    },

    readout() {
      const b = Y0.y;
      const rise = P.y - b;
      const run = P.x;
      const { A, B, C: c } = standardForm(rise, run, b);
      return [
        {
          label: "Slope",
          tex: `m = \\frac{${fmt(P.y)} - ${par(b)}}{${fmt(P.x)} - 0} = ${texRatio(rise, run)}`,
        },
        { label: "Slope–intercept form", tex: slopeInterceptTex(rise, run, b) },
        { label: "y-intercept", tex: `x = 0:\\quad y = ${fmt(b)}` },
        rise === 0
          ? {
              label: "x-intercept",
              tex: b === 0 ? "\\text{the line is the } x\\text{-axis}" : "\\text{none: the line is horizontal}",
              tone: "dim",
            }
          : { label: "x-intercept", tex: `y = 0:\\quad x = -\\frac{b}{m} = ${texRatio(-b * run, rise)}` },
        { label: "Standard form", tex: `${texSum([[A, "x"], [B, "y"]], 0)} = ${c}` },
      ];
    },
  };
});
