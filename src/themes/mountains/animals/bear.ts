import { svg } from "lit";

import type { Animal } from "../../../art/animal/animal";
import { blush, oneBlush, openEyes } from "../../../art/animal/parts";
import { INK } from "../../../art/palette";

const FUR = "#8b5a3c";
const BELLY = "#ad7a52";
const MUZZLE = "#e2bf98";
const EAR = "#d99f80";
const NOSE = "#3a2522";

/** Sits in the grass and rocks a little; asleep, it curls up with its head on its paws. */
export const bear: Animal = {
  at: { x: 92, y: 528 },
  scale: 1.2,
  z: { x: -14, y: -16 },
  awake: svg`
    <ellipse cy="38" rx="32" ry="5" fill="#05071c" opacity=".3"></ellipse>
    <ellipse cx="-14" cy="31" rx="11" ry="7.5" fill=${FUR}></ellipse>
    <ellipse cx="14" cy="31" rx="11" ry="7.5" fill=${FUR}></ellipse>
    <ellipse cy="12" rx="26" ry="25" fill=${FUR}></ellipse>
    <ellipse cy="16" rx="15" ry="16" fill=${BELLY}></ellipse>
    <ellipse cx="-14" cy="32" rx="5" ry="3.6" fill=${MUZZLE}></ellipse>
    <ellipse cx="14" cy="32" rx="5" ry="3.6" fill=${MUZZLE}></ellipse>
    <path d="M-21 0C-26 12-20 22-11 21M21 0C26 12 20 22 11 21" fill="none" stroke=${FUR}
      stroke-width="10" stroke-linecap="round"></path>
    <circle cx="-18" cy="-37" r="9" fill=${FUR}></circle>
    <circle cx="-18" cy="-37" r="4.5" fill=${EAR}></circle>
    <circle cx="18" cy="-37" r="9" fill=${FUR}></circle>
    <circle cx="18" cy="-37" r="4.5" fill=${EAR}></circle>
    <ellipse cy="-20" rx="25" ry="22" fill=${FUR}></ellipse>
    <ellipse cy="-9" rx="11.5" ry="8.5" fill=${MUZZLE}></ellipse>
    <ellipse cy="-13.5" rx="4.6" ry="3.2" fill=${NOSE}></ellipse>
    <path d="M-5-7.5Q-2.5-4.5 0-7.5Q2.5-4.5 5-7.5" fill="none" stroke=${INK} stroke-width="2"
      stroke-linecap="round"></path>
    ${openEyes(10, -24)}
    ${blush(16, -12, 4, 2.4)}
  `,
  asleep: svg`
    <ellipse cy="38" rx="44" ry="5" fill="#05071c" opacity=".3"></ellipse>
    <circle cx="40" cy="14" r="5" fill=${FUR}></circle>
    <ellipse cx="8" cy="18" rx="36" ry="19" fill=${FUR}></ellipse>
    <ellipse cx="30" cy="29" rx="12" ry="7.5" fill=${FUR}></ellipse>
    <ellipse cx="39" cy="29" rx="4" ry="5" fill=${MUZZLE}></ellipse>
    <ellipse cx="-20" cy="31" rx="15" ry="6" fill=${FUR}></ellipse>
    <circle cx="-38" cy="-2" r="7.5" fill=${FUR}></circle>
    <circle cx="-38" cy="-2" r="3.6" fill=${EAR}></circle>
    <circle cx="-14" cy="-4" r="7.5" fill=${FUR}></circle>
    <circle cx="-14" cy="-4" r="3.6" fill=${EAR}></circle>
    <ellipse cx="-26" cy="13" rx="21" ry="17" fill=${FUR}></ellipse>
    <ellipse cx="-27" cy="21" rx="9.5" ry="6.5" fill=${MUZZLE}></ellipse>
    <ellipse cx="-27" cy="17.5" rx="3.6" ry="2.5" fill=${NOSE}></ellipse>
    <path d="M-37 10Q-34 13-31 10M-23 10Q-20 13-17 10" fill="none" stroke=${INK}
      stroke-width="2.4" stroke-linecap="round"></path>
    ${oneBlush(-40, 17)}
    ${oneBlush(-14, 17)}
  `,
};
