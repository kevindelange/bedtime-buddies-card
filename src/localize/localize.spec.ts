import { describe, expect, it, vi } from "vitest";

import { THEME_FIGURES, THEME_NAMES, type ThemeName } from "../config/defaults";
import en from "./languages/en.json";
import { createLocalize, endTexts, fillName, hassLanguage, resolveLanguage } from "./localize";

const languages = import.meta.glob<object>("./languages/*.json", {
  eager: true,
  import: "default",
});

const keys = (strings: object, prefix = ""): string[] =>
  Object.entries(strings).flatMap(([key, value]) =>
    typeof value === "object" && value !== null
      ? keys(value as object, `${prefix}${key}.`)
      : [`${prefix}${key}`]);

describe("localize", () => {
  it("resolves languages from Home Assistant tags", () => {
    expect(resolveLanguage("nl")).toBe("nl");
    expect(resolveLanguage("nl-BE")).toBe("nl");
    expect(resolveLanguage("NL_nl")).toBe("nl");
    expect(resolveLanguage("en-GB")).toBe("en");
    expect(resolveLanguage("ja")).toBe("en");
    expect(resolveLanguage("de-CH")).toBe("de");
    expect(resolveLanguage("fr-BE")).toBe("fr");
    expect(resolveLanguage("es-419")).toBe("es");
    expect(resolveLanguage("it")).toBe("it");
    expect(resolveLanguage("constructor")).toBe("en");
    expect(resolveLanguage(undefined)).toBe("en");
  });

  it("translates to Dutch and falls back to English", () => {
    expect(createLocalize("nl")("card.title")).toBe("Slaapvriendjes");
    expect(createLocalize("ja")("card.title")).toBe("Bedtime buddies");
  });

  it("prefers a theme's own texts, and falls back to the shared ones", () => {
    expect(createLocalize("nl", "jungle")("scene.watching")).toBe("De vuurvliegjes passen op je");
    expect(createLocalize("de", "jungle")("scene.warning_figure", { n: 2 })).toBe("Tier 2");
    expect(createLocalize("nl", "jungle")("scene.close")).toBe("Sluiten");
    expect(createLocalize("nl", "stars")("scene.watching")).toBe("De sterren passen op je");
  });

  it("speaks of animals in every theme with animals, and of stars otherwise", () => {
    const label = (theme: ThemeName) => createLocalize("en", theme)("editor.action_1");
    expect(THEME_NAMES.map(label)).toEqual(
      THEME_NAMES.map((theme) => `Action for the 1st ${THEME_FIGURES[theme].slice(0, -1)}`),
    );
  });

  it("returns the key for unknown keys", () => {
    expect(createLocalize("nl")("does.not.exist")).toBe("does.not.exist");
  });

  it("fills in the child's name", () => {
    const none = { goodnightText: undefined, goodnightSubtext: undefined };
    expect(endTexts(createLocalize("en"), { ...none, childName: "Mila" })).toEqual({
      text: "Sleep tight, Mila",
      subtext: "The stars are watching over you",
    });
    expect(endTexts(createLocalize("nl"), { ...none, childName: "Mila" }).text).toBe(
      "Slaap lekker, Mila",
    );
    expect(endTexts(createLocalize("nl"), { ...none, childName: undefined }).text).toBe(
      "Slaap lekker",
    );
  });

  it.each([
    ["de", "Schlaf gut, Mila", "Schlaf gut"],
    ["fr", "Dors bien, Mila", "Dors bien"],
    ["es", "Dulces sueños, Mila", "Dulces sueños"],
    ["it", "Sogni d'oro, Mila", "Sogni d'oro"],
  ])("says good night in %s, with and without a name", (language, named, unnamed) => {
    const none = { goodnightText: undefined, goodnightSubtext: undefined };
    const localize = createLocalize(language);
    expect(endTexts(localize, { ...none, childName: "Mila" }).text).toBe(named);
    expect(endTexts(localize, { ...none, childName: undefined }).text).toBe(unnamed);
  });

  it("uses custom end texts, with the name filled in", () => {
    expect(
      endTexts(createLocalize("nl"), {
        childName: "Mila",
        goodnightText: "Welterusten {name}",
        goodnightSubtext: "{name}, de sterren waken over je",
      }),
    ).toEqual({ text: "Welterusten Mila", subtext: "Mila, de sterren waken over je" });
  });

  it("puts a name in as it is, even with a $ in it", () => {
    expect(fillName("Sleep tight, {name}", "Jo$&e")).toBe("Sleep tight, Jo$&e");
  });

  it("drops {name} neatly when there is no name", () => {
    expect(fillName("Sleep tight, {name}", undefined)).toBe("Sleep tight");
    expect(fillName("{name}, sleep tight", undefined)).toBe("sleep tight");
    expect(fillName("Good night {name}!", undefined)).toBe("Good night!");
    expect(fillName("Sweet dreams", undefined)).toBe("Sweet dreams");
  });

  it("leaves unknown placeholders alone", () => {
    expect(createLocalize("en")("scene.warning_figure", {})).toBe("Star {n}");
  });

  it.each(Object.entries(languages))("%s has the same keys as English", (_, strings) => {
    expect(keys(strings).sort()).toEqual(keys(en).sort());
  });
});

describe("hassLanguage", () => {
  it("prefers the locale, then the language field", () => {
    expect(hassLanguage({ locale: { language: "nl" }, language: "en", callService: vi.fn() })).toBe("nl");
    expect(hassLanguage({ language: "nl", callService: vi.fn() })).toBe("nl");
    expect(hassLanguage(undefined)).toBeUndefined();
  });
});
