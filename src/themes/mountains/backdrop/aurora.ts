import { svg } from "lit";

import { LEFT, WIDTH } from "../../../art/landscape/landscape";
import { range, round } from "../../../utils/numbers";

/** A wavy ribbon of northern light across the whole sky, between `top` and `bottom`. */
const ribbon = (top: number, bottom: number, phase: number): string => {
  const xs = range(LEFT + 400, 140, Math.ceil((WIDTH - 800) / 140) + 1);
  const wave = (x: number, base: number, size: number): number =>
    round(base + Math.sin(x / 130 + phase) * size);
  const start = xs[0] ?? 0;
  const lower = xs.map((x) => `L${x} ${wave(x, bottom, 26)}`).join("");
  const upper = [...xs].reverse().map((x) => `L${x} ${wave(x, top, 34)}`).join("");
  return `M${start} ${wave(start, top, 34)}${lower}${upper}Z`;
};

export const auroraDefs = svg`
  <linearGradient id="mountains-aurora" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="#5dffb5" stop-opacity="0"></stop>
    <stop offset=".1" stop-color="#5dffb5" stop-opacity=".8"></stop>
    <stop offset=".45" stop-color="#3fd6c8" stop-opacity=".36"></stop>
    <stop offset="1" stop-color="#8f7bff" stop-opacity="0"></stop>
  </linearGradient>
  <linearGradient id="mountains-aurora-high" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="#8f7bff" stop-opacity="0"></stop>
    <stop offset=".2" stop-color="#b48cff" stop-opacity=".4"></stop>
    <stop offset="1" stop-color="#ff8fd0" stop-opacity="0"></stop>
  </linearGradient>
`;

/** The northern lights, which keep watch once everyone is asleep (`.settled`). */
export const aurora = svg`
  <g class="aurora">
    <path class="ribbon" d=${ribbon(20, 210, 0)} fill="url(#mountains-aurora)"
      opacity=".95"></path>
    <path class="ribbon late" d=${ribbon(60, 184, 2.1)} fill="url(#mountains-aurora)"
      opacity=".7"></path>
    <path class="ribbon slow" d=${ribbon(-10, 150, 4.2)} fill="url(#mountains-aurora-high)"
      opacity=".6"></path>
  </g>
`;
