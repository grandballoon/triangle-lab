// The mediant. Put the fractions p/q and r/s at the lattice points (q, p)
// and (s, r): the steeper line is the bigger fraction. Adding the two points
// gives (q + s, p + r), the far corner of the parallelogram they span, so
// the mediant (p + r)/(q + s) lies on the diagonal, between the two lines.
// The finished figure draws both lines, the parallelogram and its diagonal.

import { C, tint } from "../draw.ts";
import { fmt, type Vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import battingAverageHalvesImage from "../../images/batting-average-halves.svg";
import clockGearRatiosImage from "../../images/clock-gear-ratios.svg";

const ONE = C.cyan;
const TWO = C.pink;
const MID = C.gold;
const O: Vec = { x: -7.2, y: -2.8 };
const SIDE = 7.2;

export default lesson((s) => {
  const p = s.slider({ label: "p =", at: { x: -7.6, y: -4.3 }, width: 2.8, min: 0, max: 12, value: 6, step: 1 });
  const q = s.slider({ label: "q =", at: { x: -3.8, y: -4.3 }, width: 2.8, min: 1, max: 12, value: 9, step: 1 });
  const r = s.slider({ label: "r =", at: { x: 0, y: -4.3 }, width: 2.8, min: 0, max: 12, value: 1, step: 1 });
  const t = s.slider({ label: "s =", at: { x: 3.8, y: -4.3 }, width: 2.8, min: 1, max: 12, value: 4, step: 1 });

  return {
    idea: {
      title: "The mediant lies between",
      text: "Put $\\frac{p}{q}$ at the point $q$ across and $p$ up, and $\\frac{r}{s}$ likewise: the steeper line is the bigger fraction, and $\\frac{p}{q} < \\frac{r}{s}$ exactly when $ps < qr$. Adding the two points gives the far corner of the parallelogram they span, the point for $\\frac{p + r}{q + s}$, called the mediant. It lies on the gold diagonal, so its line always runs between the two: the mediant is always between the fractions it came from.",
    },

    draw(g) {
      const [P, Q, R, S] = [p.value, q.value, r.value, t.value];
      const n = Math.max(12, P + R, Q + S);
      const u = SIDE / n;
      const at = (x: number, y: number): Vec => ({ x: O.x + x * u, y: O.y + y * u });

      g.segment(at(0, 0), at(n, 0), { color: C.dim, width: 1.5 });
      g.segment(at(0, 0), at(0, n), { color: C.dim, width: 1.5 });
      for (let x = 0; x <= n; x++) for (let y = 0; y <= n; y++) g.point(at(x, y), { color: C.faint, r: n > 12 ? 2 : 3 });
      const tick = n > 12 ? 4 : 3;
      for (let k = tick; k <= n; k += tick) {
        g.label(at(k, 0), String(k), { color: C.dim, size: 11, dy: -14 });
        g.label(at(0, k), String(k), { color: C.dim, size: 11, dx: -8, align: "right" });
      }
      g.label(at(n, 0), "q", { color: C.dim, size: 13, bold: true, dx: 10, align: "left" });
      g.label(at(0, n), "p", { color: C.dim, size: 13, bold: true, dy: 12 });

      /** The line through (x, y), clipped to the grid. */
      const ray = (x: number, y: number, color: string, id?: string): void => {
        const k = n / Math.max(x, y);
        g.segment(at(0, 0), at(x * k, y * k), { color, width: 2, term: id });
      };

      const sum = { x: Q + S, y: P + R };
      g.polygon([at(0, 0), at(Q, P), at(sum.x, sum.y), at(S, R)], { color: MID, fill: tint(MID, 0.08), width: 1, dash: [4, 4] });
      ray(Q, P, ONE);
      ray(S, R, TWO);
      ray(sum.x, sum.y, MID, "mediant");
      g.point(at(Q, P), { color: ONE, r: 7 });
      g.point(at(S, R), { color: TWO, r: 7 });
      g.point(at(sum.x, sum.y), { color: MID, r: 7 });
      g.label(at(Q, P), `${P}/${Q}`, { color: ONE, size: 15, bold: true, dx: 10, dy: -10, align: "left" });
      g.label(at(S, R), `${R}/${S}`, { color: TWO, size: 15, bold: true, dx: 10, dy: -10, align: "left" });
      g.label(at(sum.x, sum.y), `${sum.y}/${sum.x}`, { color: MID, size: 15, bold: true, dx: 10, dy: -10, align: "left" });

      const [ps, qr] = [P * S, Q * R];
      const cmp = ps < qr ? "<" : ps > qr ? ">" : "=";
      const [lo, hi] = ps <= qr ? [`${P}/${Q}`, `${R}/${S}`] : [`${R}/${S}`, `${P}/${Q}`];
      const lines: [string, string][] = [
        [`${P}·${S} = ${ps} ${cmp} ${qr} = ${Q}·${R}`, C.ink],
        [`so ${P}/${Q} ${cmp} ${R}/${S}`, C.ink],
        [cmp === "=" ? `mediant ${sum.y}/${sum.x}, the same` : `${lo} < ${sum.y}/${sum.x} < ${hi}`, MID],
      ];
      lines.forEach(([text, color], i) => g.label({ x: 1.6, y: 3.2 - i * 0.9 }, text, { color, size: 17, bold: true, align: "left" }));
    },

    readout() {
      const [P, Q, R, S] = [p.value, q.value, r.value, t.value];
      return [
        { label: "Cross-multiply", tex: `${P} \\cdot ${S} = ${P * S},\\quad ${Q} \\cdot ${R} = ${Q * R}` },
        { label: "The two fractions", tex: `\\frac{${P}}{${Q}} \\approx ${fmt(P / Q, 4)},\\quad \\frac{${R}}{${S}} \\approx ${fmt(R / S, 4)}`, tone: "dim" },
      ];
    },

    key() {
      const [P, Q, R, S] = [p.value, q.value, r.value, t.value];
      return { label: "Mediant", tex: `\\frac{${P} + ${R}}{${Q} + ${S}} = \\frac{${P + R}}{${Q + S}} \\approx ${term("mediant", fmt((P + R) / (Q + S), 4))}`, tone: "good" };
    },

    likes: [
      {
        title: "Two teams' records",
        text: "A team that won 6 of 9 games joins one that won 1 of 4. Together they won 7 of 13, a record better than the weaker team's and worse than the stronger's. Pooling two records always lands between them, which is the mediant at work.",
      },
      {
        title: "Mixing two drinks",
        text: "Pour a glass that is 1 part juice in 4 into a jug that is 2 parts juice in 3. The mix is 3 parts juice in 7: weaker than the jug, stronger than the glass. However you combine the two, the strength ends up between them.",
      },
    ],

    uses: [
      {
        title: "Batting averages",
        text: "A player who hits 30 times in 100 at bats before the break and 20 in 50 after it ends the season at $\\frac{30 + 20}{100 + 50} = \\frac{50}{150} \\approx 0.333$, between the two halves' 0.300 and 0.400. A season average is the mediant of its parts, which is why it can never beat the player's best stretch.",
        tags: ["sport"],
        image: {
          src: battingAverageHalvesImage,
          caption: "The season record 50/150 is the mediant of 30/100 and 20/50, so its average .333 falls between the halves' .300 and .400.",
          alt: "A bat and ball above a number line marking 30/100 at .300 and 20/50 at .400, with the season's 50/150 at .333 in gold between them.",
        },
      },
      {
        title: "Gear ratios between two",
        text: "Clockmakers who need a gear ratio between two they already have can add teeth: a pair giving $\\frac{1}{3}$ and a pair giving $\\frac{1}{2}$ suggest $\\frac{2}{5}$, which lies between them. Repeating the trick reaches any ratio in between with the fewest teeth, the idea behind the Stern–Brocot tree used to design gear trains.",
        tags: ["machines"],
        image: {
          src: clockGearRatiosImage,
          caption: "Adding the teeth of a 1 to 3 pair and a 1 to 2 pair gives a 2 to 5 pair, whose ratio lies between the two.",
          alt: "Three pairs of meshing gears with ratios 1/3, 2/5 and 1/2, the middle pair in gold marked (1 + 1)/(3 + 2).",
        },
      },
    ],
  };
});
