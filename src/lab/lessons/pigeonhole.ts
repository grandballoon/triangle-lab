// The pigeonhole principle. Put p pigeons in h holes and some hole holds at
// least ⌈p/h⌉; in particular, more pigeons than holes means some hole holds
// two. Each is a proof by contradiction in one line. The finished figure
// spreads the pigeons as evenly as they go, and the fullest holes, in gold,
// still hold ⌈p/h⌉.

import { C, tint } from "../draw.ts";
import { fmt } from "../geo.ts";
import { box } from "../kit/proportions.ts";
import { lesson, term } from "../scene.ts";
import compressionPigeonholeImage from "../../images/compression-pigeonhole.svg";
import hairCountTwinsImage from "../../images/hair-count-twins.svg";

const HOLE = C.blue;
const BIRD = C.cyan;
const FULL = C.gold;

export default lesson((s) => {
  const pigeons = s.slider({ label: "pigeons:", at: { x: -7.6, y: -4.3 }, width: 3.6, min: 1, max: 24, value: 7, step: 1 });
  const holes = s.slider({ label: "holes:", at: { x: 1.6, y: -4.3 }, width: 3.6, min: 1, max: 8, value: 5, step: 1 });

  return {
    idea: {
      title: "The pigeonhole principle",
      text: "However $p$ pigeons go into $h$ holes, some hole holds at least $\\lceil p/h \\rceil$, the quotient rounded up: if every hole held fewer, all the holes together would hold fewer than $p$. Spreading them as evenly as they go, as here, is the best anyone can do, and the gold holes are still that full. In particular, more pigeons than holes means some hole holds two, so among 13 people two share a birth month.",
    },

    draw(g) {
      const [P, H] = [pigeons.value, holes.value];
      const width = Math.min(3.2, 14.6 / H - 0.25);
      const room = 14.6 / H;
      const x0 = -7.3;
      const floor = -2.6;
      const tall = 3.9;

      // Pigeon i goes in hole i mod h: as even a spread as there is.
      const count = Array.from({ length: H }, (_, j) => Math.floor(P / H) + (j < P % H ? 1 : 0));
      const most = Math.max(...count);

      const cols = Math.max(1, Math.floor(width / 0.4));
      for (let j = 0; j < H; j++) {
        const left = x0 + j * room + (room - width) / 2;
        const isFull = count[j] === most;
        const color = isFull ? FULL : HOLE;
        box(g, { x: left, y: floor }, { x: left + width, y: floor + tall }, { color, fill: tint(color, 0.08), width: 2, term: isFull ? "fullest" : undefined });
        g.label({ x: left + width / 2, y: floor }, String(count[j]), { color: isFull ? FULL : C.dim, size: 13, bold: true, dy: -14 });
        const rows = Math.max(1, Math.ceil(count[j] / cols));
        const rh = Math.min(0.4, (tall - 0.2) / rows);
        const cw = width / cols;
        for (let slot = 0; slot < count[j]; slot++) {
          const at = { x: left + cw * ((slot % cols) + 0.5), y: floor + 0.25 + rh * Math.floor(slot / cols) };
          g.point(at, { color: isFull ? FULL : BIRD, r: Math.min(6, rh * 14) });
        }
      }

      const head = (text: string, color: string, row = 0): void => {
        g.label({ x: 0, y: 3.9 - row * 0.7 }, text, { color, size: 17, bold: true });
      };
      head(`${P} pigeons, ${H} holes: ${P} ÷ ${H} = ${fmt(P / H, 2)}`, C.ink);
      head(`rounded up, ${most}: the fullest hole holds ${most}`, FULL, 1);
    },

    readout() {
      const [P, H] = [pigeons.value, holes.value];
      return [
        { label: "Even share", tex: `\\frac{${P}}{${H}} = ${fmt(P / H, 2)}`, tone: "dim" },
        { label: "More pigeons than holes", tex: P > H ? `${P} > ${H} \\text{, so some hole holds two}` : `${P} \\le ${H} \\text{, so no hole need hold two}`, tone: P > H ? "good" : "dim" },
      ];
    },

    key() {
      const [P, H] = [pigeons.value, holes.value];
      return { label: "Fullest hole", tex: `\\ge \\left\\lceil \\frac{${P}}{${H}} \\right\\rceil = ${term("fullest", String(Math.ceil(P / H)))}`, tone: "good" };
    },

    likes: [
      {
        title: "Socks in the dark",
        text: "A drawer holds black socks and white socks. Pull out three without looking and two must match: three socks, two colours.",
      },
      {
        title: "Musical chairs",
        text: "With one chair fewer than players, someone is left standing, or, if everyone squeezes in, two share a chair. Nobody needs to watch the game to know it.",
      },
    ],

    uses: [
      {
        title: "No compressor shrinks everything",
        text: "There are $2^n$ files of $n$ bits but only $2^n - 1$ files shorter than that. A compressor that made every file shorter would have to send two different files to the same short file, and then it could not tell them apart when unpacking. So any lossless compressor makes some files longer; it wins only on files with patterns.",
        tags: ["computing"],
        image: {
          src: compressionPigeonholeImage,
          caption: "Eight 3-bit files, only seven shorter ones: two files would have to share a short file.",
          alt: "Eight 3-bit files on the left, 000 to 111, with arrows to the seven shorter files on the right: the empty file, 0, 1, 00, 01, 10 and 11. Two arrows, in gold, land on the same short file.",
        },
      },
      {
        title: "Two heads with the same hair count",
        text: "A human head has at most about 150,000 hairs, and a city of a million people has more people than possible hair counts. So at least two people in the city have exactly the same number of hairs, and in fact at least $\\lceil 1000000 / 150001 \\rceil = 7$ do, though nobody could find them.",
        tags: ["health"],
        image: {
          src: hairCountTwinsImage,
          caption: "A million people and at most 150,001 hair counts from 0 to 150,000: at least seven people share a count.",
          alt: "A crowd of small head outlines beside a row of numbered boxes from 0 to 150,000, with seven heads gathered into one box outlined in gold.",
        },
      },
    ],
  };
});
