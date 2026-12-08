import { DEFAULTS, THEME_NAMES, type ThemeName } from "../config/defaults";
import type { BedtimeStarsCardConfig } from "../config/types";
import { themeList } from "../config/validate";
import type { ActionConfig } from "../types/ha";
import { isRecord } from "../utils/record";

/** ha-form cannot address list items: `star_actions[0..2]` become `star_1..star_3`. */
export interface EditorFormData {
  themes?: ThemeName[];
  title?: string;
  subtitle?: string;
  child_name?: string;
  // Home Assistant's text field sends `undefined` when it is cleared.
  goodnight_text?: string | undefined;
  goodnight_subtext?: string | undefined;
  sound?: boolean;
  lullaby?: boolean;
  vibration?: boolean;
  auto_close?: number;
  star_1?: ActionConfig;
  star_2?: ActionConfig;
  star_3?: ActionConfig;
  on_complete?: ActionConfig;
}

const TEXT_KEYS = ["title", "subtitle", "child_name"] as const;
const END_TEXT_KEYS = ["goodnight_text", "goodnight_subtext"] as const;
/** All true by default (see DEFAULTS). */
const TOGGLE_KEYS = ["sound", "lullaby", "vibration"] as const;
export const STAR_KEYS = ["star_1", "star_2", "star_3"] as const;

/** Every key the editor writes; other keys (written in YAML) are kept as they are. */
const MANAGED_KEYS: ReadonlySet<string> = new Set([
  "themes",
  ...TEXT_KEYS,
  ...END_TEXT_KEYS,
  ...TOGGLE_KEYS,
  "auto_close",
  "star_actions",
  "on_complete",
]);

export interface EndTextDefaults {
  text: string;
  subtext: string;
}

type Entry = readonly [string, unknown];

const isFilled = (value: unknown): boolean => typeof value === "string" && value.trim() !== "";

const isEmptyAction = (value: unknown): boolean =>
  value === undefined || value === null || (isRecord(value) && value["action"] === "none");

const isSet = ([, value]: Entry): boolean => value !== undefined && value !== null;

/** Missing: the default, filled in so you can see where {name} goes. Empty: no line. */
const endTextField = (value: string | null | undefined, fallback: string): string =>
  value === undefined ? fallback : (value ?? "");

export const configToFormData = (
  config: BedtimeStarsCardConfig,
  defaults: EndTextDefaults,
): EditorFormData => {
  const entries: Entry[] = [
    ["themes", [...themeList(config.themes)]],
    ["title", config.title],
    ["subtitle", config.subtitle],
    ["child_name", config.child_name],
    ["goodnight_text", endTextField(config.goodnight_text, defaults.text)],
    ["goodnight_subtext", endTextField(config.goodnight_subtext, defaults.subtext)],
    ["sound", config.sound ?? DEFAULTS.sound],
    ["lullaby", config.lullaby ?? DEFAULTS.lullaby],
    ["vibration", config.vibration ?? DEFAULTS.vibration],
    ["auto_close", config.auto_close ?? DEFAULTS.autoCloseMinutes],
    ...STAR_KEYS.map((key, index): Entry => [key, config.star_actions?.[index]]),
    ["on_complete", config.on_complete],
  ];
  return Object.fromEntries(entries.filter(isSet));
};

/** None ticked counts as the default, like a missing key. */
const themesEntry = (value: unknown): Entry[] => {
  const themes = themeList(value);
  return themes.length === 1 && themes[0] === THEME_NAMES[0] ? [] : [["themes", themes]];
};

/** Writes only what differs from the defaults, to keep the YAML short. */
export const formDataToConfig = (
  previous: BedtimeStarsCardConfig,
  data: EditorFormData,
  defaults: EndTextDefaults,
): BedtimeStarsCardConfig => {
  const values = data as Record<string, unknown>;
  const endTextDefaults = { goodnight_text: defaults.text, goodnight_subtext: defaults.subtext };
  const stars = STAR_KEYS.map((key) => (isEmptyAction(values[key]) ? null : values[key]));
  const lastSet = stars.reduce<number>((last, star, index) => (star === null ? last : index), -1);
  const autoClose = values["auto_close"];

  const entries: Entry[] = [
    ...Object.entries(previous).filter(([key]) => !MANAGED_KEYS.has(key)),
    ...themesEntry(values["themes"]),
    ...TEXT_KEYS.filter((key) => isFilled(values[key])).map((key): Entry => [key, values[key]]),
    // A default end text is not stored, so it keeps following the language. Cleared: "".
    ...END_TEXT_KEYS.filter((key) => key in values)
      .map((key) => {
        const value = values[key];
        return [key, typeof value === "string" ? value.trim() : ""] as const;
      })
      .filter(([key, text]) => text !== endTextDefaults[key]),
    ...TOGGLE_KEYS.filter((key) => values[key] === false).map((key): Entry => [key, false]),
    ...(typeof autoClose === "number" && autoClose > 0 ? [["auto_close", autoClose] as const] : []),
    ...(lastSet >= 0 ? [["star_actions", stars.slice(0, lastSet + 1)] as const] : []),
    ...(isEmptyAction(values["on_complete"]) ? [] : [["on_complete", values["on_complete"]] as const]),
  ];
  return Object.fromEntries(entries) as unknown as BedtimeStarsCardConfig;
};
