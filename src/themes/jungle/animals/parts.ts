import { svg, type SVGTemplateResult } from "lit";

import type { Point } from "../../../art/layout";

/** The same ink and blush as the stars' faces, so the themes look like one family. */
export const INK = "#3a2550";
const BLUSH = "#ff8a8a";

/** Two eyes with a glint, at ±`dx`. */
export const openEyes = (dx: number, y: number, r = 4): SVGTemplateResult => svg`
  <circle cx=${-dx} cy=${y} r=${r} fill=${INK}></circle>
  <circle cx=${dx} cy=${y} r=${r} fill=${INK}></circle>
  <circle cx=${1.3 - dx} cy=${y - 1.4} r="1.4" fill="#fff"></circle>
  <circle cx=${1.3 + dx} cy=${y - 1.4} r="1.4" fill="#fff"></circle>
`;

/** Two blushes at ±`dx`. */
export const blush = (dx: number, y: number, rx = 4.4, ry = 2.6): SVGTemplateResult => svg`
  <ellipse cx=${-dx} cy=${y} rx=${rx} ry=${ry} fill=${BLUSH} opacity=".55"></ellipse>
  <ellipse cx=${dx} cy=${y} rx=${rx} ry=${ry} fill=${BLUSH} opacity=".55"></ellipse>
`;

export const oneBlush = (x: number, y: number): SVGTemplateResult => svg`
  <ellipse cx=${x} cy=${y} rx="3.8" ry="2.3" fill=${BLUSH} opacity=".55"></ellipse>
`;

/** Floating up from a sleeping animal; see `.z` in the styles. */
export const zzz = ({ x, y }: Point): SVGTemplateResult => svg`
  <g fill="#fff6d5" font-weight="700">
    <text class="z" x=${x} y=${y} font-size="12">z</text>
    <text class="z" x=${x} y=${y} font-size="16">z</text>
  </g>
`;
