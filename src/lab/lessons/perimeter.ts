// The perimeter of a triangle: the distance all the way round its edge. The
// whole edge is lit, each side labelled with its length, and the key number
// is their sum, p = a + b + c.

import { fmt } from "../geo.ts";
import { perimeterOf } from "../kit/triangle-parts.ts";
import { CAPTION_AT, labelSides, stageTriangle } from "../kit/triangle-stage.ts";
import { lesson, term } from "../scene.ts";
import buntingFlagBindingImage from "../../images/bunting-flag-binding.svg";
import fencingPlotImage from "../../images/fencing-plot.svg";
import quiltBindingImage from "../../images/quilt-binding.svg";

export default lesson((s) => {
  const t = stageTriangle(s);

  return {
    idea: {
      title: "The perimeter",
      text: "The perimeter of a triangle is the distance all the way round its edge: from $A$ to $B$, on to $C$ and back to $A$. The lit edge is that whole walk, so its length is the three sides added together, $p = a + b + c$. However the corners move, the perimeter is the sum of the three labelled sides.",
    },

    likes: [
      {
        title: "Walking round the block",
        text: "Walk once round a triangular block and back to your front door, and the distance on your step counter is the perimeter: each street's length added on as you finish it. Your total only ever grows, one side at a time, exactly like the distance walked here.",
      },
    ],

    uses: [
      {
        title: "Buying fencing",
        text: "A triangular corner plot has sides of $9$, $12$ and $15$ metres. Fencing it all the way round takes $9 + 12 + 15 = 36$ metres of fence, which is what you would order before allowing a little extra for posts and offcuts.",
        tags: ["gardening", "home"],
        image: {
          src: fencingPlotImage,
          caption: "Fencing a corner plot: sides of 9, 12 and 15 metres add up to 36 metres of fence all the way round.",
          alt: "A triangular plot enclosed by a wooden post-and-rail fence, its sides labelled 9, 12 and 15, with the fence line traced in dashed gold.",
        },
      },
      {
        title: "Binding the edge of a quilt",
        text: "Quilters finish a quilt by sewing a strip of fabric, the binding, all the way round its edge. To know how long a strip to cut, they add up the lengths of every side, the perimeter, and then add some extra for turning the corners and joining the ends.",
        tags: ["fiber-arts"],
        image: {
          src: quiltBindingImage,
          caption: "Binding a quilt: the strip sewn round its edge must be as long as the perimeter, plus a little extra for the corners and the join.",
          alt: "A quilt of coloured triangle patches with a red binding strip round its edge, and a dashed gold line tracing the whole edge.",
        },
      },
      {
        title: "Binding bunting flags",
        text: "When each triangular flag of a string of fabric bunting has its raw edges finished with bias binding, the binding runs all the way round the flag. A flag $20$ centimetres across the top with two sloping sides of $25$ centimetres has a perimeter of $20 + 25 + 25 = 70$ centimetres. Ten flags then take $7$ metres of binding, plus a little extra for folding round each point.",
        tags: ["fiber-arts", "home"],
        image: {
          src: buntingFlagBindingImage,
          caption: "Binding bunting flags: the binding goes all the way round each flag, so each one takes its perimeter, 20 + 25 + 25 = 70 centimetres.",
          alt: "A string of five coloured triangular bunting flags with pale bound edges, the middle flag's edge traced in dashed gold and labelled 20, 25 and 25.",
        },
      },
    ],

    draw(g) {
      const corners = t.corners();
      g.polygon(corners, { color: g.accent, width: 5, fill: "rgba(255, 255, 255, 0.04)", term: "perimeter" });
      labelSides(g, corners, (name, length) => `${name} = ${fmt(length, 2)}`, g.accent);
      g.label(CAPTION_AT, "Perimeter: the distance all the way round, p = a + b + c.", { size: 16 });
    },

    key() {
      return { label: "Perimeter", tex: `p = a + b + c = ${term("perimeter", fmt(perimeterOf(t.corners()), 2))}` };
    },
  };
});
