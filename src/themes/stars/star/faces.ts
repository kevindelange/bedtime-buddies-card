import { svg, type SVGTemplateResult } from "lit";

import { BLUSH, INK } from "../../../art/palette";

const closedEyes = (color: string): SVGTemplateResult => svg`
  <path d="M-16 1 Q-11 6 -6 1 M6 1 Q11 6 16 1" fill="none" stroke=${color}
    stroke-width="2.6" stroke-linecap="round"></path>
`;

const blush = svg`
  <ellipse cx="-19" cy="11" rx="5" ry="3" fill=${BLUSH} opacity=".55"></ellipse>
  <ellipse cx="19" cy="11" rx="5" ry="3" fill=${BLUSH} opacity=".55"></ellipse>
`;

const smile = svg`
  <path d="M-6 10 Q0 16 6 10" fill="none" stroke=${INK} stroke-width="2.6"
    stroke-linecap="round"></path>
`;

export const sleepingFace = svg`<g class="face">${closedEyes("#3d4378")}</g>`;

/**
 * `.is-watch` moves the eyes down with a CSS transition, so the same face is used throughout. The
 * eyes come last: drawn over moving eyes, the blush got a layer of its own when they started to
 * move, and on Android it blinked.
 */
export const awakeFace = svg`
  <g class="face">
    ${blush}${smile}
    <g class="eyes">
      <circle cx="-11" cy="1" r="4.4" fill=${INK}></circle>
      <circle cx="11" cy="1" r="4.4" fill=${INK}></circle>
      <g class="glints">
        <circle cx="-9.6" cy="-0.6" r="1.5" fill="#fff"></circle>
        <circle cx="12.4" cy="-0.6" r="1.5" fill="#fff"></circle>
      </g>
    </g>
  </g>
`;
