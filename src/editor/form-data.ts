import { DEFAULTS, THEME_NAMES, type ThemeName } from "../config/defaults";
import type { BedtimeBuddiesCardConfig } from "../config/types";
import { themeList } from "../config/validate";
import type { ActionConfig } from "../types/ha";
import { isRecord } from "../utils/record";

/** ha-form cannot address list items: `actions[0..2]` become `action_1..action_3`. */
export interface EditorFormData {
  themes?: ThemeName[];
  title?: string;
  subtitle?: string;
  child_name?: string;
  /** Only in the editor: on when the config has end texts of its own. */
  custom_goodnight?: boolean;
  // Home Assistant's text field sends `undefined` when it is cleared.
  goodnight_text?: string | undefined;
  goodnight_subtext?: string | undefined;
  sound?: boolean;
  lullaby?: boolean;
  vibration?: boolean;
  auto_close?: number;
  action_1?: ActionConfig;
  action_2?: ActionConfig;
  action_3?: ActionConfig;
  on_complete?: ActionConfig;
}

const TEXT_KEYS = ["title", "subtitle", "child_name"] as const;
const END_TEXT_KEYS = ["goodnight_text", "goodnight_subtext"] as const;
/** All true by default (see DEFAULTS). */
const TOGGLE_KEYS = ["sound", "lullaby", "vibration"] as const;
export const ACTION_KEYS = ["action_1", "action_2", "action_3"] as const;

/** Every key the editor writes; other keys (written in YAML) are kept as they are. */
const MANAGED_KEYS: ReadonlySet<string> = new Set([
  "themes",
  ...TEXT_KEYS,
  ...END_TEXT_KEYS,
  ...TOGGLE_KEYS,
  "auto_close",
  "actions",
  "on_complete",
  // The name of `actions` before 1.1.0, an error now: any change in the editor takes it out.
  "star_actions",
]);

export interface EndTextDefaults {
  text: string;
  subtext: string;
}

type Entry = readonly [string, unknown];

const isEmptyAction = (value: unknown): boolean =>
  value === undefined || value === null || (isRecord(value) && value["action"] === "none");

const isSet = ([, value]: Entry): boolean => value !== undefined && value !== null;

/**
 * End texts of its own hold for every theme; without them, each theme has its own. The editor
 * turns them on and off as one.
 */
export const hasCustomEndTexts = (config: BedtimeBuddiesCardConfig): boolean =>
  END_TEXT_KEYS.some((key) => config[key] !== undefined);

/** Missing: the default, filled in so you can see where {name} goes. Left out in YAML: empty. */
const endTextField = (value: string | null | undefined, fallback: string): string =>
  value === undefined ? fallback : (value ?? "");

/**
 * What you type, or the default for a field you cleared: in the editor a line cannot be left
 * out. One left out in YAML (`""`) stays out until you type something in it.
 */
const endText = (
  typed: string | undefined,
  stored: string | null | undefined,
  fallback: string,
): string => {
  const text = typed?.trim();
  if (text) return text;
  return typed !== undefined && (stored === "" || stored === null) ? "" : fallback;
};

export const configToFormData = (
  config: BedtimeBuddiesCardConfig,
  defaults: EndTextDefaults,
): EditorFormData => {
  const custom = hasCustomEndTexts(config);
  const entries: Entry[] = [
    ["themes", [...themeList(config.themes)]],
    ["title", config.title],
    ["subtitle", config.subtitle],
    ["child_name", config.child_name],
    ["custom_goodnight", custom],
    ...custom
      ? [
          ["goodnight_text", endTextField(config.goodnight_text, defaults.text)],
          ["goodnight_subtext", endTextField(config.goodnight_subtext, defaults.subtext)],
        ] as const
      : [],
    ["sound", config.sound ?? DEFAULTS.sound],
    ["lullaby", config.lullaby ?? DEFAULTS.lullaby],
    ["vibration", config.vibration ?? DEFAULTS.vibration],
    ["auto_close", config.auto_close ?? DEFAULTS.autoCloseMinutes],
    ...ACTION_KEYS.map((key, index): Entry => [key, config.actions?.[index]]),
    ["on_complete", config.on_complete],
  ];
  return Object.fromEntries(entries.filter(isSet));
};

/**
 * Up to the last tap with an action. An empty one before it stays, as null, so the actions after
 * it keep their place.
 */
const usedActions = (data: EditorFormData): (ActionConfig | null)[] => {
  const actions = ACTION_KEYS.map((key) => (isEmptyAction(data[key]) ? null : data[key] ?? null));
  const length = Math.max(0, ...actions.map((action, index) => (action === null ? 0 : index + 1)));
  return actions.slice(0, length);
};

/** Writes only what differs from the defaults, to keep the YAML short. */
export const formDataToConfig = (
  previous: BedtimeBuddiesCardConfig,
  data: EditorFormData,
  defaults: EndTextDefaults,
): BedtimeBuddiesCardConfig => {
  const config: BedtimeBuddiesCardConfig = {
    ...Object.fromEntries(Object.entries(previous).filter(([key]) => !MANAGED_KEYS.has(key))),
    type: previous.type,
  };

  // None ticked counts as the default, like a missing key.
  const themes = themeList(data.themes);
  if (themes.length > 1 || themes[0] !== THEME_NAMES[0]) config.themes = [...themes];

  TEXT_KEYS.forEach((key) => {
    const text = data[key];
    if (text?.trim()) config[key] = text;
  });

  // Both, even when one is the default: they now hold for every theme.
  if (data.custom_goodnight) {
    const endTextDefaults = { goodnight_text: defaults.text, goodnight_subtext: defaults.subtext };
    END_TEXT_KEYS.forEach((key) => {
      config[key] = endText(data[key], previous[key], endTextDefaults[key]);
    });
  }

  TOGGLE_KEYS.forEach((key) => {
    if (data[key] === false) config[key] = false;
  });

  if (data.auto_close !== undefined && data.auto_close > 0) config.auto_close = data.auto_close;

  const actions = usedActions(data);
  if (actions.length > 0) config.actions = actions;

  const onComplete = data.on_complete;
  if (onComplete && !isEmptyAction(onComplete)) config.on_complete = onComplete;

  return config;
};
