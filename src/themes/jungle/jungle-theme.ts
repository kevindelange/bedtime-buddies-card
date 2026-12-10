import { svg } from "lit";

import { animalDefs, animalRenderer } from "../../art/animal/animal";
import { animalStyles } from "../../art/animal/animal.styles";
import { landscapeStyles } from "../../art/landscape/landscape.styles";
import { moonDefs, renderMoon } from "../../art/moon/moon";
import { moonStyles } from "../../art/moon/moon.styles";
import type { SceneTheme } from "../theme";
import { JUNGLE_ANIMALS } from "./animals/animals";
import { toucanDefs } from "./animals/toucan";
import { renderBackdrop } from "./backdrop/backdrop";
import { backdropStyles } from "./backdrop/backdrop.styles";
import { GAP } from "./backdrop/canopy";
import { fireflies, fireflyDefs } from "./fireflies/fireflies";
import { fireflyStyles } from "./fireflies/fireflies.styles";

/**
 * The child tucks in three animals on the branches of a big tree: a tiger cub, a monkey and a
 * toucan. The last sunlight fades with every animal; at the end the moon rises and the fireflies
 * keep watch.
 */
export const jungleTheme: SceneTheme = {
  id: "jungle",
  figures: JUNGLE_ANIMALS.map(({ at }) => at),
  goodnight: { text: 560, subtext: 592 },
  styles: [landscapeStyles, backdropStyles, animalStyles, fireflyStyles, moonStyles],
  renderBackdrop,
  defs: svg`
    ${moonDefs}
    ${animalDefs}
    ${toucanDefs}
    ${fireflyDefs}
  `,
  scenery: renderMoon({ x: GAP, y: 116 }),
  renderFigure: animalRenderer(JUNGLE_ANIMALS),
  front: fireflies,
};
