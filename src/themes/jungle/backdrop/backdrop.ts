import { svg, type SVGTemplateResult, type TemplateResult } from "lit";

import {
  byFiguresDone,
  dusk,
  LEFT,
  renderLandscape,
  type SkyStar,
  skyStars,
  WIDTH,
} from "../../../art/landscape/landscape";
import type { SceneProgress } from "../../theme";
import { canopy } from "./canopy";
import { bushes } from "./foliage";
import { plants } from "./plants";
import { tree } from "./tree";

/** By the number of animals asleep. */
export const sunsetOpacity = byFiguresDone([1, 0.62, 0.34, 0.12]);
export const duskOpacity = byFiguresDone([0, 0.12, 0.22, 0.3]);

const DISTANT_TRUNK = "#1c3036";
const GROUND = "#0f2523";

/** In the gap in the canopy; the rest of the sky is behind leaves. */
const SKY_STARS: readonly SkyStar[] = [
  [250, 40, 1.3, 3.1],
  [336, 58, 1, 4.2],
  [282, 170, 1.1, 2.7],
  [362, 128, 0.9, 3.8],
  [228, 104, 0.8, 4.6],
  [310, 210, 1, 3.3],
  [246, 186, 1.2, 5.1],
  [350, 200, 0.9, 2.9],
];

/** Trees further away, fading into the mist, as [x, width]; their crowns are in the canopy. */
const DISTANT_TREES = [
  [-250, 22],
  [-130, 16],
  [-40, 20],
  [226, 14],
  [262, 22],
  [372, 18],
  [480, 24],
  [620, 16],
] as const;

const distantTrees = svg`<g fill=${DISTANT_TRUNK}>${DISTANT_TREES.map(([x, w]) => svg`<path d=${
  `M${x - w * 0.8} 600C${x - w * 0.5} 420 ${x - w * 0.5} 200 ${x - w * 0.4}-100`
  + `H${x + w * 0.4}C${x + w * 0.5} 200 ${x + w * 0.5} 420 ${x + w * 0.8} 600Z`}></path>`)}</g>`;

const defs = svg`
  <defs>
    <radialGradient id="jungle-sunset">
      <stop offset="0" stop-color="#ffb46e" stop-opacity=".9"></stop>
      <stop offset=".45" stop-color="#ff925e" stop-opacity=".34"></stop>
      <stop offset="1" stop-color="#ff8f5e" stop-opacity="0"></stop>
    </radialGradient>
    <linearGradient id="jungle-mist" x2="0" y2="1">
      <stop offset="0" stop-color="#3f6c74" stop-opacity="0"></stop>
      <stop offset=".6" stop-color="#3f6c74" stop-opacity=".55"></stop>
      <stop offset="1" stop-color="#3f6c74" stop-opacity=".7"></stop>
    </linearGradient>
  </defs>
`;

const GROUND_PATH = `M${LEFT} 700C-200 690 40 708 200 700S600 694 ${LEFT + WIDTH} 702V1400H${LEFT}Z`;

/** The further back, the lighter and bluer in the mist. */
const far = bushes({ seed: 31, line: 474, size: 18, fill: "#23495a", rim: "#2d5867" });
const middle = bushes({ seed: 43, line: 566, size: 26, fill: "#173842", rim: "#25505a" });
const near = bushes({ seed: 47, line: 640, size: 36, fill: "#11292b", rim: "#1a3b3c" });

const sunset = (done: number): SVGTemplateResult => svg`
  <g class="sunset" style="opacity:${sunsetOpacity(done)}">
    <ellipse cx="230" cy="560" rx="440" ry="240" fill="url(#jungle-sunset)"></ellipse>
  </g>
`;

/**
 * One big tree with the animals on its branches, a forest in layers behind it, the canopy above
 * and big leaves in front. The setting sun glows low behind the trees; it fades and the jungle
 * darkens with every animal.
 */
export const renderBackdrop = ({ done }: SceneProgress): TemplateResult => renderLandscape(svg`
  ${defs}
  ${skyStars(SKY_STARS)}
  ${far}
  <rect x=${LEFT} y="300" width=${WIDTH} height="400" fill="url(#jungle-mist)"></rect>
  ${sunset(done)}
  ${distantTrees}
  ${middle}
  ${near}
  <path d=${GROUND_PATH} fill=${GROUND}></path>
  ${tree}
  ${canopy}
  ${plants}
  ${dusk("#020a12", duskOpacity(done))}
`);
