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

export const front: SVGTemplateResult = svg`${fireflies}`;
