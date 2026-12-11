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

export const fireflyDefs = svg`
  <radialGradient id="jungle-firefly">
    <stop offset="0" stop-color="#f6ffa8" stop-opacity=".95"></stop>
    <stop offset=".35" stop-color="#e4ff7a" stop-opacity=".35"></stop>
    <stop offset="1" stop-color="#e4ff7a" stop-opacity="0"></stop>
  </radialGradient>
`;

/** Each one its own way, so they never move together. */
const drift = (index: number): string =>
  `--d:${6 + (index % 4)}s;--dx:${8 + (index % 3) * 4}px;--dy:${6 + (index % 2) * 6}px`;

export const fireflies: SVGTemplateResult = svg`${FIREFLIES.map(([x, y], index) => svg`
  <g class="firefly" transform="translate(${x} ${y})" style="--delay:${index * 0.35}s">
    <g class="drift" style=${drift(index)}>
      <g class="pulse">
        <circle r="11" fill="url(#jungle-firefly)"></circle>
        <circle r="1.8" fill="#fbffd6"></circle>
      </g>
    </g>
  </g>
`)}`;
