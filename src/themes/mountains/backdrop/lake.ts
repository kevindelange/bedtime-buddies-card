import { svg } from "lit";

import { LEFT, WIDTH } from "../../../art/landscape/landscape";
import { aurora } from "./aurora";
import { FAR, outline, SHORE } from "./peaks";

const LAKE = `M${LEFT} ${SHORE}H${LEFT + WIDTH}V490H${LEFT}Z`;

/** x, y and length of a glint on the water. */
const SHIMMER = [
  [60, 426, 26],
  [150, 438, 18],
  [232, 422, 30],
  [318, 434, 22],
  [384, 424, 16],
  [-120, 430, 28],
  [-330, 422, 24],
  [520, 432, 26],
  [700, 424, 22],
] as const;

export const lakeDefs = svg`
  <linearGradient id="mountains-lake" gradientUnits="userSpaceOnUse" x1="0" y1=${SHORE}
    x2="0" y2="470">
    <stop offset="0" stop-color="#2a3f7e"></stop>
    <stop offset="1" stop-color="#1c2a5c"></stop>
  </linearGradient>
  <clipPath id="mountains-lake-clip"><path d=${LAKE}></path></clipPath>
`;

/** The far mountains and, at the end, the northern lights mirrored in the water. */
export const lake = svg`
  <path d=${LAKE} fill="url(#mountains-lake)"></path>
  <g clip-path="url(#mountains-lake-clip)">
    <g transform="translate(0 ${2 * SHORE}) scale(1 -1)" opacity=".16">
      <path d=${outline(FAR)} fill="#8f93d8"></path>
    </g>
    <g transform="translate(0 473) scale(1 -.3)">${aurora}</g>
    <g stroke="#c9d6ff" stroke-width="1.6" stroke-linecap="round">
      ${SHIMMER.map(([x, y, width], index) => svg`<path class="twinkle"
        style="--d:${3 + (index % 3)}s" d=${`M${x} ${y}h${width}`}></path>`)}
    </g>
  </g>
`;
