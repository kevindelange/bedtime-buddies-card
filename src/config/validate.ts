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

const theme = (raw: Record<string, unknown>): ThemeName => {
  const value = raw["theme"];
  if (value === undefined || value === null) return THEME_NAMES[0];
  if (!isThemeName(value)) {
    throw new Error(`"theme" must be one of: ${THEME_NAMES.join(", ")}.`);
  }
  return value;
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
export const validateAction = (
  value: unknown,
  where: string,
  warnings: string[] = [],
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

const starActions = (
  raw: Record<string, unknown>,
  warnings: string[],
): ResolvedConfig["starActions"] => {
  const value = raw["star_actions"];
  if (value === undefined || value === null) return [undefined, undefined, undefined];
  if (!Array.isArray(value)) {
    throw new Error(`"star_actions" must be a list of up to ${FIGURE_COUNT} actions.`);
  }
  if (value.length > FIGURE_COUNT) {
    throw new Error(
      `"star_actions" has ${value.length} items, but there are only ${FIGURE_COUNT} stars.`,
    );
  }
  const items = value as unknown[];
  const star = (index: number): ActionConfig | undefined =>
    validateAction(items[index], `star_actions (star ${index + 1})`, warnings);
  return [star(0), star(1), star(2)];
};

/** Throws a readable `Error`; Home Assistant shows it as an error card. */
export const validateConfig = (raw: unknown): ValidationResult => {
  if (!isRecord(raw)) {
    throw new Error("Invalid configuration: expected a card configuration object.");
  }
  const warnings = Object.keys(raw)
    .filter((key) => !KNOWN_KEYS.has(key))
    .map((key) => `Unknown option "${key}" is ignored.`);

  return {
    config: {
      theme: theme(raw),
      title: optionalString(raw, "title"),
      subtitle: optionalString(raw, "subtitle"),
      childName: optionalString(raw, "child_name"),
      goodnightText: optionalLine(raw, "goodnight_text"),
      goodnightSubtext: optionalLine(raw, "goodnight_subtext"),
      sound: optionalBoolean(raw, "sound", DEFAULTS.sound),
      lullaby: optionalBoolean(raw, "lullaby", DEFAULTS.lullaby),
      vibration: optionalBoolean(raw, "vibration", DEFAULTS.vibration),
      autoCloseMinutes: autoClose(raw),
      starActions: starActions(raw, warnings),
      onComplete: validateAction(raw["on_complete"], "on_complete", warnings),
    },
    warnings,
  };
};
