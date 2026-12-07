import type { HomeAssistant } from "../types/ha";
import { isRecord } from "../utils/record";
import en from "./languages/en.json";
import nl from "./languages/nl.json";

type Strings = typeof en;

const LANGUAGES: Record<string, Strings> = { en, nl };

export type Language = "en" | "nl";

/** Accepts tags such as "nl" and "en-GB". */
export const resolveLanguage = (tag: string | undefined | null): Language => {
  const base = (tag ?? "").toLowerCase().split(/[-_]/)[0];
  return base === "nl" ? "nl" : "en";
};

/** "game.close" → strings.game.close */
const lookup = (strings: Strings, key: string): string | undefined => {
  const value = key
    .split(".")
    .reduce<unknown>((node, part) => (isRecord(node) ? node[part] : undefined), strings);
  return typeof value === "string" ? value : undefined;
};

export type LocalizeFunc = (key: string, vars?: Record<string, string | number>) => string;

/** Missing keys fall back to English, then to the key itself. */
export const createLocalize = (language: string | undefined | null): LocalizeFunc => {
  const strings = LANGUAGES[resolveLanguage(language)] ?? en;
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

/** With `{name}` still in them, as the editor shows them. */
export const defaultEndTexts = (localize: LocalizeFunc): { text: string; subtext: string } => ({
  text: localize("game.goodnight_name"),
  subtext: localize("game.watching"),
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
