import { svg, type SVGTemplateResult } from "lit";

import { miniClosedEyes } from "../../art/animal/parts";

/** The dashboard card's three little animals: two asleep, one awake. */
export const miniAnimals: SVGTemplateResult = svg`<svg class="mini" viewBox="0 0 64 30"
  aria-hidden="true">
  <circle cx="5.5" cy="11" r="3.2" fill="#8b5a3c"></circle>
  <circle cx="18.5" cy="11" r="3.2" fill="#8b5a3c"></circle>
  <circle cx="12" cy="18" r="8" fill="#8b5a3c"></circle>
  <ellipse cx="12" cy="21.5" rx="4" ry="3" fill="#e2bf98"></ellipse>
  ${miniClosedEyes(12, 17)}
  <path d="M28 8l-3-5M36 8l3-5" stroke="#e4cf9f" stroke-width="2.2" stroke-linecap="round"></path>
  <ellipse cx="32" cy="15" rx="6.5" ry="8" fill="#76503a"></ellipse>
  <ellipse cx="32" cy="20" rx="5.5" ry="4.2" fill="#a1704f"></ellipse>
  ${miniClosedEyes(32, 13)}
  <ellipse cx="57" cy="25" rx="7" ry="3" fill="#4d3426"></ellipse>
  <circle cx="50" cy="18" r="7.5" fill="#9a6640"></circle>
  <ellipse cx="50" cy="21" rx="4.2" ry="3" fill="#dcb68e"></ellipse>
  <rect x="48.8" y="22.5" width="2.4" height="2.4" rx=".5" fill="#fff6e0"></rect>
  <circle cx="47.5" cy="15.5" r="1.4" fill="#3a2550"></circle>
  <circle cx="52.5" cy="15.5" r="1.4" fill="#3a2550"></circle>
</svg>`;
