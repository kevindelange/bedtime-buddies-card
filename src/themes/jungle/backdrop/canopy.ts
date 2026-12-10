import { svg, type SVGTemplateResult } from "lit";

import { across, LEFT, WIDTH } from "../../../art/landscape/landscape";
import { range, round } from "../../../utils/numbers";
import { mulberry32 } from "../../../utils/random";
import { cluster } from "./foliage";

const LEAVES = { rim: "#1a3f34", back: "#0a1e1c", front: "#0e2622", inside: "#12302a" };

/** Where the canopy opens up, and the moon rises at the end. */
export const GAP = 272;

const smoothstep = (from: number, to: number, x: number): number => {
  const progress = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return progress * progress * (3 - 2 * progress);
};

/** How low the canopy hangs: rolling and uneven, and open above the moon. */
export const canopyEdge = (x: number): number => {
  const level = 82 + Math.sin(x / 47) * 22 + Math.sin(x / 19 + 1) * 10 + Math.sin(x / 113) * 16;
  const away = x < GAP ? GAP - x : (x - GAP) * 1.25;
  return -60 + (level + 60) * smoothstep(60, 130, away);
};

const DOWNWARD = [-30, 210] as const;
const ALL_ROUND = [0, 360] as const;

/** One layer: solid down to its edge, with clusters of leaves hanging below it. */
const layer = (seed: number, fill: string, drop: number, size: number): SVGTemplateResult => {
  const random = mulberry32(seed);
  const clusters = across(size * 0.7).map((x) => {
    const radius = size * (0.55 + random() * 0.7);
    const cx = x + random() * size * 0.4;
    const cy = canopyEdge(cx) + drop + (random() - 0.4) * size * 0.6;
    return cluster(cx, cy, radius, random, DOWNWARD);
  }).join("");
  const edge = across(10).map((x) => `L${x} ${round(canopyEdge(x) + drop - size * 0.3)}`).join("");
  return svg`<path d=${`${clusters}M${LEFT}-500${edge}L${LEFT + WIDTH}-500Z`} fill=${fill}></path>`;
};

/** Leaves inside the canopy, a shade lighter, so it reads as foliage and not as one dark mass. */
const inside = (() => {
  const random = mulberry32(57);
  return across(34)
    .filter((x) => canopyEdge(x) >= 30)
    .flatMap((x) => range(0, 1, 2).map(() => {
      const y = -10 + random() * (canopyEdge(x) - 30);
      return cluster(x + random() * 30, y, 14 + random() * 12, random, ALL_ROUND);
    }))
    .join("");
})();

export const canopy: SVGTemplateResult = svg`
  ${layer(51, LEAVES.rim, 14, 30)}
  ${layer(52, LEAVES.back, 2, 32)}
  ${layer(53, LEAVES.front, -14, 28)}
  <path d=${inside} fill=${LEAVES.inside}></path>
`;
