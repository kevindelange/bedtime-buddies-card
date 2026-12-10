import { svg, type SVGTemplateResult } from "lit";

import { atLevel, REACH } from "../../../art/landscape/landscape";
import type { Point } from "../../../art/layout";
import { range, round } from "../../../utils/numbers";
import { mulberry32 } from "../../../utils/random";

/** Where the far shore meets the lake; the mountains stand just behind it. */
export const SHORE = 402;

export interface Ridge {
  peaks: readonly Point[];
  base: number;
}

/** Jagged peaks beside the viewBox, seeded, so a wide screen still looks at mountains. */
const widePeaks = (from: number, to: number, high: number, low: number, seed: number): Point[] => {
  const random = mulberry32(seed);
  const count = Math.ceil(Math.abs(to - from) / 46);
  const stride = (to - from) / count;
  return range(1, 1, count).map((index) => ({
    x: round(from + index * stride + (random() - 0.5) * 16),
    y: round(index % 2 === 0 ? low + random() * 30 : high + random() * 50),
  }));
};

export const FAR: Ridge = {
  base: SHORE + 4,
  peaks: [
    ...widePeaks(-40, -REACH - 40, 230, 300, 31).reverse(),
    { x: -40, y: 330 },
    { x: 10, y: 278 },
    { x: 40, y: 300 },
    { x: 86, y: 226 },
    { x: 110, y: 256 },
    { x: 132, y: 240 },
    { x: 166, y: 292 },
    { x: 206, y: 264 },
    { x: 240, y: 282 },
    { x: 290, y: 200 },
    { x: 318, y: 236 },
    { x: 340, y: 222 },
    { x: 372, y: 272 },
    { x: 410, y: 244 },
    { x: 450, y: 302 },
    ...widePeaks(450, 450 + REACH + 40, 230, 300, 37),
  ],
};

export const NEAR: Ridge = {
  base: SHORE + 4,
  peaks: [
    ...widePeaks(-60, -REACH - 40, 280, 350, 41).reverse(),
    { x: -60, y: 330 },
    { x: -12, y: 292 },
    { x: 28, y: 322 },
    { x: 58, y: 310 },
    { x: 100, y: 362 },
    { x: 150, y: 386 },
    { x: 250, y: 382 },
    { x: 296, y: 350 },
    { x: 334, y: 300 },
    { x: 360, y: 318 },
    { x: 404, y: 282 },
    { x: 446, y: 326 },
    ...widePeaks(446, 446 + REACH + 40, 280, 350, 43),
  ],
};

export const outline = ({ peaks, base }: Ridge): string => {
  const [first] = peaks;
  const last = peaks[peaks.length - 1];
  if (!first || !last) return "";
  const line = peaks.map(({ x, y }) => `L${x} ${y}`).join("");
  return `M${first.x} ${base}${line}L${last.x} ${base}Z`;
};

/** A point `depth` below `peak` on its slope towards `to`. */
const down = (peak: Point, to: Point, depth: number): Point => {
  const share = Math.min(1, depth / Math.max(1, to.y - peak.y));
  return { x: round(peak.x + (to.x - peak.x) * share), y: round(peak.y + (to.y - peak.y) * share) };
};

/** Snow on every peak higher than `below` that stands out, with a ragged lower edge. */
export const snowCaps = ({ peaks }: Ridge, below: number, depth: number): string =>
  peaks
    .flatMap((peak, index) => {
      const left = peaks[index - 1];
      const right = peaks[index + 1];
      const standsOut = left && right && peak.y < below && peak.y < left.y && peak.y < right.y;
      return standsOut
        ? [{ peak, from: down(peak, left, depth), to: down(peak, right, depth) }]
        : [];
    })
    // The snow's lower edge runs from one side of the peak to the other.
    .map(({ peak, from, to }) => {
      const along = (share: number, dip: number): string =>
        `${round(from.x + (to.x - from.x) * share)} ${round(from.y + (to.y - from.y) * share + dip)}`;
      return `M${peak.x} ${peak.y}L${from.x} ${from.y}L${along(0.3, -7)}L${along(0.55, 4)}`
        + `L${along(0.75, -5)}L${to.x} ${to.y}Z`;
    })
    .join("");

/** The shaded east face of every peak. */
const shade = ({ peaks, base }: Ridge): string =>
  peaks
    .flatMap((peak, index) => {
      const right = peaks[index + 1];
      if (!right || right.y <= peak.y) return [];
      const foot = round(peak.x + (right.x - peak.x) * 0.25);
      return [`M${peak.x} ${peak.y}L${right.x} ${right.y}L${foot} ${base}Z`];
    })
    .join("");

/** The last light of the day on the peaks (level `alpenglow`). */
export const peakDefs = svg`
  <linearGradient id="mountains-glow" gradientUnits="userSpaceOnUse" x1="0" y1="200" x2="0"
    y2="350">
    <stop offset="0" stop-color="#ffa0a8" stop-opacity=".62"></stop>
    <stop offset=".55" stop-color="#e08ab4" stop-opacity=".2"></stop>
    <stop offset="1" stop-color="#e08ab4" stop-opacity="0"></stop>
  </linearGradient>
`;

export const renderRidge = (
  ridge: Ridge,
  fill: string,
  snow: string,
  below: number,
): SVGTemplateResult => {
  const shape = outline(ridge);
  return svg`
    <path d=${shape} fill=${fill}></path>
    <path d=${shade(ridge)} fill="#0a0d2a" opacity=".22"></path>
    <path d=${snowCaps(ridge, below, 26)} fill=${snow}></path>
    ${atLevel("alpenglow", svg`<path d=${shape} fill="url(#mountains-glow)"></path>`)}
  `;
};
