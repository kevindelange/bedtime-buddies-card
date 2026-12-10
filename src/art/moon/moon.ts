import { svg, type SVGTemplateResult } from "lit";

import type { Point } from "../layout";
import { BLUSH } from "../palette";

export const moonDefs = svg`
  <linearGradient id="moon-fill" gradientUnits="userSpaceOnUse" x1="-44" y1="-44" x2="44" y2="44">
    <stop offset="0" stop-color="#fffbe8"></stop>
    <stop offset=".5" stop-color="#ffeaa0"></stop>
    <stop offset="1" stop-color="#f6cf62"></stop>
  </linearGradient>
  <mask id="moon-cut" maskUnits="userSpaceOnUse" x="-60" y="-60" width="120" height="120">
    <rect x="-60" y="-60" width="120" height="120" fill="#fff"></rect>
    <circle cx="20" cy="-8" r="38" fill="#000"></circle>
  </mask>
  <filter id="moon-glow" x="-1" y="-1" width="3" height="3">
    <feGaussianBlur stdDeviation="16"></feGaussianBlur>
  </filter>
`;

const MOON_INK = "#5c3a12";

/** Where the moon rises unless a theme puts it elsewhere: above the middle figure. */
const HIGH_IN_THE_SKY: Point = { x: 196, y: 112 };

/** A sleeping crescent moon around `at`, which rises at the end; see the styles. */
export const renderMoon = ({ x, y }: Point = HIGH_IN_THE_SKY): SVGTemplateResult => svg`
  <g transform="translate(${x} ${y})">
    <g class="moon">
      <g class="moon-rock">
        <circle r="58" fill="#ffeaa0" opacity=".3" filter="url(#moon-glow)"></circle>
        <g mask="url(#moon-cut)">
          <circle r="44" fill="url(#moon-fill)"></circle>
          <circle cx="-32" cy="-26" r="2.4" fill="#f0c85a" opacity=".55"></circle>
          <circle cx="-30" cy="24" r="3.4" fill="#f0c85a" opacity=".5"></circle>
          <circle cx="-8" cy="36" r="2.4" fill="#f0c85a" opacity=".5"></circle>
        </g>
        <!-- Face in profile on the inner edge: eye, mouth, blush. -->
        <path d="M-31.5 -13 Q-27.5 -7.5 -23.5 -13" fill="none" stroke=${MOON_INK}
          stroke-width="3" stroke-linecap="round"></path>
        <path d="M-12.8 12.5 C-15.5 14.6 -21 15.2 -27 11.2" fill="none" stroke=${MOON_INK}
          stroke-width="2.4" stroke-linecap="round"></path>
        <ellipse cx="-31" cy="0" rx="3.8" ry="2.4" fill=${BLUSH} opacity=".55"></ellipse>
      </g>
    </g>
  </g>
`;
