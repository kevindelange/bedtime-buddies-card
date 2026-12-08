import { svg } from "lit";

import type { Animal } from "../../../art/animal/animal";
import { blush, INK, oneBlush, openEyes } from "../../../art/animal/parts";

const FUR = "#9a6640";
const BELLY = "#b98a5e";
const FACE = "#dcb68e";
const DARK = "#6b452c";
const TAIL = "#4d3426";
const SCALES = "#382418";
const TEETH = "#fff6e0";
const NOSE = "#3a2522";
const STICK = "#7d5634";

const tail = (transform: string) => svg`
  <g transform=${transform}>
    <ellipse rx="22" ry="8.5" fill=${TAIL}></ellipse>
    <path d="M-12-5l5 10M-4-7l5 13M4-7l5 13M12-5l4 9" stroke=${SCALES} stroke-width="1.4"
      stroke-linecap="round" opacity=".7"></path>
  </g>
`;

/** Sits up on its tail with a twig; asleep, it curls up under its tail like a blanket. */
export const beaver: Animal = {
  at: { x: 310, y: 534 },
  scale: 1.2,
  z: { x: -12, y: -14 },
  awake: svg`
    <ellipse cy="36" rx="36" ry="5" fill="#05071c" opacity=".3"></ellipse>
    ${tail("translate(26 30) rotate(-10)")}
    <ellipse cy="10" rx="22" ry="24" fill=${FUR}></ellipse>
    <ellipse cy="15" rx="13" ry="16" fill=${BELLY}></ellipse>
    <ellipse cx="-11" cy="32" rx="8.5" ry="5" fill=${DARK}></ellipse>
    <ellipse cx="11" cy="32" rx="8.5" ry="5" fill=${DARK}></ellipse>
    <path d="M-22 4L20-4" stroke=${STICK} stroke-width="4" stroke-linecap="round"></path>
    <ellipse cx="25" cy="-8" rx="6" ry="3.2" transform="rotate(-30 25 -8)" fill="#5e8f5a"></ellipse>
    <circle cx="-9" cy="1" r="5.5" fill=${FUR}></circle>
    <circle cx="9" cy="-2" r="5.5" fill=${FUR}></circle>
    <circle cx="-15" cy="-36" r="5.5" fill=${DARK}></circle>
    <circle cx="15" cy="-36" r="5.5" fill=${DARK}></circle>
    <ellipse cy="-22" rx="19" ry="17" fill=${FUR}></ellipse>
    <ellipse cy="-13" rx="12" ry="8" fill=${FACE}></ellipse>
    <ellipse cy="-17.5" rx="4.2" ry="3" fill=${NOSE}></ellipse>
    <rect x="-3.6" y="-11" width="7.2" height="6.5" rx="1.6" fill=${TEETH}></rect>
    <path d="M0-11v6.5" stroke="#d8c7a4" stroke-width="1"></path>
    ${openEyes(8, -25, 3.6)}
    ${blush(13, -13, 3.4, 2)}
  `,
  asleep: svg`
    <ellipse cy="36" rx="40" ry="5" fill="#05071c" opacity=".3"></ellipse>
    <ellipse cy="18" rx="30" ry="17" fill=${FUR}></ellipse>
    <circle cx="-26" cy="4" r="4.8" fill=${DARK}></circle>
    <ellipse cx="-19" cy="17" rx="16" ry="14" fill=${FUR}></ellipse>
    <ellipse cx="-23" cy="23" rx="9" ry="6" fill=${FACE}></ellipse>
    <ellipse cx="-27" cy="20" rx="2.8" ry="2.1" fill=${NOSE}></ellipse>
    <rect x="-25" y="26" width="4.4" height="3.8" rx="1" fill=${TEETH}></rect>
    <path d="M-25 12Q-22.5 14.5-20 12" fill="none" stroke=${INK} stroke-width="2.2"
      stroke-linecap="round"></path>
    ${oneBlush(-14, 20)}
    ${tail("translate(12 13) rotate(-14) scale(1.15 1.25)")}
  `,
};
