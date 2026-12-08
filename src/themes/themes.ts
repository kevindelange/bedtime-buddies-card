import type { ThemeName } from "../config/defaults";
import { jungleTheme } from "./jungle/jungle-theme";
import { mountainsTheme } from "./mountains/mountains-theme";
import { starsTheme } from "./stars/stars-theme";
import type { SceneTheme } from "./theme";

/** By the names in the config's `themes`. */
export const THEMES: Readonly<Record<ThemeName, SceneTheme>> = {
  stars: starsTheme,
  jungle: jungleTheme,
  mountains: mountainsTheme,
};
