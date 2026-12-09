import { describe, expect, it } from "vitest";

import { validateConfig } from "./validate";

const base = { type: "custom:bedtime-stars-card" };

describe("validateConfig", () => {
  it("applies defaults for a minimal config", () => {
    const { config, warnings } = validateConfig(base);
    expect(warnings).toEqual([]);
    expect(config).toEqual({
      themes: ["stars"],
      title: undefined,
      subtitle: undefined,
      childName: undefined,
      goodnightText: undefined,
      goodnightSubtext: undefined,
      sound: true,
      lullaby: true,
      vibration: true,
      autoCloseMinutes: 0,
      starActions: [undefined, undefined, undefined],
      onComplete: undefined,
    });
  });

  it("reads all options", () => {
    const action = { action: "perform-action", perform_action: "light.turn_on" };
    const { config } = validateConfig({
      ...base,
      themes: ["mountains"],
      title: "Time for bed",
      subtitle: "Wake up the stars",
      child_name: " Mila ",
      goodnight_text: "Good night, {name}",
      goodnight_subtext: "Sweet dreams",
      sound: false,
      lullaby: false,
      vibration: false,
      auto_close: 5,
      star_actions: [action, null, action],
      on_complete: { action: "perform-action", perform_action: "script.turn_on" },
    });
    expect(config.themes).toEqual(["mountains"]);
    expect(config.title).toBe("Time for bed");
    expect(config.childName).toBe("Mila");
    expect(config.goodnightText).toBe("Good night, {name}");
    expect(config.goodnightSubtext).toBe("Sweet dreams");
    expect(config.sound).toBe(false);
    expect(config.lullaby).toBe(false);
    expect(config.vibration).toBe(false);
    expect(config.autoCloseMinutes).toBe(5);
    expect(config.starActions).toEqual([action, undefined, action]);
    expect(config.onComplete?.action).toBe("perform-action");
  });

  it("keeps an empty end text as an empty line, and a missing one as the default", () => {
    const empty = validateConfig({
      type: "custom:bedtime-stars-card",
      goodnight_text: "  ",
      goodnight_subtext: null,
    }).config;
    expect([empty.goodnightText, empty.goodnightSubtext]).toEqual(["", ""]);
    const missing = validateConfig({ type: "custom:bedtime-stars-card" }).config;
    expect([missing.goodnightText, missing.goodnightSubtext]).toEqual([undefined, undefined]);
    expect(() => validateConfig({ type: "custom:bedtime-stars-card", goodnight_text: 3 })).toThrow(
      /goodnight_text/,
    );
  });

  it("treats empty text as not set", () => {
    expect(validateConfig({ ...base, child_name: "  " }).config.childName).toBeUndefined();
  });

  it("allows fewer than three star actions", () => {
    const action = { action: "perform-action", perform_action: "light.turn_on" };
    expect(validateConfig({ ...base, star_actions: [action] }).config.starActions).toEqual([
      action,
      undefined,
      undefined,
    ]);
  });

  it("treats action none as an empty slot", () => {
    expect(
      validateConfig({ ...base, star_actions: [{ action: "none" }] }).config.starActions[0],
    ).toBeUndefined();
  });

  it("accepts the legacy service key", () => {
    const action = { action: "call-service", service: "light.turn_off" };
    expect(validateConfig({ ...base, star_actions: [action] }).config.starActions[0]).toEqual(
      action,
    );
  });

  it("treats an action that is not filled in yet as empty, with a warning", () => {
    // The visual editor writes this the moment you pick "Perform action".
    const { config, warnings } = validateConfig({
      ...base,
      star_actions: [null, { action: "perform-action" }],
      on_complete: { action: "call-service" },
    });
    expect(config.starActions[1]).toBeUndefined();
    expect(config.onComplete).toBeUndefined();
    expect(warnings).toEqual([
      "star_actions (star 2): no action chosen yet, so it does nothing.",
      "on_complete: no action chosen yet, so it does nothing.",
    ]);
  });

  it("warns about unknown keys but keeps working", () => {
    const { warnings } = validateConfig({ ...base, colour: "red", grid_options: {} });
    expect(warnings).toEqual(['Unknown option "colour" is ignored.']);
  });

  it("offers themes in a fixed order, once each, and stars when none are given", () => {
    const themes = (value: unknown) => validateConfig({ ...base, themes: value }).config.themes;
    expect(themes(["mountains", "stars", "mountains"])).toEqual(["stars", "mountains"]);
    expect(themes("mountains")).toEqual(["mountains"]);
    expect(themes([])).toEqual(["stars"]);
    expect(themes(null)).toEqual(["stars"]);
  });

  it.each([
    [null, /configuration object/],
    ["text", /configuration object/],
    [{ ...base, title: 3 }, /"title" must be text/],
    [{ ...base, themes: ["stars", "ocean"] }, /"themes" must be a list of: stars, mountains/],
    [{ ...base, sound: "yes" }, /"sound" must be true or false/],
    [{ ...base, auto_close: -1 }, /"auto_close"/],
    [{ ...base, auto_close: "5" }, /"auto_close"/],
    [{ ...base, star_actions: {} }, /must be a list/],
    [{ ...base, star_actions: [null, null, null, null] }, /4 items, but there are only 3 stars/],
    [{ ...base, star_actions: ["light.turn_on"] }, /star_actions \(star 1\) must be an action/],
    [{ ...base, star_actions: [{}] }, /needs an "action" key/],
    [
      { ...base, star_actions: [null, { action: "toggle" }] },
      /star_actions \(star 2\): action "toggle"/,
    ],
    [
      { ...base, on_complete: { action: "navigate", navigation_path: "/" } },
      /on_complete: action "navigate" is not supported/,
    ],
    [{ ...base, on_complete: { action: "perform-action", perform_action: "x" } }, /domain\.action/],
  ])("rejects %j", (config, message) => {
    expect(() => validateConfig(config)).toThrow(message);
  });
});
