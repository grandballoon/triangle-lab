// Arcs and sectors. An arc has a measure (its central angle θ) and a length
// (rθ, the same fraction of the circumference that θ is of a full turn). The
// sector is that same fraction of the disc, ½r²θ. Its partner, the circular
// segment, has a lesson of its own (circular-segment).

import { C, tint } from "../draw.ts";
import { angleOf, clamp, fmt, onSegment, polar, sub, TAU, toDeg, vec, wrapAngle } from "../geo.ts";
import { lesson, term } from "../scene.ts";
import runningTrackStaggerImage from "../../images/running-track-stagger.svg";
import spiderOrbWebImage from "../../images/spider-orb-web.svg";
import sprinklerLawnSectorImage from "../../images/sprinkler-lawn-sector.svg";
import vinylRecordGrooveImage from "../../images/vinyl-record-groove.svg";

const O = vec(0, 0.4);
const R_MIN = 1.6;
const R_MAX = 3.5;
const MIN_ARC = 0.2; // radians: the arc is never empty and never the whole circle
const SECTOR = C.gold;

export default lesson((s) => {
  const A = s.point(O.x + 2.8, O.y, {
    label: "A",
    constrain: onSegment(vec(O.x + R_MIN, O.y), vec(O.x + R_MAX, O.y)),
  });
  const radius = (): number => A.x - O.x;
  const B = s.point(O.x - 1, O.y + 2.6, {
    label: "B",
    constrain: (p) => polar(O, radius(), clamp(wrapAngle(angleOf(sub(p, O))), MIN_ARC, TAU - MIN_ARC)),
  });

  /** Radius and central angle, with B brought back onto the resized circle. */
  const figure = () => {
    B.set(B);
    const r = radius();
    const theta = wrapAngle(angleOf(sub(B, O)));
    return { r, theta, sector: (r * r * theta) / 2 };
  };

  return {
    idea: {
      title: "Arcs and sectors",
      text: "An arc's measure is its central angle $\\theta$, the share of a full turn it spans, whatever the radius. Its length and its sector are that same share of the whole circle: the arc is $\\frac{\\theta}{2\\pi}$ of the circumference $2\\pi r$, so its length is $r\\theta$ with $\\theta$ in radians, and the gold sector is $\\frac{\\theta}{2\\pi}$ of the disc $\\pi r^2$, so its area is $\\tfrac12 r^2\\theta$. At one radian, the arc is exactly as long as the radius.",
    },

    likes: [
      {
        title: "Cutting a slice of cake",
        text: "Cut a slice with a $60^\\circ$ angle and you have one sixth of the cake, whatever its size: the angle sets the fraction, just as $\\theta$ sets the arc's measure. The cake's size then decides how much that fraction is: a bigger cake gives a longer edge, growing with $r$, and more cake, growing with $r^2$.",
      },
      {
        title: "Swinging a gate",
        text: "A gate swinging open a quarter turn sweeps a quarter-circle sector across the path. The latch at the far end travels much further than a point near the hinge, though both turn through the same angle: arc length is the radius times the angle.",
      },
    ],

    uses: [
      {
        title: "Staggered starts on a running track",
        text: "On a standard track each lane is $1.22$ metres wider than the last, so on each half-circle bend a runner one lane out goes about $\\pi \\times 1.22 \\approx 3.8$ metres further. That is why the $400$ metre start is staggered: outer runners start ahead, so everyone runs the same distance.",
        tags: ["sport"],
        image: {
          src: runningTrackStaggerImage,
          caption: "A running track's bend: each outer lane's half-circle is about 3.8 metres longer, so the 400 metre start is staggered to even out the distance.",
          alt: "Top-down view of a red running track bending round a green infield, with four runners starting at staggered marks and the inner and outer lane half-circles traced in gold.",
        },
      },
      {
        title: "A sprinkler in a corner",
        text: "A sprinkler in the corner of a lawn, set to sweep a quarter turn, $\\frac{\\pi}{2}$, with a $6$ metre throw, waters a sector of $\\tfrac12 \\cdot 6^2 \\cdot \\frac{\\pi}{2} \\approx 28$ square metres.",
        tags: ["gardening"],
        image: {
          src: sprinklerLawnSectorImage,
          caption: "A corner sprinkler sweeping a quarter turn with a 6 metre throw waters a quarter-circle sector of lawn, about 28 square metres.",
          alt: "Top-down rectangular lawn with a sprinkler in one corner and a blue quarter-circle of watered grass outlined in gold, its radius marked 6.",
        },
      },
      {
        title: "How fast a record's groove runs",
        text: "An LP turns at $33\\tfrac13$ turns a minute, so each second it turns $33\\tfrac13 \\div 60$ of a turn, $200^\\circ$, or about $3.49$ radians. Near the rim, $14.6$ cm from the centre, that is an arc of $14.6 \\times 3.49 \\approx 51$ cm of groove passing the needle every second; near the label, $6$ cm out, it is only about $21$ cm. The music at the end of a side is packed into less than half as much groove, which is why it can sound a little less crisp.",
        tags: ["music"],
        image: {
          src: vinylRecordGrooveImage,
          caption: "An LP at 33⅓ turns a minute: each second it turns 200°, so the groove passing the needle is a 200° arc, about 51 cm long near the rim and 21 cm near the label.",
          alt: "A black vinyl record with a red label and a tonearm resting near its rim. Two dashed gold arcs of 200° run round it, one near the rim marked 51 and one near the label marked 21.",
        },
      },
      {
        title: "The gaps in a spider's web",
        text: "An orb-weaving spider spins its radii out from the hub like spokes, then lays a spiral of sticky thread across them. In a web with $30$ radii spread evenly, neighbours are $12^\\circ$ apart, $\\frac{\\pi}{15}$ radians, so the spiral's span between two of them $15$ cm out is $15 \\times \\frac{\\pi}{15} = \\pi \\approx 3.1$ cm, but only about $0.6$ cm at $3$ cm from the hub. The same angle opens onto a longer arc the further out it is measured, so the gaps between radii widen towards the edge.",
        tags: ["nature"],
        image: {
          src: spiderOrbWebImage,
          caption: "An orb web: neighbouring radii are the same angle apart all the way out, so the arc between them grows with its distance from the hub.",
          alt: "A spider's orb web hanging from a branch, with thirty pale radii and rings of spiral thread, and a brown spider at the hub. Two neighbouring radii are traced as dashed gold lines, with short solid gold arcs between them near the rim, marked 3.1, and near the hub, marked 0.6.",
        },
      },
    ],

    draw(g) {
      const { r, theta } = figure();

      g.circle(O, r, { color: C.faint, width: 2 });
      g.sector(O, r, 0, theta, { fill: tint(SECTOR, 0.3), stroke: null, term: "sector", feature: "area" });
      g.segment(O, A, { color: C.ink });
      g.segment(O, B, { color: C.ink });
      g.along(O, A, `r = ${fmt(r, 2)}`, { offset: -16 });
      g.arc(O, r, 0, theta, { color: g.accent, width: 5, term: "arc" });
      g.label(polar(O, r + g.px(24), theta / 2), fmt(r * theta, 2), { color: g.accent });
      g.angleMark(O, 0, theta, { color: SECTOR, r: 30, label: `${fmt(toDeg(theta))}°`, square: false });
      g.point(O, { label: "O" });
    },

    readout() {
      const { r, theta, sector } = figure();
      const deg = toDeg(theta);
      return [
        { label: "Arc measure", tex: `\\theta = ${fmt(deg)}^\\circ = ${fmt(theta, 2)} \\text{ rad}` },
        {
          label: "As a fraction of the circumference",
          tex: `\\tfrac{${fmt(deg)}^\\circ}{360^\\circ} \\cdot 2\\pi r = ${fmt((deg / 360) * TAU * r, 2)}`,
          tone: "good",
        },
        { label: "Sector", tex: `\\tfrac12 r^2\\theta = ${term("sector", fmt(sector, 2))}` },
      ];
    },

    key() {
      const { r, theta } = figure();
      return { label: "Arc length", tex: `r\\theta = (${fmt(r, 2)})(${fmt(theta, 2)}) = ${term("arc", fmt(r * theta, 2))}` };
    },
  };
});
