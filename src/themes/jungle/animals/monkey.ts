import { svg } from "lit";

import type { Animal } from "../../../art/animal/animal";
import { blush, openEyes } from "../../../art/animal/parts";
import { INK } from "../../../art/palette";

const FUR = "#b0794f";
const DARK = "#8d5d3b";
const FACE = "#f2d3ae";

/** Waves from the branch; asleep, it curls up into a ball with its tail around it. */
export const monkey: Animal = {
  at: { x: 262, y: 272 },
  z: { x: 18, y: -30 },
  awake: svg`
    <path d="M14 26C40 30 46 4 32-4C22-9 18 4 27 6" fill="none" stroke=${DARK}
      stroke-width="6" stroke-linecap="round"></path>
    <ellipse cy="14" rx="20" ry="22" fill=${FUR}></ellipse>
    <ellipse cy="18" rx="12" ry="14" fill=${FACE}></ellipse>
    <ellipse cx="-12" cy="32" rx="9" ry="6" fill=${FUR}></ellipse>
    <ellipse cx="12" cy="32" rx="9" ry="6" fill=${FUR}></ellipse>
    <path d="M-16 8C-26 18-22 30-12 30" fill="none" stroke=${FUR} stroke-width="8"
      stroke-linecap="round"></path>
    <g class="wave">
      <path d="M16 6C30 2 40-6 44-18" fill="none" stroke=${FUR} stroke-width="8"
        stroke-linecap="round"></path>
      <circle cx="45" cy="-22" r="6" fill=${FACE}></circle>
    </g>
    <circle cx="-25" cy="-22" r="10" fill=${FUR}></circle>
    <circle cx="-25" cy="-22" r="5.5" fill=${FACE}></circle>
    <circle cx="25" cy="-22" r="10" fill=${FUR}></circle>
    <circle cx="25" cy="-22" r="5.5" fill=${FACE}></circle>
    <circle cy="-22" r="23" fill=${FUR}></circle>
    <circle cx="-8" cy="-26" r="10.5" fill=${FACE}></circle>
    <circle cx="8" cy="-26" r="10.5" fill=${FACE}></circle>
    <ellipse cy="-14" rx="14" ry="10" fill=${FACE}></ellipse>
    ${openEyes(8, -26)}
    <path d="M-6-12Q0-6.5 6-12" fill="none" stroke=${INK} stroke-width="2.4"
      stroke-linecap="round"></path>
    ${blush(16, -15)}
  `,
  asleep: svg`
    <circle cy="14" r="23" fill=${FUR}></circle>
    <path d="M-22 22C-14 38 16 38 24 22C28 13 20 9 16 16" fill="none" stroke=${DARK}
      stroke-width="6" stroke-linecap="round"></path>
    <circle cx="-7" cy="26" r="5" fill=${FACE}></circle>
    <circle cx="7" cy="26" r="5" fill=${FACE}></circle>
    <g transform="rotate(-16 0 -8)">
      <circle cx="-22" cy="-12" r="9" fill=${FUR}></circle>
      <circle cx="-22" cy="-12" r="5" fill=${FACE}></circle>
      <circle cx="22" cy="-12" r="9" fill=${FUR}></circle>
      <circle cx="22" cy="-12" r="5" fill=${FACE}></circle>
      <circle cy="-10" r="21" fill=${FUR}></circle>
      <circle cx="-7" cy="-13" r="9.5" fill=${FACE}></circle>
      <circle cx="7" cy="-13" r="9.5" fill=${FACE}></circle>
      <ellipse cy="-3" rx="12.5" ry="9" fill=${FACE}></ellipse>
      <path d="M-12-13Q-8-9-4-13M4-13Q8-9 12-13" fill="none" stroke=${INK} stroke-width="2.4"
        stroke-linecap="round"></path>
      <path d="M-3-1Q0 1.5 3-1" fill="none" stroke=${INK} stroke-width="2"
        stroke-linecap="round"></path>
      ${blush(14, -4, 4, 2.4)}
    </g>
  `,
};
