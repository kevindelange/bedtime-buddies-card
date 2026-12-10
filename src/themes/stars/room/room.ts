import { svg, type SVGTemplateResult, type TemplateResult } from "lit";

import { byFiguresDone, LEFT, renderLandscape, WIDTH } from "../../../art/landscape/landscape";
import { reached } from "../../../scene/scene-state";
import type { SceneProgress } from "../../theme";
import { sky } from "../sky/sky";
import { renderSloth, sleepingZ } from "../sloth/sloth";

/** The warm white lamp in the room goes down with every star. */
export const lampLevel = byFiguresDone([1, 0.62, 0.36, 0.14]);
/** Cool night falls over the room as the lamp goes down. */
export const nightLevel = byFiguresDone([0, 0.2, 0.36, 0.5]);
export const townLightsLevel = byFiguresDone([1, 0.55, 0.25, 0.06]);

/**
 * The cream room in the evening. Near black, so it darkens without flattening the difference
 * between curtains, wall and frame; a brown dusk made everything the same grey-brown.
 */
const DUSK = 0.62;

/** Top of the sill: low, so there is plenty of sky and the goodnight lines stay clear of it. */
const SILL = 712;

/**
 * The window in two pieces: a body and a rounded top that moves down on screens where the drawing
 * reaches the top edge (wider than a phone), so there is always some wall above the frame. The
 * pieces overlap, so no seam shows.
 */
const SPLIT = 60;
const OPENING_BODY = `M68 ${SPLIT} H332 V${SILL} H68 Z`;
const OPENING_TOP = `M68 ${SPLIT + 2} V24 Q68 14 78 14 H322 Q332 14 332 24 V${SPLIT + 2} Z`;
/** Narrower than the sill, which runs on past the frame behind the curtains. */
const FRAME_BODY = `M54 ${SPLIT} H68 V${SILL} H54 Z M332 ${SPLIT} H346 V${SILL} H332 Z`;
/** One outline, not a frame minus the opening: edges that meet in the opening leave a hairline. */
const FRAME_TOP = `M54 ${SPLIT + 2} V14 Q54 0 68 0 H332 Q346 0 346 14 V${SPLIT + 2} H332 V24`
  + ` Q332 14 322 14 H78 Q68 14 68 24 V${SPLIT + 2} Z`;

/** For what flies past outside, such as the shooting star; below the top, even when it moves. */
export const windowView = svg`
  <clipPath id="stars-window"><rect x="68" y="56" width="264" height=${SILL - 56}></rect></clipPath>
`;

const windowTop = (content: SVGTemplateResult) => svg`<g class="window-top">${content}</g>`;

const frame = (fill: string) => svg`
  <path d=${FRAME_BODY} fill=${fill}></path>
  ${windowTop(svg`<path d=${FRAME_TOP} fill=${fill}></path>`)}
`;

/** Everything but the window opening: the wall, and the light and dark of the room over it. */
const room = (fill: string) => svg`
  <rect x=${LEFT} y="-400" width=${WIDTH} height="1700" fill=${fill} mask="url(#stars-room)">
  </rect>
`;

/** At the level of that name; see renderLandscape. */
const atLevel = (name: string, content: SVGTemplateResult) =>
  svg`<g class="fades" style="opacity:var(--${name})">${content}</g>`;

/** x, roof height, width and gable height; the houses stand on the sill line. */
const HOUSES = [
  [56, 34, 44, 22],
  [100, 44, 52, 30],
  [160, 30, 40, 18],
  [206, 48, 58, 34],
  [270, 34, 42, 22],
  [306, 42, 56, 30],
] as const;

const town = svg`
  <path d="M34 ${SILL - 40} C110 ${SILL - 70} 200 ${SILL - 52} 260 ${SILL - 64}
    S340 ${SILL - 72} 366 ${SILL - 60} V${SILL} H34 Z" fill="#4a3f86"></path>
  <g fill="#1c1f52">
    ${HOUSES.map(([x, height, width, gable]) => svg`
      <path d="M${x} ${SILL} V${SILL - height} L${x + width / 2} ${SILL - height - gable * 0.6}
        L${x + width} ${SILL - height} V${SILL} Z"></path>`)}
  </g>
  <g class="fades" fill="#ffd977" style="opacity:var(--town-lights)">
    ${HOUSES.map(([x, height, width]) => svg`
      <rect x=${x + width * 0.3} y=${SILL - height + 10} width="7" height="8" rx="1.5"></rect>`)}
  </g>
`;

/** A straight panel, gathered in soft folds: light and shade, no lines. */
const curtain = (flip: boolean) => svg`
  <path d="M-150 -400 H46 V900 Q36 910 26 900 T6 900 T-14 900 T-34 900 T-150 900 Z"
    fill="url(#stars-curtain)" transform=${flip ? "translate(400 0) scale(-1 1)" : ""}></path>
`;

const defs = svg`
  <defs>
    <linearGradient id="stars-outside" gradientUnits="userSpaceOnUse" x1="0" y1="30" x2="0"
      y2=${SILL}>
      <stop offset="0" stop-color="#070b2a"></stop>
      <stop offset=".55" stop-color="#151d55"></stop>
      <stop offset="1" stop-color="#3a3478"></stop>
    </linearGradient>
    <linearGradient id="stars-wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e0d8c8"></stop>
      <stop offset="1" stop-color="#ebe4d5"></stop>
    </linearGradient>
    <radialGradient id="stars-lamp" gradientUnits="userSpaceOnUse" cx="200" cy="860" r="560">
      <stop offset="0" stop-color="#fff1da" stop-opacity=".3"></stop>
      <stop offset=".6" stop-color="#ffe9c8" stop-opacity=".08"></stop>
      <stop offset="1" stop-color="#ffe9c8" stop-opacity="0"></stop>
    </radialGradient>
    <linearGradient id="stars-curtain" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="13" y2="0"
      spreadMethod="reflect">
      <stop offset="0" stop-color="#5c4b38"></stop>
      <stop offset=".55" stop-color="#78644b"></stop>
      <stop offset="1" stop-color="#8d785c"></stop>
    </linearGradient>
    <linearGradient id="stars-sill-shadow" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#05060f" stop-opacity=".5"></stop>
      <stop offset="1" stop-color="#05060f" stop-opacity="0"></stop>
    </linearGradient>
    <mask id="stars-room" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="5000"
      height="5000">
      <rect x="-2000" y="-2000" width="5000" height="5000" fill="#fff"></rect>
      <path d=${OPENING_BODY} fill="#000"></path>
      ${windowTop(svg`<path d=${OPENING_TOP} fill="#000"></path>`)}
    </mask>
  </defs>
`;

/**
 * The child's room at night, looking out of the window at the stars over a sleeping town. The
 * lamp goes down and the town's lights go out with every star; at the end the sloth on the sill
 * falls asleep. The frame and the sill catch a little moonlight, so they stay white in the dark.
 */
export const renderRoom = ({ done, phase }: SceneProgress): TemplateResult => {
  const asleep = reached(phase, "settled");
  return renderLandscape(svg`
  ${defs}
  <rect x="0" y="0" width="400" height=${SILL} fill="url(#stars-outside)"></rect>
  ${sky}
  ${town}
  ${room("url(#stars-wall)")}
  ${frame("#f8f6f1")}
  <rect x="34" y=${SILL} width="332" height="12" fill="#f3efe6"></rect>
  <rect x="34" y=${SILL + 12} width="332" height="9" rx="2" fill="#cfc8b9"></rect>
  ${curtain(false)} ${curtain(true)}
  <g opacity=${DUSK}>${room("#0e0a05")}</g>
  ${atLevel("night", room("#0c0f22"))}
  ${atLevel("lamp", room("url(#stars-lamp)"))}
  <g opacity=".24">${frame("#d2d8f6")}</g>
  <rect x="46" y=${SILL} width="308" height="12" fill="#c3ccf4" opacity=".3"></rect>
  <rect x="46" y=${SILL + 21} width="308" height="20" fill="url(#stars-sill-shadow)"></rect>
  ${renderSloth({ x: 112, y: SILL + 7 }, asleep)}
  ${asleep ? sleepingZ({ x: 140, y: SILL - 117 }) : null}
`, { "lamp": lampLevel(done), "night": nightLevel(done), "town-lights": townLightsLevel(done) });
};
