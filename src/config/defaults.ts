/** Always three: three stars, or three animals in another theme. */
export const FIGURE_COUNT = 3;

/** The first is the default. Also the order in which they are offered. */
export const THEME_NAMES = ["stars", "jungle", "mountains"] as const;

export type ThemeName = (typeof THEME_NAMES)[number];

/** What a theme's three figures are: its texts say "animal" where the default says "star". */
export const THEME_FIGURES: Readonly<Record<ThemeName, "stars" | "animals">> = {
  stars: "stars",
  jungle: "animals",
  mountains: "animals",
};

export const DEFAULTS = {
  sound: true,
  lullaby: true,
  vibration: true,
  autoCloseMinutes: 0,
} as const;

export const KNOWN_KEYS: ReadonlySet<string> = new Set([
  "type",
  "themes",
  "title",
  "subtitle",
  "child_name",
  "goodnight_text",
  "goodnight_subtext",
  "sound",
  "lullaby",
  "vibration",
  "auto_close",
  "star_actions",
  "on_complete",
  // Keys Home Assistant itself adds to card configs.
  "grid_options",
  "layout_options",
  "view_layout",
  "visibility",
]);

export const SUPPORTED_ACTIONS: ReadonlySet<string> = new Set([
  "none",
  "perform-action",
  "call-service",
]);
