import { html, svg, type SVGTemplateResult, type TemplateResult } from "lit";

import { VIEWBOX_ATTRIBUTE } from "../../../art/layout";
import { FIGURE_COUNT } from "../../../config/defaults";

/** Indexed by the number of animals asleep. */
const SUNSET_OPACITY = [1, 0.65, 0.38, 0.16] as const;
const DUSK_OPACITY = [0, 0.12, 0.22, 0.3] as const;

const step = (values: readonly number[], asleep: number): number =>
  values[Math.max(0, Math.min(FIGURE_COUNT, asleep))] ?? 0;

export const sunsetOpacity = (asleep: number): number => step(SUNSET_OPACITY, asleep);
export const duskOpacity = (asleep: number): number => step(DUSK_OPACITY, asleep);

const BRANCH = "#0f2b27";
const TRUNK = "#0c2422";
const LEAF = "#173f36";

const SKY_STARS = [
  [40, 60, 1.4, 3.1],
  [96, 128, 1, 4.2],
  [132, 40, 1.7, 2.7],
  [270, 70, 1.2, 3.8],
  [318, 30, 1.8, 5.1],
  [300, 150, 1, 3.3],
  [60, 196, 1.1, 4.6],
  [226, 190, 0.9, 2.9],
  [170, 96, 0.8, 4.9],
  [350, 110, 1.3, 3.6],
] as const;

const smallLeaf = (x: number, y: number, angle: number, scale: number): SVGTemplateResult =>
  svg`<path transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})"
    d="M0 0C-12-8-14-26 0-36C14-26 12-8 0 0Z"></path>`;

const branch = (d: string, width: number): SVGTemplateResult =>
  svg`<path d=${d} fill="none" stroke=${BRANCH} stroke-width=${width} stroke-linecap="round"></path>`;

/** Drawn like the foreground (`meet`) and beyond its edges, so it lines up and fills the screen. */
const landscape = svg`
  <path fill="#123638" d="M-400 760V520C-300 470-200 500-120 486C-40 472 0 500 30 482C60 452 110
    470 140 488C170 462 220 458 250 484C280 462 330 456 360 480C400 462 520 470 800 500V760Z">
  </path>
  <path fill="#0e2b2e" d="M-400 760V560C-200 540-60 556 0 540C40 520 80 532 110 548C150 528 200
    530 230 552C270 534 320 530 350 546C380 534 500 540 800 556V760Z"></path>
  <path d="M232-20C222 60 262 120 248 196" fill="none" stroke="#1d4a3c" stroke-width="4"
    stroke-linecap="round"></path>
  <g fill="#1d4a3c">
    ${smallLeaf(238, 60, -60, 0.6)}${smallLeaf(252, 120, 55, 0.55)}${smallLeaf(249, 182, -40, 0.5)}
  </g>
  <path fill=${TRUNK} d="M352 1300C356 600 344 400 360-400H800V1300Z"></path>
  <path fill=${TRUNK} d="M-400 1300V-400H4C16 200 8 480 22 1300Z"></path>
  ${branch("M356 324C300 314 230 316 140 330", 15)}
  ${branch("M356 438C330 434 300 434 266 442", 12)}
  ${branch("M6 452C60 444 112 446 170 458", 13)}
  <g fill=${LEAF}>
    ${smallLeaf(146, 328, -110, 0.8)}${smallLeaf(150, 334, -150, 0.7)}
    ${smallLeaf(270, 441, -120, 0.7)}
    ${smallLeaf(168, 457, -105, 0.7)}${smallLeaf(172, 461, -150, 0.6)}
  </g>
  <path fill="#0a201f" d="M-400 1300V610C-200 596 0 608 60 600C140 588 260 590 340 604C420 596
    600 600 800 610V1300Z"></path>
  <ellipse cx="200" cy="676" rx="118" ry="24" fill="url(#jungle-pond)"></ellipse>
  <g class="reflection" fill="#ffeaa0">
    <ellipse cx="190" cy="672" rx="22" ry="4" opacity=".35"></ellipse>
    <ellipse cx="196" cy="681" rx="12" ry="2.4" opacity=".25"></ellipse>
  </g>
  <g fill="#1f5544">
    <path d="M128 680a14 6 0 1 0 1-1l-8 2z"></path>
    <path d="M262 670a16 7 0 1 0 1-1l-9 3z"></path>
  </g>
`;

/** The last sunset light fades and the jungle darkens with every animal that falls asleep. */
export const renderBackdrop = (asleep: number): TemplateResult => html`
  <svg class="jungle" viewBox=${VIEWBOX_ATTRIBUTE} preserveAspectRatio="xMidYMid meet"
    aria-hidden="true">
    <defs>
      <radialGradient id="jungle-sunset">
        <stop offset="0" stop-color="#ffa25e" stop-opacity=".75"></stop>
        <stop offset=".5" stop-color="#ff8a5a" stop-opacity=".28"></stop>
        <stop offset="1" stop-color="#ff8a5a" stop-opacity="0"></stop>
      </radialGradient>
      <linearGradient id="jungle-pond" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#163f4f"></stop>
        <stop offset="1" stop-color="#0d2c38"></stop>
      </linearGradient>
    </defs>
    <g fill="#fff">
      ${SKY_STARS.map(([x, y, r, d]) => svg`<circle class="glimmer" cx=${x} cy=${y} r=${r}
        style="--d:${d}s"></circle>`)}
    </g>
    <ellipse class="sunset" cx="200" cy="520" rx="300" ry="150" fill="url(#jungle-sunset)"
      style="opacity:${sunsetOpacity(asleep)}"></ellipse>
    ${landscape}
    <rect class="dusk" x="-400" y="-400" width="1200" height="1700" fill="#020a12"
      style="opacity:${duskOpacity(asleep)}"></rect>
  </svg>
`;
