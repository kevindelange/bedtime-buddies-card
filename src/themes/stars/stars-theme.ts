import { nothing, svg } from "lit";

import { landscapeStyles } from "../../art/landscape/landscape.styles";
import { moon, moonDefs, shootingStar } from "../../art/moon/moon";
import { moonStyles } from "../../art/moon/moon.styles";
import { reached } from "../../scene/scene-state";
import type { SceneTheme } from "../theme";
import { miniStars } from "./icon";
import { renderRoom, windowView } from "./room/room";
import { roomStyles } from "./room/room.styles";
import { skyStyles } from "./sky/sky.styles";
import { slothStyles } from "./sloth/sloth.styles";
import { renderStar, STAR_POSITIONS, starDefs } from "./star/star";
import { starStyles } from "./star/star.styles";

/**
 * From the child's room, the child wakes three sleeping stars outside the window, one by one, to
 * watch over them through the night. The lamp goes down with every star; at the end the moon and
 * the sloth on the sill fall asleep.
 */
export const starsTheme: SceneTheme = {
  id: "stars",
  figures: STAR_POSITIONS,
  goodnight: { text: 492, subtext: 526 },
  styles: [landscapeStyles, skyStyles, roomStyles, slothStyles, starStyles, moonStyles],
  renderBackdrop: ({ done, phase }) => renderRoom(done, reached(phase, "settled")),
  defs: svg`${starDefs}${moonDefs}${windowView}`,
  scenery: svg`<g clip-path="url(#stars-window)">${shootingStar}</g> ${moon}`,
  renderFigure: renderStar,
  front: nothing,
  overlay: nothing,
  icon: miniStars,
  swatch: "radial-gradient(120% 140% at 0% 0%, #3b3290 0%, #1a1d58 55%, #0d1036 100%)",
};
