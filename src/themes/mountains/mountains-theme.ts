import { nothing, svg } from "lit";

import { animalDefs, animalRenderer } from "../../art/animal/animal";
import { animalStyles } from "../../art/animal/animal.styles";
import { landscapeStyles } from "../../art/landscape/landscape.styles";
import { moon, moonDefs } from "../../art/moon/moon";
import { moonStyles } from "../../art/moon/moon.styles";
import type { SceneTheme } from "../theme";
import { MOUNTAIN_ANIMALS } from "./animals/animals";
import { auroraStyles } from "./backdrop/aurora.styles";
import { renderBackdrop } from "./backdrop/backdrop";
import { backdropStyles } from "./backdrop/backdrop.styles";
import { miniAnimals } from "./icon";

/**
 * The child tucks in three animals in a valley in the mountains: a bear cub, a moose and a
 * beaver. The last light on the peaks fades with every animal; at the end the moon rises and the
 * northern lights keep watch.
 */
export const mountainsTheme: SceneTheme = {
  id: "mountains",
  figures: MOUNTAIN_ANIMALS.map(({ at }) => at),
  goodnight: { text: 664, subtext: 696 },
  styles: [landscapeStyles, backdropStyles, auroraStyles, animalStyles, moonStyles],
  renderBackdrop: ({ done }) => renderBackdrop(done),
  defs: svg`${moonDefs}${animalDefs}`,
  scenery: moon,
  renderFigure: animalRenderer(MOUNTAIN_ANIMALS),
  front: nothing,
  overlay: nothing,
  icon: miniAnimals,
  swatch: "radial-gradient(90% 130% at 50% 130%, #a8607e 0%, #2c3070 55%, #0c1030 100%)",
};
