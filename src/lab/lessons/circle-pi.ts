// Circumference ÷ diameter is the same for every circle. The trail a wheel
// leaves rolling one full turn along the ground is laid out in full, with
// copies of the diameter beneath it: three fit, and a bit, whatever the size
// of the wheel. The wheel can be rolled along its trail.

import { C, tint } from "../draw.ts";
import { add, clamp, fmt, polar, sub, TAU, vec } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import bikeWheelComputerImage from "../../images/bike-wheel-computer.svg";
import cableDrumTurnsImage from "../../images/cable-drum-turns.svg";
import cakeRibbonImage from "../../images/cake-ribbon.svg";
import crochetFlatCircleImage from "../../images/crochet-flat-circle.svg";
import trundleWheelImage from "../../images/trundle-wheel.svg";

const START_X = -7.2;
const GROUND_Y = -0.8;
const RULER_Y = GROUND_Y - 0.9;
const DIAMETER = C.gold;
const LEFTOVER = C.orange;

export default lesson((s) => {
  const d = s.slider({ label: "d =", at: vec(START_X, -4.3), width: 4, min: 1.5, max: 4, value: 2.6, step: 0.1 });

  // How much of one full turn the wheel has rolled, 0 to 1. Kept as a fraction
  // so that a wheel parked at the end stays at the end when it is resized.
  let turn = 0.35;
  const centreAt = (t: number) => vec(START_X + t * Math.PI * d.value, GROUND_Y + d.value / 2);
  const start = centreAt(turn);
  const wheel = s.point(start.x, start.y, {
    constrain: (p) => {
      turn = clamp((p.x - START_X) / (Math.PI * d.value), 0, 1);
      return centreAt(turn);
    },
  });

  return {
    idea: {
      title: "Pi, the circumference over the diameter",
      text: "A wheel rolled through one full turn lays its whole rim flat along the ground, so its trail is exactly as long as the circumference $C$. Copies of the diameter $d$ laid beneath the trail fit three times, with about $0.14$ of a diameter left over, and that is so for every size of wheel. The number of diameters is $\\pi \\approx 3.14$, so $C = \\pi d = 2\\pi r$.",
    },

    likes: [
      {
        title: "Walking round a pond",
        text: "However big a round pond is, walking all the way round it is just over three times as far as rowing straight across through the middle. A bigger pond makes both trips longer by the same factor, so that ratio never changes: it is $\\pi$.",
      },
      {
        title: "Rolling a coin along a ruler",
        text: "Mark a point on a coin's edge and roll it one full turn along a ruler: the distance it travels is its circumference, the rim laid out flat. Lay the coin's width along that distance and it fits just over three times, whichever coin you use.",
      },
    ],

    uses: [
      {
        title: "A trundle wheel",
        text: "Groundskeepers and surveyors measure distances with a trundle wheel, a wheel on a handle that clicks once per turn. A wheel whose circumference is exactly $1$ metre has diameter $\\frac{1}{\\pi} \\approx 0.318$ metres, so each click means one metre walked.",
        tags: ["navigation", "sport"],
        image: {
          src: trundleWheelImage,
          caption: "A trundle wheel: one turn of a wheel with a 1 metre circumference rolls exactly 1 metre along the ground.",
          alt: "A person pushes a wheel on a handle across the grass. The wheel's rim is traced in gold, and a gold line marked 1 runs along the ground behind it, the length of one turn.",
        },
      },
      {
        title: "A bike computer",
        text: "A cycle computer counts turns of the wheel using a magnet on a spoke, and you tell it the wheel's circumference. A wheel about $0.67$ metres across rolls $\\pi \\times 0.67 \\approx 2.1$ metres per turn, so $1000$ turns is about $2.1$ km.",
        tags: ["travel", "sport"],
        image: {
          src: bikeWheelComputerImage,
          caption: "A bike computer: each turn of a wheel about 0.67 metres across rolls π times that, about 2.1 metres.",
          alt: "A bicycle with a small screen on the handlebars and a magnet on a front-wheel spoke. The front wheel is ringed in gold, with a gold diameter marked 0.67.",
        },
      },
      {
        title: "Ribbon round a cake",
        text: "To tie a ribbon round a round cake $20$ cm across, you need $\\pi \\times 20 \\approx 63$ cm of ribbon, plus a little extra for the bow.",
        tags: ["home"],
        image: {
          src: cakeRibbonImage,
          caption: "Ribbon round a cake: a cake 20 cm across needs about π × 20, or 63 cm, of ribbon to go once round.",
          alt: "A round iced cake with a candle on a plate, a pink ribbon and bow round its middle. A gold diameter marked 20 crosses the top, and the ribbon's path is traced in gold and marked 63.",
        },
      },
      {
        title: "Crocheting a flat circle",
        text: "A crocheted circle lies flat when every round adds the same number of stitches, usually $6$ in single crochet: $6$, $12$, $18$ and so on, so round $n$ has $6n$. Each round makes the radius one stitch taller, which adds $2\\pi \\approx 6.3$ stitch heights to the circumference, and a single crochet stitch is about as wide as it is tall. Double crochet stitches are about twice as tall, so a flat circle in double crochet adds $12$ a round instead.",
        tags: ["fiber-arts", "trade-tricks"],
        image: {
          src: crochetFlatCircleImage,
          caption: "A crocheted flat circle: each round adds one stitch height to the radius and so about 2π stitches to the circumference, which is why it grows by 6 stitches a round.",
          alt: "A pink and purple crocheted disc of four rounds seen from above, with stitch marks and the counts 6, 12, 18 and 24 out from the centre, six dashed gold lines where the increases stack, and a crochet hook and yarn at the right.",
        },
      },
      {
        title: "Cable left on a drum",
        text: "The cable on a drum can be estimated by counting its turns. One turn round a barrel $40$ cm across, measured to the middle of the cable, holds $\\pi \\times 0.40 \\approx 1.26$ metres, so a layer of $20$ turns is about $25$ metres. Each layer further out wraps a slightly wider circle, so its turns hold a little more.",
        tags: ["electrical"],
        image: {
          src: cableDrumTurnsImage,
          caption: "Cable on a drum: each turn round a barrel 40 cm across holds π × 0.40, about 1.26 metres, of cable.",
          alt: "A wooden cable drum seen from the front, with red cable wound in turns between its two flanges and running off to the floor at the right. One turn is traced as a dashed gold ellipse marked 1.26, and a gold bracket marks the barrel 40 across.",
        },
      },
    ],

    draw(g) {
      wheel.set(centreAt(turn));
      const r = d.value / 2;
      const around = Math.PI * d.value;
      const rolled = turn * TAU; // radians the wheel has turned, clockwise
      const end = START_X + around;
      const tick = g.px(8);

      // Ground, with the whole turn's trail laid out on it.
      g.segment(vec(START_X - 0.5, GROUND_Y), vec(7.7, GROUND_Y), { color: C.faint, width: 2 });
      for (const x of [START_X, end]) {
        g.segment(vec(x, GROUND_Y - tick), vec(x, GROUND_Y + tick), { color: C.dim, width: 2 });
      }
      g.segment(vec(START_X, GROUND_Y), vec(end, GROUND_Y), { color: g.accent, width: 5, term: "circumference" });

      // The wheel, with a diameter that turns as it rolls.
      const mark = polar(wheel, r, -Math.PI / 2 - rolled);
      g.circle(wheel, r, { color: g.accent, width: 4, fill: tint(g.accent, 0.08) });
      g.segment(mark, sub(add(wheel, wheel), mark), { color: DIAMETER, width: 3, term: "diameter" });
      g.point(mark, { color: g.accent });

      // Copies of the diameter laid along the trail.
      for (let i = 0; i < 3; i++) {
        const a = vec(START_X + i * d.value, RULER_Y);
        const b = vec(a.x + d.value, RULER_Y);
        g.segment(a, b, { color: DIAMETER, width: 4, term: "diameter" });
        g.segment(vec(b.x, RULER_Y - tick), vec(b.x, RULER_Y + tick), { color: DIAMETER, width: 2 });
        g.along(a, b, "d", { color: DIAMETER, offset: -18 });
      }
      g.segment(vec(START_X, RULER_Y - tick), vec(START_X, RULER_Y + tick), { color: DIAMETER, width: 2 });
      g.segment(vec(START_X + 3 * d.value, RULER_Y), vec(end, RULER_Y), { color: LEFTOVER, width: 4 });
      g.segment(vec(end, RULER_Y), vec(end, GROUND_Y), { color: C.dim, width: 1.5, dash: [4, 4] });
      g.label(vec(end, RULER_Y), "+ 0.14 d", { color: LEFTOVER, size: 14, align: "left", dx: 10 });
    },

    readout() {
      const r = d.value / 2;
      return [
        { label: "Diameter", tex: `d = 2r = 2(${fmt(r, 2)}) = ${term("diameter", fmt(d.value, 2))}` },
        { label: "Circumference, the trail", tex: `C = \\pi d = 2\\pi r = ${term("circumference", fmt(Math.PI * d.value, 2))}` },
      ];
    },

    key() {
      const around = Math.PI * d.value;
      return {
        label: "The same for every circle",
        tex: `\\frac{C}{d} = \\frac{${term("circumference", fmt(around, 2))}}{${term("diameter", fmt(d.value, 2))}} = ${fmt(around / d.value, 4)}\\ldots`,
        tone: "good",
      };
    },
  };
});
