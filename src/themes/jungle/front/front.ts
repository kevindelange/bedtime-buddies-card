import { svg, type SVGTemplateResult } from "lit";

/** They keep watch, so they light up when the animals are asleep (`.settled`). */
const FIREFLIES = [
  [60, 250],
  [150, 200],
  [262, 236],
  [340, 300],
  [40, 380],
  [180, 370],
  [250, 520],
  [130, 500],
  [330, 500],
  [90, 620],
] as const;

const fireflies = FIREFLIES.map(([x, y], i) => svg`
  <g class="firefly" transform="translate(${x} ${y})" style="--delay:${i * 0.35}s">
    <g class="drift" style="--d:${6 + (i % 4)}s;--dx:${8 + (i % 3) * 4}px;--dy:${6 + (i % 2) * 6}px">
      <g class="pulse">
        <circle r="11" fill="url(#jungle-firefly)"></circle>
        <circle r="1.8" fill="#fbffd6"></circle>
      </g>
    </g>
  </g>
`);

/** `[x, y, angle, scale, sway classes]`; a leaf grows up from its base at 0,0. */
const LEAVES = [
  [-14, 790, 32, 1.25, ""],
  [40, 800, 10, 1.05, "late"],
  [414, 790, -32, 1.25, "late"],
  [362, 806, -8, 1, ""],
  [-20, -16, 148, 1.05, "top"],
  [30, -30, 172, 0.75, "top late"],
  [420, -16, -150, 1.1, "top late"],
] as const;

const leaf = ([x, y, angle, scale, sway]: (typeof LEAVES)[number]): SVGTemplateResult => svg`
  <g class=${`sway ${sway}`}>
    <g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
      <path d="M0 0C-38-30-46-100 0-150C46-100 38-30 0 0Z"></path>
      <path d="M0-4V-138M0-38L-24-60M0-38L24-60M0-76L-26-98M0-76L26-98M0-112L-15-127M0-112L15-127"
        fill="none" stroke="#174238" stroke-width="2.4" stroke-linecap="round"></path>
    </g>
  </g>
`;

/** Big leaves around the edges, like curtains, and the fireflies. */
export const front: SVGTemplateResult = svg`
  ${fireflies}
  <g fill="#0b2723">${LEAVES.map(leaf)}</g>
`;
