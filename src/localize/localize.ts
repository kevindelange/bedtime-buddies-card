import type { HomeAssistant } from "../types/ha";
import { isRecord } from "../utils/record";
import en from "./languages/en.json";

/**
 * Every file in languages/, named by language tag ("de.json", "pt-BR.json"): a new language
 * needs no code. Missing keys fall back to English.
 */
const LANGUAGES: Readonly<Record<string, unknown>> = Object.fromEntries(
  Object.entries(import.meta.glob("./languages/*.json", { eager: true, import: "default" })).map(
    ([path, strings]) => [path.slice(path.lastIndexOf("/") + 1, -".json".length).toLowerCase(), strings],
  ),
);

/** Accepts tags such as "nl", "en-GB" and "pt_BR": the full tag first, then the base language. */
export const resolveLanguage = (tag: string | undefined | null): string => {
  const full = (tag ?? "").toLowerCase().replace("_", "-");
  const base = full.split("-")[0] ?? "";
  return [full, base].find((candidate) => Object.hasOwn(LANGUAGES, candidate)) ?? "en";
};

/** "scene.close" → strings.scene.close */
const lookup = (strings: unknown, key: string): string | undefined => {
  const value = key
    .split(".")
    .reduce<unknown>((node, part) => (isRecord(node) ? node[part] : undefined), strings);
  return typeof value === "string" ? value : undefined;
};

export type LocalizeFunc = (key: string, vars?: Record<string, string | number>) => string;

/** Missing keys fall back to English, then to the key itself. */
export const createLocalize = (language: string | undefined | null): LocalizeFunc => {
  const strings = LANGUAGES[resolveLanguage(language)];
  return (key, vars) => {
    const text = lookup(strings, key) ?? lookup(en, key) ?? key;
    if (!vars) return text;
    return text.replace(/\{(\w+)\}/g, (match, name: string) =>
      name in vars ? String(vars[name]) : match);
  };
};

export const hassLanguage = (hass: HomeAssistant | undefined): string | undefined =>
  hass?.locale?.language ?? hass?.language;

/** Without a name, `{name}` goes with its comma: "Sleep tight, {name}" → "Sleep tight". */
export const fillName = (template: string, name: string | undefined): string => {
  if (name) return template.replace(/\{name\}/g, name);
  return template
    .replace(/^\s*\{name\}[\s,]*/, "")
    .replace(/[\s,]*\{name\}/g, "")
    .trim();
};

/**
 * With `{name}` still in them, as the editor shows them. `watchingKey`: the theme's second
 * line, such as "scene.watching".
 */
export const defaultEndTexts = (
  localize: LocalizeFunc,
  watchingKey: string,
): { text: string; subtext: string } => ({
  text: localize("scene.goodnight_name"),
  subtext: localize(watchingKey),
});

export const endTexts = (
  localize: LocalizeFunc,
  config: {
    childName: string | undefined;
    goodnightText: string | undefined;
    goodnightSubtext: string | undefined;
  },
  watchingKey: string,
): { text: string; subtext: string } => {
  const defaults = defaultEndTexts(localize, watchingKey);
  return {
    text: fillName(config.goodnightText ?? defaults.text, config.childName),
    subtext: fillName(config.goodnightSubtext ?? defaults.subtext, config.childName),
  };
};
