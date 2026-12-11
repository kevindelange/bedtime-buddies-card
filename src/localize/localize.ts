import { THEME_FIGURES, type ThemeName } from "../config/defaults";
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

/** The default texts are about stars; for animals, `animals.*` comes before them. */
const keysFor = (theme: ThemeName | undefined) => (key: string): string[] => {
  if (!theme) return [key];
  const figures = THEME_FIGURES[theme] === "stars" ? [] : [`${THEME_FIGURES[theme]}.${key}`];
  return [`themes.${theme}.${key}`, ...figures, key];
};

/**
 * Missing keys fall back to English, then to the key itself. With a theme, its own texts come
 * first (`themes.jungle.scene.watching`), then those of its kind of figures
 * (`animals.scene.warning_figure`), then the default (`scene.watching`).
 */
export const createLocalize = (
  language: string | undefined | null,
  theme?: ThemeName,
): LocalizeFunc => {
  const strings = LANGUAGES[resolveLanguage(language)];
  const candidates = keysFor(theme);
  return (key, vars) => {
    const text = candidates(key)
      .map((candidate) => lookup(strings, candidate) ?? lookup(en, candidate))
      .find((found) => found !== undefined) ?? key;
    if (!vars) return text;
    return text.replace(/\{(\w+)\}/g, (match, name: string) =>
      name in vars ? String(vars[name]) : match);
  };
};

export const hassLanguage = (hass: HomeAssistant | undefined): string | undefined =>
  hass?.locale?.language ?? hass?.language;

/** Without a name, `{name}` goes with its comma: "Sleep tight, {name}" → "Sleep tight". */
export const fillName = (template: string, name: string | undefined): string => {
  // A function, so a "$" in the name is not read as a replacement pattern.
  if (name) return template.replace(/\{name\}/g, () => name);
  return template
    .replace(/^\s*\{name\}[\s,]*/, "")
    .replace(/[\s,]*\{name\}/g, "")
    .trim();
};

/** With `{name}` still in them, as the editor shows them. */
export const defaultEndTexts = (localize: LocalizeFunc): { text: string; subtext: string } => ({
  text: localize("scene.goodnight_name"),
  subtext: localize("scene.watching"),
});

export const endTexts = (
  localize: LocalizeFunc,
  config: {
    childName: string | undefined;
    goodnightText: string | undefined;
    goodnightSubtext: string | undefined;
  },
): { text: string; subtext: string } => {
  const defaults = defaultEndTexts(localize);
  return {
    text: fillName(config.goodnightText ?? defaults.text, config.childName),
    subtext: fillName(config.goodnightSubtext ?? defaults.subtext, config.childName),
  };
};
