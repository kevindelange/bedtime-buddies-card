import { svg, type SVGTemplateResult } from "lit";

/** Offset and opacity: a disc blurred to a soft edge, which is half-way at 0.61. */
const PROFILE: readonly (readonly [number, number])[] = [
  [0, 1],
  [0.3, 0.98],
  [0.45, 0.84],
  [0.61, 0.5],
  [0.76, 0.16],
  [0.92, 0.02],
  [1, 0],
];

/**
 * Stops for a <radialGradient> that looks like a blurred disc. A blur filter looks the same, but
 * the browser works it out again with every frame something near it moves; on Android parts of the
 * drawing then flashed black.
 */
export const softEdge = (color: string): SVGTemplateResult => svg`
  ${PROFILE.map(([offset, opacity]) => svg`
    <stop offset=${offset} stop-color=${color} stop-opacity=${opacity}></stop>
  `)}
`;
