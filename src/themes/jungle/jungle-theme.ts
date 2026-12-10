import { nothing, svg } from "lit";

import { animalDefs, animalRenderer } from "../../art/animal/animal";
import { animalStyles } from "../../art/animal/animal.styles";
import { landscapeStyles } from "../../art/landscape/landscape.styles";
import { moon, moonDefs } from "../../art/moon/moon";
import { moonStyles } from "../../art/moon/moon.styles";
import type { SceneTheme } from "../theme";
import { JUNGLE_ANIMALS } from "./animals/animals";
import { renderBackdrop } from "./backdrop/backdrop";
import { backdropStyles } from "./backdrop/backdrop.styles";
import { GAP } from "./backdrop/canopy";
import { front } from "./front/front";
import { frontStyles } from "./front/front.styles";

/** The moon is drawn at x 196; here it rises in the gap in the canopy. */
const MOON = svg`<g transform="translate(${GAP - 196} 4)">${moon}</g>`;

/**
 * The child tucks in three animals on the branches of a big tree: a tiger cub, a monkey and a
 * toucan. The last sunlight fades with every animal; at the end the moon rises and the fireflies
 * keep watch.
 */
export const jungleTheme: SceneTheme = {
  id: "jungle",
  figures: JUNGLE_ANIMALS.map(({ at }) => at),
  goodnight: { text: 560, subtext: 592 },
  styles: [landscapeStyles, backdropStyles, animalStyles, frontStyles, moonStyles],
  renderBackdrop: ({ done }) => renderBackdrop(done),
  defs: svg`
    ${moonDefs}
    ${animalDefs}
    <linearGradient id="jungle-beak" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ff7a3d"></stop>
      <stop offset=".55" stop-color="#ffb347"></stop>
      <stop offset="1" stop-color="#ffd166"></stop>
    </linearGradient>
    <radialGradient id="jungle-firefly">
      <stop offset="0" stop-color="#f6ffa8" stop-opacity=".95"></stop>
      <stop offset=".35" stop-color="#e4ff7a" stop-opacity=".35"></stop>
      <stop offset="1" stop-color="#e4ff7a" stop-opacity="0"></stop>
    </radialGradient>
  `,
  scenery: MOON,
  renderFigure: animalRenderer(JUNGLE_ANIMALS),
  front,
  overlay: nothing,
};
