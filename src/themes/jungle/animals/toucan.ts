import { svg } from "lit";

import type { Animal } from "../../../art/animal/animal";
import { oneBlush } from "../../../art/animal/parts";
import { INK } from "../../../art/palette";

export const toucanDefs = svg`
  <linearGradient id="jungle-beak" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#ff7a3d"></stop>
    <stop offset=".55" stop-color="#ffb347"></stop>
    <stop offset="1" stop-color="#ffd166"></stop>
  </linearGradient>
`;

const BODY = "#2b2747";
const WING = "#211d38";
const CHEST = "#fff1cf";
const EYE_RING = "#8ad3ff";
const FEET = "#ff9a5a";

/** Looks around from its branch; asleep, it tucks its beak under its wing. */
export const toucan: Animal = {
  at: { x: 330, y: 404 },
  z: { x: -22, y: -30 },
  awake: svg`
    <path d="M10 24L22 50L4 44Z" fill=${WING}></path>
    <ellipse cx="6" cy="6" rx="18" ry="26" fill=${BODY} transform="rotate(10 6 6)"></ellipse>
    <ellipse cx="13" cy="6" rx="10" ry="19" fill=${WING} transform="rotate(12 13 6)"></ellipse>
    <ellipse cx="-5" cy="-6" rx="11" ry="14" fill=${CHEST}></ellipse>
    <circle cx="-2" cy="-18" r="16" fill=${BODY}></circle>
    <ellipse cx="-6" cy="-10" rx="10" ry="6" fill=${CHEST}></ellipse>
    <path d="M-4-34q3-7 7-2q2-6 6 0" fill="none" stroke=${BODY} stroke-width="3"
      stroke-linecap="round"></path>
    <path d="M-13-26C-30-32-48-26-54-14C-44-12-26-12-13-13Z" fill="url(#jungle-beak)"
      stroke="url(#jungle-beak)" stroke-width="3" stroke-linejoin="round"></path>
    <path d="M-54-14C-50-18-46-19-42-18" fill="none" stroke="#e4572e" stroke-width="4"
      stroke-linecap="round"></path>
    <circle cx="-6" cy="-22" r="6" fill=${EYE_RING}></circle>
    <circle cx="-6" cy="-22" r="3.4" fill=${INK}></circle>
    <circle cx="-5" cy="-23.2" r="1.2" fill="#fff"></circle>
    ${oneBlush(2, -12)}
    <path d="M-2 31v5M8 31v5" stroke=${FEET} stroke-width="3" stroke-linecap="round"></path>
  `,
  asleep: svg`
    <path d="M12 26L24 48L6 44Z" fill=${WING}></path>
    <ellipse cx="4" cy="10" rx="22" ry="24" fill=${BODY}></ellipse>
    <ellipse cx="-6" cy="8" rx="11" ry="13" fill=${CHEST}></ellipse>
    <circle cx="4" cy="-12" r="15" fill=${BODY}></circle>
    <ellipse cx="-2" cy="-6" rx="9" ry="5" fill=${CHEST}></ellipse>
    <path d="M10-16C24-20 38-12 42 0C32 2 20-2 10-6Z" fill="url(#jungle-beak)"
      stroke="url(#jungle-beak)" stroke-width="3" stroke-linejoin="round"></path>
    <ellipse cx="18" cy="6" rx="14" ry="19" fill=${WING} transform="rotate(-18 18 6)"></ellipse>
    <circle cx="-1" cy="-15" r="5.5" fill=${EYE_RING}></circle>
    <path d="M-4.6-15Q-1-12 2.6-15" fill="none" stroke=${INK} stroke-width="2.2"
      stroke-linecap="round"></path>
    ${oneBlush(-6, -6)}
    <path d="M4 33v5" stroke=${FEET} stroke-width="3" stroke-linecap="round"></path>
  `,
};
