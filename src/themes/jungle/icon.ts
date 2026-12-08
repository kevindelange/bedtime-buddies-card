import { svg, type SVGTemplateResult } from "lit";

const closedEyes = (x: number, y: number): SVGTemplateResult => svg`
  <path d="M${x - 4.4} ${y}q1.6 1.8 3.2 0m2.4 0q1.6 1.8 3.2 0" fill="none" stroke="#3a2550"
    stroke-width="1.3" stroke-linecap="round"></path>
`;

/** The dashboard card's three little animals: two asleep, one awake. */
export const miniAnimals: SVGTemplateResult = svg`<svg class="mini" viewBox="0 0 64 30"
  aria-hidden="true">
  <circle cx="6" cy="11" r="3" fill="#f39a4a"></circle>
  <circle cx="18" cy="11" r="3" fill="#f39a4a"></circle>
  <circle cx="12" cy="18" r="8" fill="#f39a4a"></circle>
  <ellipse cx="12" cy="21.5" rx="4" ry="3" fill="#fff1df"></ellipse>
  ${closedEyes(12, 17)}
  <circle cx="24.5" cy="12" r="3.6" fill="#b0794f"></circle>
  <circle cx="39.5" cy="12" r="3.6" fill="#b0794f"></circle>
  <circle cx="32" cy="13" r="8" fill="#b0794f"></circle>
  <ellipse cx="32" cy="15" rx="5.6" ry="5" fill="#f2d3ae"></ellipse>
  ${closedEyes(32, 13.5)}
  <path d="M56 15C60 14 64 16 64 20C61 20 58 20 56 19Z" fill="#ffb347"></path>
  <circle cx="51" cy="18" r="7.5" fill="#2b2747"></circle>
  <ellipse cx="49" cy="22" rx="4" ry="2.6" fill="#fff1cf"></ellipse>
  <circle cx="53" cy="16" r="2.4" fill="#8ad3ff"></circle>
  <circle cx="53" cy="16" r="1.3" fill="#3a2550"></circle>
</svg>`;
