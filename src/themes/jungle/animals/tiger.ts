import { svg } from "lit";

import type { Animal } from "../../../art/animal/animal";
import { blush, oneBlush, openEyes } from "../../../art/animal/parts";
import { INK } from "../../../art/palette";

const FUR = "#f39a4a";
const PAW = "#f7b26f";
const CREAM = "#fff1df";
const STRIPE = "#5a3420";
const EAR = "#ffb3a7";
const NOSE = "#e2706a";

/** Sits up with a swinging tail; asleep, it lies on its belly over the branch. */
export const tiger: Animal = {
  at: { x: 186, y: 432 },
  z: { x: -6, y: -14 },
  awake: svg`
    <g class="tail">
      <path d="M16 30C26 42 24 58 15 66" fill="none" stroke=${FUR} stroke-width="6"
        stroke-linecap="round"></path>
      <path d="M19 60C18 63 17 65 15 66" fill="none" stroke=${STRIPE} stroke-width="6"
        stroke-linecap="round"></path>
      <path d="M21 44l5 1M22 52l5 2" stroke=${STRIPE} stroke-width="2.6"
        stroke-linecap="round"></path>
    </g>
    <ellipse cy="14" rx="20" ry="21" fill=${FUR}></ellipse>
    <ellipse cy="18" rx="11" ry="13" fill=${CREAM}></ellipse>
    <path d="M-19 6q7 2 8 7M-20 17q7 1 8 6M19 6q-7 2-8 7M20 17q-7 1-8 6" fill="none"
      stroke=${STRIPE} stroke-width="2.8" stroke-linecap="round"></path>
    <ellipse cx="-9" cy="32" rx="7.5" ry="5" fill=${PAW}></ellipse>
    <ellipse cx="9" cy="32" rx="7.5" ry="5" fill=${PAW}></ellipse>
    <circle cx="-17" cy="-36" r="8" fill=${FUR}></circle>
    <circle cx="-17" cy="-36" r="4" fill=${EAR}></circle>
    <circle cx="17" cy="-36" r="8" fill=${FUR}></circle>
    <circle cx="17" cy="-36" r="4" fill=${EAR}></circle>
    <ellipse cy="-20" rx="24" ry="21" fill=${FUR}></ellipse>
    <path d="M0-40v7M-7-39l2 6M7-39l-2 6M-24-19l7 2M-24-11h7M24-19l-7 2M24-11h-7"
      stroke=${STRIPE} stroke-width="2.7" stroke-linecap="round"></path>
    <ellipse cy="-9" rx="11" ry="8" fill=${CREAM}></ellipse>
    <ellipse cy="-13.5" rx="3.6" ry="2.5" fill=${NOSE}></ellipse>
    <path d="M-5-8Q-2.5-5 0-8Q2.5-5 5-8" fill="none" stroke=${INK} stroke-width="2"
      stroke-linecap="round"></path>
    ${openEyes(9, -23)}
    ${blush(15, -12, 4, 2.4)}
  `,
  asleep: svg`
    <path d="M32 26C42 38 40 54 31 62" fill="none" stroke=${FUR} stroke-width="6"
      stroke-linecap="round"></path>
    <path d="M35 56C34 59 33 61 31 62" fill="none" stroke=${STRIPE} stroke-width="6"
      stroke-linecap="round"></path>
    <path d="M-14 30C-16 38-16 44-15 48M18 30C20 38 20 44 19 48" fill="none" stroke=${FUR}
      stroke-width="8" stroke-linecap="round"></path>
    <ellipse cx="4" cy="22" rx="32" ry="13" fill=${FUR}></ellipse>
    <path d="M-10 10q3 6 0 11M2 9q3 6 0 11M14 9q3 6 0 11M26 11q3 5 0 9" fill="none"
      stroke=${STRIPE} stroke-width="2.8" stroke-linecap="round"></path>
    <ellipse cx="-24" cy="28" rx="13" ry="5" fill=${PAW}></ellipse>
    <circle cx="-36" cy="-4" r="7" fill=${FUR}></circle>
    <circle cx="-36" cy="-4" r="3.4" fill=${EAR}></circle>
    <circle cx="-14" cy="-6" r="7" fill=${FUR}></circle>
    <circle cx="-14" cy="-6" r="3.4" fill=${EAR}></circle>
    <ellipse cx="-25" cy="12" rx="20" ry="17" fill=${FUR}></ellipse>
    <path d="M-25-4v6M-31-3l2 5M-19-3l-2 5" stroke=${STRIPE} stroke-width="2.6"
      stroke-linecap="round"></path>
    <ellipse cx="-25" cy="20" rx="9" ry="6.5" fill=${CREAM}></ellipse>
    <ellipse cx="-25" cy="16" rx="3" ry="2.1" fill=${NOSE}></ellipse>
    <path d="M-35 10Q-32 13-29 10M-21 10Q-18 13-15 10" fill="none" stroke=${INK}
      stroke-width="2.4" stroke-linecap="round"></path>
    ${oneBlush(-38, 17)}
    ${oneBlush(-12, 17)}
  `,
};
