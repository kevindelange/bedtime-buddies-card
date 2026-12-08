/** Always three: three stars, or three animals in another theme. */
export const FIGURE_COUNT = 3;

export const DEFAULTS = {
  sound: true,
  lullaby: true,
  vibration: true,
  autoCloseMinutes: 0,
} as const;

export const KNOWN_KEYS: ReadonlySet<string> = new Set([
  "type",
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
