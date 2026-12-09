import { html, svg, type TemplateResult } from "lit";

import { byFiguresDone } from "../../../art/landscape/landscape";
import { FIGURE_COUNT } from "../../../config/defaults";

/** Indexed by the number of stars that are on. */
export const WINDOW_OPACITY = [1, 0.7, 0.45, 0.22] as const;

export const NIGHT_LIGHT_OPACITY = 0.12;

export const windowOpacity = (starsOn: number, houseAsleep = false): number =>
  houseAsleep
    ? NIGHT_LIGHT_OPACITY
    : (WINDOW_OPACITY[Math.max(0, Math.min(FIGURE_COUNT, starsOn))] ?? 1);

/** The afterglow at the horizon, by the number of stars on; it fades as night falls. */
export const afterglowOpacity = byFiguresDone([1, 0.6, 0.32, 0.1]);

/**
 * A hill, stretched to the width of the screen. Like the mountains, depth comes from colour:
 * far hills are light and lilac in the afterglow, near ones dark and blue.
 */
const hill = (id: string, ridge: string, top: string, bottom: string) => svg`
  <svg class="hill" viewBox="0 0 400 200" preserveAspectRatio="none">
    <defs>
      <linearGradient id=${id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color=${top}></stop>
        <stop offset="1" stop-color=${bottom}></stop>
      </linearGradient>
    </defs>
    <path d="${ridge} V200 H0 Z" fill="url(#${id})"></path>
  </svg>
`;

/** A round tree, as a flat silhouette like the spruces in the mountains. */
const tree = (x: number, base: number, size: number) => svg`
  <rect x=${x - size * 0.11} y=${base - size * 0.9} width=${size * 0.22} height=${size * 0.9}
    rx=${size * 0.08}></rect>
  ${[
    [0, -1.9, 0.62],
    [-0.62, -1.3, 0.5],
    [0.6, -1.25, 0.5],
    [0, -1.15, 0.6],
  ].map(([cx = 0, cy = 0, r = 0]) => svg`<circle cx=${x + cx * size} cy=${base + cy * size}
    r=${r * size}></circle>`)}
`;

export const renderHills = (windowOpacity: number, afterglow: number): TemplateResult => html`
  <div class="hills" aria-hidden="true">
    <div class="afterglow" style="opacity:${afterglow}"></div>
    ${hill("hill-far", "M0 34 C60 12 120 16 185 36 S310 14 400 30", "#6c5d9f", "#454a8c")}
    ${hill("hill-back", "M0 70 C70 38 150 44 215 70 S335 46 400 58", "#2f3474", "#232860")}
    <svg class="trees" viewBox="0 0 120 100" fill="#151a48">
      ${tree(94, 100, 22)} ${tree(36, 100, 34)}
    </svg>
    <svg class="house" viewBox="0 0 100 100" overflow="visible">
      <defs>
        <filter id="window-glow" x="-1" y="-1" width="3" height="3">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <radialGradient id="window-spill">
          <stop offset="0" stop-color="#ffcf5c" stop-opacity=".45" />
          <stop offset="1" stop-color="#ffcf5c" stop-opacity="0" />
        </radialGradient>
      </defs>
      <g class="window" style="opacity:${windowOpacity}">
        <ellipse cx="38" cy="94" rx="46" ry="9" fill="url(#window-spill)" />
      </g>
      <rect x="66" y="12" width="10" height="22" rx="2" fill="#1a1f50" />
      <rect x="12" y="40" width="76" height="52" rx="4" fill="#12163f" />
      <path d="M6 44 L50 8 L50 44 Z" fill="#3c3f82" stroke="#3c3f82" stroke-width="8"
        stroke-linejoin="round" />
      <path d="M50 8 L94 44 L50 44 Z" fill="#1d2152" stroke="#1d2152" stroke-width="8"
        stroke-linejoin="round" />
      <rect x="60" y="62" width="16" height="30" rx="3" fill="#0a0d2c" />
      <circle cx="72" cy="78" r="1.3" fill="#ffcf5c" fill-opacity=".5" />
      <g class="window" style="opacity:${windowOpacity}">
        <rect
          x="20"
          y="54"
          width="32"
          height="26"
          rx="4"
          fill="#ffcf5c"
          filter="url(#window-glow)"
        />
        <rect x="24" y="57" width="24" height="20" rx="3" fill="#ffd977" />
        <path d="M36 57 V77 M24 67 H48" stroke="#12163f" stroke-width="2.5" />
      </g>
      <g class="zzz" fill="#fff6d5" font-weight="700">
        <text x="82" y="26" font-size="14">z</text>
        <text x="82" y="26" font-size="18">z</text>
        <text x="82" y="26" font-size="22">z</text>
      </g>
    </svg>
    ${hill("hill-front", "M0 122 C90 88 170 96 240 118 S350 104 400 96", "#11163e", "#0b0e2c")}
  </div>
`;
