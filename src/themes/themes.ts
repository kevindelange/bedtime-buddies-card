import type { ThemeName } from "../config/defaults";
import { jungleTheme } from "./jungle/jungle-theme";
import { starsTheme } from "./stars/stars-theme";
import type { SceneTheme } from "./theme";

/** By the name in the config's `theme`. */
export const THEMES: Readonly<Record<ThemeName, SceneTheme>> = {
  stars: starsTheme,
  jungle: jungleTheme,
};
