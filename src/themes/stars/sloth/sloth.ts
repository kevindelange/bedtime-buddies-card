import { svg, type SVGTemplateResult } from "lit";
import { classMap } from "lit/directives/class-map.js";

import type { Point } from "../../../art/layout";

const FUR = "#c4b2a0";
const FUR_SHADE = "#a8937f";
const BELLY = "#d3c3b2";
const MASK = "#f1e2c8";
const PATCH = "#6a4230";
const NOSE = "#4a2a1c";
const EYE = "#1f1410";

const BODY = "M-32-92C-33-80-38-68-44-52C-50-36-49-24-46-16C-44-6-30-2 0-2"
  + "C30-2 44-6 46-16C49-24 50-36 44-52C38-68 33-80 32-92Z";

/** The face: wider than it is tall, with the hood dipping into it in a soft V at the top. */
const FACE = "M-32-93C-32-109-20-117-9-117Q-3-116 0-110Q3-116 9-117C20-117 32-109 32-93"
  + "C32-78 18-69 0-69C-18-69-32-78-32-93Z";

/** One of the dark patches: from beside the nose, slanting down and out to the edge of the face. */
const PATCH_PATH = "M-5-104C-12-106-26-100-40-92V-74C-26-83-12-92-6-97C-3-99-2-103-5-104Z";

const openEyes = svg`
  <circle cx="-16.5" cy="-97.5" r="3.8" fill=${EYE}></circle>
  <circle cx="16.5" cy="-97.5" r="3.8" fill=${EYE}></circle>
  <circle cx="-15.3" cy="-98.9" r="1.3" fill="#fff"></circle>
  <circle cx="17.7" cy="-98.9" r="1.3" fill="#fff"></circle>
`;

const closedEyes = svg`
  <path d="M-20-97q3.5 3.5 7 0M13-97q3.5 3.5 7 0" fill="none" stroke=${MASK} stroke-width="2.2"
    stroke-linecap="round"></path>
`;

const arm = (side: -1 | 1) => svg`
  <g transform="scale(${side} 1)">
    <ellipse cx="-34" cy="-43" rx="10.5" ry="31" fill=${FUR_SHADE} transform="rotate(13 -34 -43)">
    </ellipse>
    <ellipse cx="-37" cy="-44" rx="10.5" ry="31" fill=${FUR} transform="rotate(13 -37 -44)">
    </ellipse>
  </g>
`;

/**
 * A plush sloth that is a heat bag: light fur, a cream face with dark patches around the eyes, a
 * big nose, long arms and a chubby belly that slumps down. `at` is where it sits. Asleep, it
 * closes its eyes, its head sinks a little and it breathes slowly; it does not tip over.
 */
export const renderSloth = (at: Point, asleep: boolean): SVGTemplateResult => svg`
  <g transform="translate(${at.x} ${at.y}) scale(.9)">
    <defs>
      <clipPath id="stars-sloth-face"><path d=${FACE}></path></clipPath>
    </defs>
    <ellipse cy="-2" rx="54" ry="6" fill="#0a0618" opacity=".35"></ellipse>
    <g class=${classMap({ "sloth": true, "is-asleep": asleep })}>
      <path d=${BODY} fill=${FUR}></path>
      <ellipse cy="-26" rx="32" ry="23" fill=${BELLY}></ellipse>
      <ellipse cx="-22" cy="-9" rx="15" ry="11" fill=${FUR_SHADE}></ellipse>
      <ellipse cx="22" cy="-9" rx="15" ry="11" fill=${FUR_SHADE}></ellipse>
      <ellipse cx="-24" cy="-10" rx="9" ry="8" fill=${MASK}></ellipse>
      <ellipse cx="24" cy="-10" rx="9" ry="8" fill=${MASK}></ellipse>
      ${arm(-1)} ${arm(1)}
      <ellipse cx="-45" cy="-14" rx="9" ry="7.5" fill=${MASK}></ellipse>
      <ellipse cx="45" cy="-14" rx="9" ry="7.5" fill=${MASK}></ellipse>
      <g class="sloth-head">
        <ellipse cy="-90" rx="37" ry="31" fill=${FUR_SHADE}></ellipse>
        <ellipse cy="-95" rx="40" ry="32" fill=${FUR}></ellipse>
        <path d=${FACE} fill=${MASK}></path>
        <g clip-path="url(#stars-sloth-face)" fill=${PATCH}>
          <path d=${PATCH_PATH}></path>
          <path d=${PATCH_PATH} transform="scale(-1 1)"></path>
        </g>
        ${asleep ? closedEyes : openEyes}
        <path d="M-8-93C-8-97 8-97 8-93C8-88 3-85 0-85C-3-85-8-88-8-93Z" fill=${NOSE}></path>
        <ellipse cx="-2.5" cy="-93" rx="2.2" ry="1.3" fill="#fff" opacity=".3"></ellipse>
        <path d="M-12-80Q-6-74 0-77.5Q6-74 12-80" fill="none" stroke=${NOSE} stroke-width="1.8"
          stroke-linecap="round"></path>
      </g>
    </g>
  </g>
`;

export const sleepingZ = ({ x, y }: Point): SVGTemplateResult => svg`
  <g class="zzz" transform="translate(${x} ${y})" fill="#fff6d5" font-weight="700">
    <text font-size="14">z</text>
    <text font-size="18">z</text>
    <text font-size="22">z</text>
  </g>
`;
