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

/**
 * [x, y, width at the top, width at the floor]: falling in from under the leaves and through the
 * gap, across the whole scene.
 */
const SHAFTS = [
  [-20, 80, 44, 150],
  [70, 60, 60, 190],
  [170, -20, 46, 160],
  [262, -60, 56, 180],
] as const;

/**
 * The last sunlight, falling in soft shafts. Each fades towards its edges (its gradient runs
 * across it) and, through the mask, towards the floor; a blur would cost too much on a phone.
 */
const shafts = svg`<g mask="url(#jungle-shaft-fade)">${SHAFTS.map(([x, y, top, bottom]) => svg`
  <path transform="translate(${x} ${y}) rotate(-17)" fill="url(#jungle-shaft)"
    d=${`M${-top / 2} 0H${top / 2}L${bottom / 2} 680H${-bottom / 2}Z`}></path>`)}</g>`;

const defs = svg`
  <defs>
    <radialGradient id="jungle-sunset">
      <stop offset="0" stop-color="#ffab6a" stop-opacity=".7"></stop>
      <stop offset=".45" stop-color="#ff8f5e" stop-opacity=".25"></stop>
      <stop offset="1" stop-color="#ff8f5e" stop-opacity="0"></stop>
    </radialGradient>
    <linearGradient id="jungle-shaft">
      <stop offset="0" stop-color="#ffb27a" stop-opacity="0"></stop>
      <stop offset=".2" stop-color="#ffb27a" stop-opacity=".03"></stop>
      <stop offset=".4" stop-color="#ffb27a" stop-opacity=".11"></stop>
      <stop offset=".5" stop-color="#ffb27a" stop-opacity=".13"></stop>
      <stop offset=".6" stop-color="#ffb27a" stop-opacity=".11"></stop>
      <stop offset=".8" stop-color="#ffb27a" stop-opacity=".03"></stop>
      <stop offset="1" stop-color="#ffb27a" stop-opacity="0"></stop>
    </linearGradient>
    <linearGradient id="jungle-shaft-fall" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".2"></stop>
      <stop offset=".25" stop-color="#fff"></stop>
      <stop offset="1" stop-color="#fff" stop-opacity="0"></stop>
    </linearGradient>
    <mask id="jungle-shaft-fade" maskUnits="userSpaceOnUse" x=${LEFT} y="-100" width=${WIDTH}
      height="900">
      <rect x=${LEFT} width=${WIDTH} height="680" fill="url(#jungle-shaft-fall)"></rect>
    </mask>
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

const sunset = (asleep: number): SVGTemplateResult => svg`
  <g class="sunset" style="opacity:${sunsetOpacity(asleep)}">
    <ellipse cx="250" cy="540" rx="320" ry="170" fill="url(#jungle-sunset)"></ellipse>
  </g>
`;

/**
 * One big tree with the animals on its branches, a forest in layers behind it, the canopy above
 * and big leaves in front. The last sunlight fades and the jungle darkens with every animal.
 */
export const renderBackdrop = (asleep: number): TemplateResult => renderLandscape(svg`
  ${defs}
  ${skyStars(SKY_STARS)}
  ${far}
  <rect x=${LEFT} y="300" width=${WIDTH} height="400" fill="url(#jungle-mist)"></rect>
  ${sunset(asleep)}
  ${distantTrees}
  ${middle}
  ${near}
  <g class="sunset" style="opacity:${sunsetOpacity(asleep)}">${shafts}</g>
  <path d=${GROUND_PATH} fill=${GROUND}></path>
  ${tree}
  ${canopy}
  ${plants}
  ${dusk("#020a12", duskOpacity(asleep))}
`);
