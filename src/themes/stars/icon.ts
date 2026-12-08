import { svg, type SVGTemplateResult } from "lit";

import { starPoints } from "./star/star";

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
