import { html, type TemplateResult } from "lit";

import { FIGURE_COUNT } from "../../../config/defaults";

/** Indexed by the number of stars that are on. */
export const WINDOW_OPACITY = [1, 0.7, 0.45, 0.22] as const;

export const NIGHT_LIGHT_OPACITY = 0.12;

export const windowOpacity = (starsOn: number, houseAsleep = false): number =>
  houseAsleep
    ? NIGHT_LIGHT_OPACITY
    : (WINDOW_OPACITY[Math.max(0, Math.min(FIGURE_COUNT, starsOn))] ?? 1);

export const renderHills = (windowOpacity: number): TemplateResult => html`
  <div class="hills" aria-hidden="true">
    <svg class="hill" viewBox="0 0 400 200" preserveAspectRatio="none">
      <defs>
        <linearGradient id="hill-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#3b3482" />
          <stop offset="1" stop-color="#241f58" />
        </linearGradient>
      </defs>
      <path d="M0 62 C70 22 150 30 215 62 S335 34 400 50 V200 H0 Z" fill="url(#hill-back)" />
    </svg>
    <svg class="tree" viewBox="0 0 60 100">
      <rect x="26" y="58" width="8" height="42" rx="3" fill="#130f36" />
      <circle cx="30" cy="40" r="22" fill="#130f36" />
      <circle cx="18" cy="52" r="14" fill="#130f36" />
      <circle cx="42" cy="52" r="14" fill="#130f36" />
      <circle cx="30" cy="22" r="15" fill="#130f36" />
    </svg>
    <svg class="house" viewBox="0 0 100 92" overflow="visible">
      <defs>
        <filter id="window-glow" x="-1" y="-1" width="3" height="3">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <rect x="66" y="12" width="10" height="22" rx="2" fill="#2c2566" />
      <rect x="12" y="40" width="76" height="52" rx="4" fill="#1c1748" />
      <path
        d="M6 44 L50 8 L94 44 Z"
        fill="#2c2566"
        stroke="#2c2566"
        stroke-width="8"
        stroke-linejoin="round"
      />
      <g class="window" style="opacity:${windowOpacity}">
        <rect
          x="34"
          y="52"
          width="32"
          height="26"
          rx="4"
          fill="#ffcf5c"
          filter="url(#window-glow)"
        />
        <rect x="38" y="55" width="24" height="20" rx="3" fill="#ffd977" />
        <path d="M50 55 V75 M38 65 H62" stroke="#1c1748" stroke-width="2.5" />
      </g>
      <g class="zzz" fill="#fff6d5" font-weight="700">
        <text x="82" y="26" font-size="14">z</text>
        <text x="82" y="26" font-size="18">z</text>
        <text x="82" y="26" font-size="22">z</text>
      </g>
    </svg>
    <svg class="hill" viewBox="0 0 400 200" preserveAspectRatio="none">
      <defs>
        <linearGradient id="hill-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#231e57" />
          <stop offset="1" stop-color="#130f36" />
        </linearGradient>
      </defs>
      <path d="M0 122 C90 88 170 96 240 118 S350 104 400 96 V200 H0 Z" fill="url(#hill-front)" />
    </svg>
  </div>
`;
