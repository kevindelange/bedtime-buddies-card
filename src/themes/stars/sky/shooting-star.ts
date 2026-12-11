import { svg, type SVGTemplateResult } from "lit";

/** Now and then, once the night has come; see the styles. */
export const shootingStar: SVGTemplateResult = svg`
  <defs>
    <linearGradient id="shooting-tail" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"></stop>
      <stop offset="1" stop-color="#fff" stop-opacity=".9"></stop>
    </linearGradient>
  </defs>
  <g transform="translate(20 40) rotate(24)">
    <g class="shooting-star">
      <rect x="-70" y="-1.2" width="70" height="2.4" rx="1.2" fill="url(#shooting-tail)"></rect>
      <circle r="2.6" fill="#fff"></circle>
    </g>
  </g>
`;
