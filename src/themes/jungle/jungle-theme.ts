import { svg } from "lit";

import { animalDefs, animalRenderer } from "../../art/animal/animal";
import { animalStyles } from "../../art/animal/animal.styles";
import { landscapeStyles } from "../../art/landscape/landscape.styles";
import { moon, moonDefs } from "../../art/moon/moon";
import { moonStyles } from "../../art/moon/moon.styles";
import type { SceneTheme } from "../theme";
import { JUNGLE_ANIMALS } from "./animals/animals";
import { renderBackdrop } from "./backdrop/backdrop";
import { backdropStyles } from "./backdrop/backdrop.styles";
import { corners } from "./corners/corners";
import { cornerStyles } from "./corners/corners.styles";
import { front } from "./front/front";
import { frontStyles } from "./front/front.styles";
import { miniAnimals } from "./icon";

/**
 * The child tucks in three animals on their branches: a tiger cub, a monkey and a toucan.
 * The last sunset light fades with every animal; at the end the moon rises and the fireflies
 * keep watch.
 */
export const jungleTheme: SceneTheme = {
  id: "jungle",
  figures: JUNGLE_ANIMALS.map(({ at }) => at),
  goodnight: { text: 560, subtext: 592 },
  styles: [landscapeStyles, backdropStyles, animalStyles, frontStyles, cornerStyles, moonStyles],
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
  scenery: moon,
  renderFigure: animalRenderer(JUNGLE_ANIMALS),
  front,
  overlay: corners,
  icon: miniAnimals,
  swatch: "radial-gradient(90% 130% at 50% 130%, #a85a30 0%, #1f4b3d 55%, #0c2422 100%)",
};
