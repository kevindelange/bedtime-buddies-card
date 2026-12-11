import { actionName, isPerformAction, parseActionName } from "../actions/perform-action";
import type { ActionConfig } from "../types/ha";
import { isRecord } from "../utils/record";
import {
  DEFAULTS,
  FIGURE_COUNT,
  KNOWN_KEYS,
  SUPPORTED_ACTIONS,
  THEME_NAMES,
  type ThemeName,
} from "./defaults";
import type { ResolvedConfig } from "./types";

export interface ValidationResult {
  config: ResolvedConfig;
  warnings: string[];
}

const optionalString = (raw: Record<string, unknown>, key: string): string | undefined => {
  const value = raw[key];
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string") {
    throw new Error(`"${key}" must be text.`);
  }
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
};

/** Missing: the translated default. Empty (`""`, or the key without a value in YAML): no line. */
const optionalLine = (raw: Record<string, unknown>, key: string): string | undefined => {
  if (!(key in raw)) return undefined;
  const value = raw[key];
  if (value === undefined) return undefined;
  if (value === null) return "";
  if (typeof value !== "string") {
    throw new Error(`"${key}" must be text.`);
  }
  return value.trim();
};

const optionalBoolean = (raw: Record<string, unknown>, key: string, fallback: boolean): boolean => {
  const value = raw[key];
  if (value === undefined || value === null) return fallback;
  if (typeof value !== "boolean") {
    throw new Error(`"${key}" must be true or false.`);
  }
  return value;
};

const isThemeName = (value: unknown): value is ThemeName =>
  THEME_NAMES.some((name) => name === value);

const asList = (value: unknown): unknown[] => {
  if (Array.isArray(value)) return value as unknown[];
  return value === undefined || value === null ? [] : [value];
};

/**
 * Never throws, for the editor: unknown names are left out, and the order is always that of
 * THEME_NAMES (Home Assistant's checkboxes store them in the order they were ticked).
 */
export const themeList = (value: unknown): ResolvedConfig["themes"] => {
  const names = asList(value);
  const [first, ...rest] = THEME_NAMES.filter((name) => names.includes(name));
  return first ? [first, ...rest] : [THEME_NAMES[0]];
};

const themes = (raw: Record<string, unknown>): ResolvedConfig["themes"] => {
  const value = raw["themes"];
  if (!asList(value).every(isThemeName)) {
    throw new Error(`"themes" must be a list of: ${THEME_NAMES.join(", ")}.`);
  }
  return themeList(value);
};

const autoClose = (raw: Record<string, unknown>): number => {
  const value = raw["auto_close"];
  if (value === undefined || value === null) return DEFAULTS.autoCloseMinutes;
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new Error("\"auto_close\" must be a number of minutes (0 or more).");
  }
  return value;
};

/**
 * An action that is not filled in yet is a warning, not an error: the visual editor writes
 * those while you pick one, and an error card would replace the preview.
 */
const validateAction = (
  value: unknown,
  where: string,
  warnings: string[],
): ActionConfig | undefined => {
  if (value === undefined || value === null) return undefined;
  if (!isRecord(value)) {
    throw new Error(`${where} must be an action (for example "action: perform-action").`);
  }
  const type = value["action"];
  if (typeof type !== "string") {
    throw new Error(`${where} needs an "action" key.`);
  }
  if (!SUPPORTED_ACTIONS.has(type)) {
    throw new Error(`${where}: action "${type}" is not supported. Use "perform-action".`);
  }
  const action = value as unknown as ActionConfig;
  if (isPerformAction(action)) {
    // Typed as a string, but this is still unchecked YAML.
    const name: unknown = actionName(action);
    if (name === undefined || name === null || name === "") {
      warnings.push(`${where}: no action chosen yet, so it does nothing.`);
      return undefined;
    }
    if (typeof name !== "string" || !parseActionName(name)) {
      throw new Error(
        `${where}: "perform_action" must look like "domain.action", for example "light.turn_on".`,
      );
    }
  }
  if (type === "none") return undefined;
  return action;
};

const actions = (
  raw: Record<string, unknown>,
  warnings: string[],
): ResolvedConfig["actions"] => {
  const value = raw["actions"];
  if (value === undefined || value === null) return [undefined, undefined, undefined];
  if (!Array.isArray(value)) {
    throw new Error(`"actions" must be a list of up to ${FIGURE_COUNT} actions.`);
  }
  if (value.length > FIGURE_COUNT) {
    throw new Error(
      `"actions" has ${value.length} items, but there are only ${FIGURE_COUNT} (one per tap).`,
    );
  }
  const items = value as unknown[];
  const item = (index: number): ActionConfig | undefined =>
    validateAction(items[index], `"actions" item ${index + 1}`, warnings);
  return [item(0), item(1), item(2)];
};

/** Throws a readable `Error`; Home Assistant shows it as an error card. */
export const validateConfig = (raw: unknown): ValidationResult => {
  if (!isRecord(raw)) {
    throw new Error("Invalid configuration: expected a card configuration object.");
  }
  // Renamed in 1.1.0. Not ignored as an unknown key: the actions would silently do nothing.
  if ("star_actions" in raw) throw new Error("\"star_actions\" is now called \"actions\".");
  const warnings = Object.keys(raw)
    .filter((key) => !KNOWN_KEYS.has(key))
    .map((key) => `Unknown option "${key}" is ignored.`);

  return {
    config: {
      themes: themes(raw),
      title: optionalString(raw, "title"),
      subtitle: optionalString(raw, "subtitle"),
      childName: optionalString(raw, "child_name"),
      goodnightText: optionalLine(raw, "goodnight_text"),
      goodnightSubtext: optionalLine(raw, "goodnight_subtext"),
      sound: optionalBoolean(raw, "sound", DEFAULTS.sound),
      lullaby: optionalBoolean(raw, "lullaby", DEFAULTS.lullaby),
      vibration: optionalBoolean(raw, "vibration", DEFAULTS.vibration),
      autoCloseMinutes: autoClose(raw),
      actions: actions(raw, warnings),
      onComplete: validateAction(raw["on_complete"], "on_complete", warnings),
    },
    warnings,
  };
};
