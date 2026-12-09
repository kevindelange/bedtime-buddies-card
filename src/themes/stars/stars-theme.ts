import { html, nothing, svg } from "lit";

import { VIEWBOX_ATTRIBUTE } from "../../art/layout";
import { moon, moonDefs, shootingStar } from "../../art/moon/moon";
import { moonStyles } from "../../art/moon/moon.styles";
import { reached } from "../../scene/scene-state";
import type { SceneTheme } from "../theme";
import { afterglowOpacity, renderHills, windowOpacity } from "./hills/hills";
import { hillStyles } from "./hills/hills.styles";
import { miniStars } from "./icon";
import { sky } from "./sky/sky";
import { skyStyles } from "./sky/sky.styles";
import { renderStar, STAR_POSITIONS, starDefs } from "./star/star";
import { starStyles } from "./star/star.styles";

/**
 * The child wakes three sleeping stars, one by one, to watch over the house through the night.
 * The house's window dims with every star; at the end the house and the moon fall asleep.
 */
export const starsTheme: SceneTheme = {
  id: "stars",
  figures: STAR_POSITIONS,
  goodnight: { text: 478, subtext: 512 },
  styles: [skyStyles, hillStyles, starStyles, moonStyles],
  renderBackdrop: ({ done, phase }) => html`
    <svg class="sky" viewBox=${VIEWBOX_ATTRIBUTE} preserveAspectRatio="xMidYMid slice"
      aria-hidden="true">${sky}</svg>
    ${renderHills(windowOpacity(done, reached(phase, "settled")), afterglowOpacity(done))}
  `,
  defs: svg`${starDefs}${moonDefs}`,
  scenery: svg`${shootingStar} ${moon}`,
  renderFigure: renderStar,
  front: nothing,
  overlay: nothing,
  icon: miniStars,
  swatch: "radial-gradient(120% 140% at 0% 0%, #3b3290 0%, #1a1d58 55%, #0d1036 100%)",
};
