import { nothing, svg } from "lit";

import { landscapeStyles } from "../../art/landscape/landscape.styles";
import { moonDefs, renderMoon } from "../../art/moon/moon";
import { moonStyles } from "../../art/moon/moon.styles";
import type { SceneTheme } from "../theme";
import { renderRoom, windowView } from "./room/room";
import { roomStyles } from "./room/room.styles";
import { shootingStar } from "./sky/shooting-star";
import { shootingStarStyles } from "./sky/shooting-star.styles";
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
  styles: [landscapeStyles, roomStyles, slothStyles, starStyles, moonStyles, shootingStarStyles],
  renderBackdrop: renderRoom,
  defs: svg`${starDefs}${moonDefs}${windowView}`,
  scenery: svg`<g clip-path="url(#stars-window)">${shootingStar}</g> ${renderMoon()}`,
  renderFigure: renderStar,
  front: nothing,
};
