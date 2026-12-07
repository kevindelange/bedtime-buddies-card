import { DEFAULTS } from "../config/defaults";
import type { BedtimeStarsCardConfig } from "../config/types";
import type { ActionConfig } from "../types/ha";
import { isRecord } from "../utils/record";

/** ha-form cannot address list items: `star_actions[0..2]` become `star_1..star_3`. */
export interface EditorFormData {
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
const STAR_KEYS = ["star_1", "star_2", "star_3"] as const;
const FLAT_KEYS = [
  ...TEXT_KEYS,
  "goodnight_text",
  "goodnight_subtext",
  "sound",
  "lullaby",
  "vibration",
  "auto_close",
  ...STAR_KEYS,
  "on_complete",
] as const;

const isFilled = (value: unknown): boolean => typeof value === "string" && value.trim() !== "";

const isEmptyAction = (value: unknown): boolean =>
  value === undefined || value === null || (isRecord(value) && value["action"] === "none");

export interface EndTextDefaults {
  text: string;
  subtext: string;
}

const endTextField = (value: string | null | undefined, fallback: string): string =>
  value === undefined ? fallback : (value ?? "");

export const configToFormData = (
  config: BedtimeStarsCardConfig,
  defaults: EndTextDefaults,
): EditorFormData => {
  const data: Record<string, unknown> = {
    // Filled in with the default, so you can see where {name} goes.
    goodnight_text: endTextField(config.goodnight_text, defaults.text),
    goodnight_subtext: endTextField(config.goodnight_subtext, defaults.subtext),
    sound: config.sound ?? DEFAULTS.sound,
    lullaby: config.lullaby ?? DEFAULTS.lullaby,
    vibration: config.vibration ?? DEFAULTS.vibration,
    auto_close: config.auto_close ?? DEFAULTS.autoCloseMinutes,
  };
  if (config.title !== undefined) data["title"] = config.title;
  if (config.subtitle !== undefined) data["subtitle"] = config.subtitle;
  if (config.child_name !== undefined) data["child_name"] = config.child_name;
  STAR_KEYS.forEach((key, index) => {
    const action = config.star_actions?.[index];
    if (action) data[key] = action;
  });
  if (config.on_complete) data["on_complete"] = config.on_complete;
  return data;
};

/** Keys the editor does not know (written in YAML) are kept. */
export const formDataToConfig = (
  previous: BedtimeStarsCardConfig,
  data: EditorFormData,
  defaults: EndTextDefaults,
): BedtimeStarsCardConfig => {
  const managed = new Set<string>([...FLAT_KEYS, "star_actions"]);
  const config: Record<string, unknown> = Object.fromEntries(
    Object.entries(previous).filter(([key]) => !managed.has(key)),
  );

  const values = data as Record<string, unknown>;
  TEXT_KEYS.filter((key) => isFilled(values[key])).forEach((key) => {
    config[key] = values[key];
  });
  // Only stored when changed, so the default keeps following the language. Cleared: "".
  const endTexts = [
    ["goodnight_text", defaults.text],
    ["goodnight_subtext", defaults.subtext],
  ] as const;
  endTexts
    .filter(([key]) => key in values)
    .forEach(([key, fallback]) => {
      const value = values[key];
      const text = typeof value === "string" ? value.trim() : "";
      if (text !== fallback) config[key] = text;
    });
  // Only what differs from the defaults, to keep the YAML short.
  if (values["sound"] === false) config["sound"] = false;
  if (values["lullaby"] === false) config["lullaby"] = false;
  if (values["vibration"] === false) config["vibration"] = false;
  const autoClose = values["auto_close"];
  if (typeof autoClose === "number" && autoClose > 0) config["auto_close"] = autoClose;

  const stars = STAR_KEYS.map((key) => (isEmptyAction(values[key]) ? null : values[key]));
  const lastSet = stars.reduce<number>((last, star, index) => (star === null ? last : index), -1);
  if (lastSet >= 0) config["star_actions"] = stars.slice(0, lastSet + 1);
  if (!isEmptyAction(values["on_complete"])) config["on_complete"] = values["on_complete"];

  return config as unknown as BedtimeStarsCardConfig;
};
