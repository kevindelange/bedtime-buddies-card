import { svg } from "lit";

import type { Animal } from "../../../art/animal/animal";
import { blush, oneBlush, openEyes } from "../../../art/animal/parts";
import { INK } from "../../../art/palette";

const FUR = "#9a6640";
const BELLY = "#b98a5e";
const FACE = "#dcb68e";
const DARK = "#6b452c";
const TAIL = "#5e4130";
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

/**
 * Sits up on its tail with a twig; asleep, it lies on its belly with its chin on its paws, face
 * and teeth to the front and its flat tail behind, so it still reads as a beaver.
 */
export const beaver: Animal = {
  at: { x: 310, y: 534 },
  scale: 1.2,
  z: { x: 6, y: -16 },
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
    <ellipse cy="36" rx="46" ry="5" fill="#05071c" opacity=".3"></ellipse>
    ${tail("translate(38 21) rotate(-18) scale(1.3)")}
    <ellipse cx="6" cy="18" rx="28" ry="16" fill=${FUR}></ellipse>
    <ellipse cx="22" cy="31" rx="8" ry="4.5" fill=${DARK}></ellipse>
    <circle cx="-24" cy="-6" r="5" fill=${DARK}></circle>
    <circle cx="4" cy="-6" r="5" fill=${DARK}></circle>
    <ellipse cx="-20" cy="25" rx="7.5" ry="4.5" fill=${DARK}></ellipse>
    <ellipse cx="0" cy="25" rx="7.5" ry="4.5" fill=${DARK}></ellipse>
    <ellipse cx="-10" cy="7" rx="18" ry="15.5" fill=${FUR}></ellipse>
    <ellipse cx="-10" cy="14" rx="10.5" ry="7" fill=${FACE}></ellipse>
    <ellipse cx="-10" cy="10" rx="3.8" ry="2.7" fill=${NOSE}></ellipse>
    <rect x="-13.3" y="15.5" width="6.6" height="5.8" rx="1.5" fill=${TEETH}></rect>
    <path d="M-10 15.5v5.8" stroke="#d8c7a4" stroke-width="1"></path>
    <path d="M-21 3Q-18.5 5.8-16 3M-4 3Q-1.5 5.8 1 3" fill="none" stroke=${INK}
      stroke-width="2.2" stroke-linecap="round"></path>
    ${oneBlush(-23, 12)}
    ${oneBlush(3, 12)}
  `,
};
