import { svg, type SVGTemplateResult } from "lit";

import { starPoints } from "../themes/stars/star/star";

export const closeIcon = svg`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"
  stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"></path></svg>`;

export const warningIcon = svg`<svg viewBox="0 0 24 24" aria-hidden="true"><path
  d="M12 3.5L2.5 20h19L12 3.5z" fill="none" stroke="currentColor" stroke-width="2"
  stroke-linejoin="round"></path><path d="M12 10v4.5" stroke="currentColor" stroke-width="2.2"
  stroke-linecap="round"></path><circle cx="12" cy="17.2" r="1.3" fill="currentColor"></circle></svg>`;

export const chevronIcon = svg`<svg class="chevron" viewBox="0 0 24 24" aria-hidden="true"><path
  d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"
  stroke-linejoin="round"></path></svg>`;

const MINI_STAR = starPoints(9, 4.5);

const MINI_STARS = [
  { x: 12, y: 17, on: true },
  { x: 32, y: 12, on: true },
  { x: 52, y: 17, on: false },
];

/** The dashboard card's three little stars: two on, one off. */
export const miniStars: SVGTemplateResult = svg`<svg class="mini" viewBox="0 0 64 30"
  aria-hidden="true">${MINI_STARS.map((star) => {
    const color = star.on ? "#ffe066" : "#8a93c8";
    return svg`<polygon transform="translate(${star.x} ${star.y})" points=${MINI_STAR}
      fill=${color} stroke=${color} stroke-width="3" stroke-linejoin="round"
      opacity=${star.on ? 1 : 0.8}></polygon>`;
  })}</svg>`;
