import { svg, type TemplateResult } from "lit";

import {
  across,
  atLevel,
  byFiguresDone,
  dusk,
  duskLevel,
  type Layer,
  LEFT,
  renderLandscape,
  type SkyStar,
  skyStars,
  wideSkyStars,
  WIDTH,
} from "../../../art/landscape/landscape";
import { round } from "../../../utils/numbers";
import { mulberry32 } from "../../../utils/random";
import type { SceneProgress } from "../../theme";
import { aurora, auroraDefs } from "./aurora";
import { lake, lakeDefs } from "./lake";
import { FAR, NEAR, peakDefs, renderRidge, SHORE } from "./peaks";
import { renderSpruce } from "./spruce";

/** How much light is left on the peaks, by the number of animals asleep. */
export const alpenglowLevel = byFiguresDone([1, 0.6, 0.32, 0.1]);

const SKY_STARS: readonly SkyStar[] = [
  [36, 52, 1.4, 3.1],
  [92, 120, 1, 4.2],
  [128, 34, 1.7, 2.7],
  [262, 60, 1.2, 3.8],
  [326, 28, 1.8, 5.1],
  [352, 118, 1.1, 3.6],
  [60, 176, 1, 4.6],
  [230, 168, 0.9, 2.9],
  [168, 80, 0.8, 4.9],
  [300, 132, 1, 3.3],
];

const WIDE_SKY_STARS = wideSkyStars(23, 40, 220);

/** A row of little spruces along the far shore, seeded so it looks the same every time. */
const shoreTrees = (() => {
  const random = mulberry32(11);
  return across(13, 400).map((x) => {
    const height = 14 + random() * 22;
    const at = round(x + random() * 8);
    return renderSpruce(at, SHORE + 3, round(height), 0.24);
  });
})();

/** The meadow the animals stand on, and the darker slope in front where the end text goes. */
const MEADOW = `M${LEFT} 456C-300 444 60 466 200 454S640 444 ${LEFT + WIDTH} 458V1300H${LEFT}Z`;
const SLOPE = `M${LEFT} 620C-200 596 80 612 200 606S600 592 ${LEFT + WIDTH} 616V1300H${LEFT}Z`;

/** Below the bottom of the tallest phones (21:9), so the big spruces at the edges reach it. */
const EDGE_TREE_BASE = 920;

/** x, base and height; only beside the viewBox, for wide screens. */
const ALONG_THE_MEADOW = [
  [-200, 510, 300],
  [-420, 520, 380],
  [-640, 510, 320],
  [600, 510, 300],
  [820, 520, 360],
  [1040, 510, 300],
] as const;

const valley = svg`
  <g fill="#161c4a">${shoreTrees}</g>
  ${lake}
  <path d=${MEADOW} fill="#1a2052"></path>
  <g fill="#10143a">
    ${ALONG_THE_MEADOW.map(([x, base, height]) => renderSpruce(x, base, height, 0.17))}
  </g>
  <path d=${SLOPE} fill="#11163e"></path>
  <g fill="#0b0e2c">
    ${renderSpruce(-14, EDGE_TREE_BASE, EDGE_TREE_BASE - 140, 0.15)}
    ${renderSpruce(414, EDGE_TREE_BASE, EDGE_TREE_BASE - 200, 0.15)}
  </g>
`;

const sky = svg`
  <defs>
    <linearGradient id="mountains-sky" gradientUnits="userSpaceOnUse" x1="0" y1="-400" x2="0"
      y2=${SHORE}>
      <stop offset="0" stop-color="#060a24"></stop>
      <stop offset=".5" stop-color="#121a4c"></stop>
      <stop offset=".8" stop-color="#2a2c6c"></stop>
      <stop offset="1" stop-color="#4a3f80"></stop>
    </linearGradient>
    <radialGradient id="mountains-dusk-glow">
      <stop offset="0" stop-color="#ff9fa8" stop-opacity=".55"></stop>
      <stop offset=".5" stop-color="#d77fb0" stop-opacity=".2"></stop>
      <stop offset="1" stop-color="#d77fb0" stop-opacity="0"></stop>
    </radialGradient>
    ${peakDefs}
    ${auroraDefs}
    ${lakeDefs}
  </defs>
  <rect x=${LEFT} y="-400" width=${WIDTH} height=${SHORE + 400} fill="url(#mountains-sky)"></rect>
  ${skyStars([...SKY_STARS, ...WIDE_SKY_STARS])}
`;

/**
 * The last light on the peaks fades and the valley darkens with every animal that falls asleep;
 * at the end the northern lights come out to keep watch.
 */
const layers: readonly Layer[] = [
  sky,
  atLevel("alpenglow", svg`
    <ellipse cx="200" cy="360" rx="420" ry="140" fill="url(#mountains-dusk-glow)"></ellipse>
  `),
  aurora,
  ...renderRidge(FAR, "#454a8c", "#d4d6f6", 290),
  ...renderRidge(NEAR, "#2c3070", "#b7bbe8", 330),
  valley,
  dusk("#020414"),
];

export const renderBackdrop = ({ done }: SceneProgress): TemplateResult =>
  renderLandscape(layers, { alpenglow: alpenglowLevel(done), dusk: duskLevel(done) });
