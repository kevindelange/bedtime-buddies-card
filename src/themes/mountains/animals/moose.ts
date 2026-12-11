import { svg, type SVGTemplateResult } from "lit";

import type { Animal } from "../../../art/animal/animal";
import { blush, openEyes } from "../../../art/animal/parts";
import { INK } from "../../../art/palette";

const FUR = "#76503a";
const LEGS = "#57392a";
const CHEST = "#8a6046";
const MUZZLE = "#a1704f";
const EAR = "#c99a7c";
const ANTLER = "#e4cf9f";
const HOOF = "#32221c";

/** A young moose's small antlers, the left one; the right one is its mirror image. */
const antler = svg`
  <path d="M-11-40C-16-48-22-52-29-53" fill="none" stroke=${ANTLER} stroke-width="5"
    stroke-linecap="round"></path>
  <path d="M-26-50C-36-47-43-54-42-63L-38-59L-37-67L-33-61L-30-68L-27-60C-25-56-25-52-26-50Z"
    fill=${ANTLER}></path>
`;

const head = (eyes: SVGTemplateResult): SVGTemplateResult => svg`
  <g transform="scale(-1 1)">${antler}</g>
  ${antler}
  <ellipse cx="-22" cy="-34" rx="10" ry="5" transform="rotate(-24 -22 -34)" fill=${FUR}></ellipse>
  <ellipse cx="-22" cy="-34" rx="5.5" ry="2.4" transform="rotate(-24 -22 -34)" fill=${EAR}></ellipse>
  <ellipse cx="22" cy="-34" rx="10" ry="5" transform="rotate(24 22 -34)" fill=${FUR}></ellipse>
  <ellipse cx="22" cy="-34" rx="5.5" ry="2.4" transform="rotate(24 22 -34)" fill=${EAR}></ellipse>
  <ellipse cy="-22" rx="18" ry="22" fill=${FUR}></ellipse>
  <ellipse cy="-6" rx="16" ry="13" fill=${MUZZLE}></ellipse>
  <path d="M-7-7q-2 2-1.5 4.5M7-7q2 2 1.5 4.5" fill="none" stroke=${HOOF} stroke-width="2.6"
    stroke-linecap="round"></path>
  <path d="M-3.5 4Q0 6 3.5 4" fill="none" stroke=${INK} stroke-width="1.8"
    stroke-linecap="round"></path>
  ${eyes}
  ${blush(14, -16, 3.6, 2.2)}
`;

/** Stands on its long legs and looks around; asleep, it lies down with its legs folded. */
export const moose: Animal = {
  at: { x: 206, y: 494 },
  scale: 1.2,
  z: { x: 26, y: -34 },
  awake: svg`
    <ellipse cy="50" rx="40" ry="5" fill="#05071c" opacity=".3"></ellipse>
    <path d="M-20 18V46M20 18V46" stroke=${LEGS} stroke-width="9" stroke-linecap="round"></path>
    <ellipse cy="14" rx="34" ry="21" fill=${FUR}></ellipse>
    <ellipse cy="19" rx="16" ry="13" fill=${CHEST}></ellipse>
    <path d="M-9 26V47M9 26V47" stroke=${LEGS} stroke-width="10" stroke-linecap="round"></path>
    <ellipse cx="-9" cy="49" rx="6" ry="3" fill=${HOOF}></ellipse>
    <ellipse cx="9" cy="49" rx="6" ry="3" fill=${HOOF}></ellipse>
    <ellipse cy="-8" rx="11" ry="14" fill=${FUR}></ellipse>
    <g transform="translate(0 -10)">${head(openEyes(8.5, -28, 3.6))}</g>
  `,
  asleep: svg`
    <ellipse cy="50" rx="48" ry="5" fill="#05071c" opacity=".3"></ellipse>
    <ellipse cy="32" rx="40" ry="17" fill=${FUR}></ellipse>
    <ellipse cx="-22" cy="46" rx="14" ry="5.5" fill=${LEGS}></ellipse>
    <ellipse cx="22" cy="46" rx="14" ry="5.5" fill=${LEGS}></ellipse>
    <g transform="translate(-2 32) rotate(-10)">
      ${head(svg`<path d="M-13-28q3.5 3 7 0M6-28q3.5 3 7 0" fill="none" stroke=${INK}
        stroke-width="2.4" stroke-linecap="round"></path>`)}
    </g>
  `,
};
