import { describe, expect, it } from "vitest";

import { configToFormData, formDataToConfig } from "./form-data";

const action = { action: "perform-action" as const, perform_action: "light.turn_on" };
const defaults = { text: "Sleep tight, {name}", subtext: "The stars are watching over you" };

describe("editor form data", () => {
  it("flattens the actions and fills defaults", () => {
    expect(
      configToFormData(
        { type: "custom:bedtime-buddies-card", actions: [null, action] },
        defaults,
      ),
    ).toEqual({
      themes: ["stars"],
      custom_goodnight: false,
      sound: true,
      lullaby: true,
      vibration: true,
      auto_close: 0,
      action_2: action,
    });
  });

  it("takes out star_actions, the old name of actions, so the card works again", () => {
    const config = formDataToConfig(
      { type: "custom:bedtime-buddies-card", star_actions: [action] } as never,
      { action_1: action },
      defaults,
    );
    expect(config).toEqual({ type: "custom:bedtime-buddies-card", actions: [action] });
  });

  it("writes a short config back and keeps unknown keys", () => {
    const config = formDataToConfig(
      { type: "custom:bedtime-buddies-card", grid_options: { rows: 1 } } as never,
      {
        title: "",
        child_name: "Mila",
        sound: true,
        lullaby: false,
        vibration: true,
        auto_close: 0,
        action_2: action,
        on_complete: { action: "none" },
        goodnight_text: "Sleep tight, {name}",
        goodnight_subtext: "The stars are watching over you",
      },
      defaults,
    );
    expect(config).toEqual({
      type: "custom:bedtime-buddies-card",
      grid_options: { rows: 1 },
      child_name: "Mila",
      lullaby: false,
      actions: [null, action],
    });
  });

  it("stores the themes in a fixed order, and nothing for the default", () => {
    const base = { type: "custom:bedtime-buddies-card" as const };
    const write = (themes: ("stars" | "jungle")[]) =>
      formDataToConfig({ ...base, themes: ["jungle"] }, { themes }, defaults);
    expect(write(["jungle", "stars"])).toEqual({ ...base, themes: ["stars", "jungle"] });
    expect(write(["jungle"])).toEqual({ ...base, themes: ["jungle"] });
    expect(write(["stars"])).toEqual(base);
    expect(write([])).toEqual(base);
    expect(configToFormData({ ...base, themes: "jungle" }, defaults).themes).toEqual(["jungle"]);
  });

  it("removes actions when all are empty", () => {
    const config = formDataToConfig(
      { type: "custom:bedtime-buddies-card", actions: [action] },
      { action_1: { action: "none" } },
      defaults,
    );
    expect(config).toEqual({ type: "custom:bedtime-buddies-card" });
  });

  it("leaves the end texts to the theme until you change them", () => {
    const base = { type: "custom:bedtime-buddies-card" as const };
    expect(formDataToConfig(base, { custom_goodnight: false }, defaults)).toEqual(base);
    expect(formDataToConfig(
      { ...base, goodnight_text: "Night, {name}", goodnight_subtext: "" },
      { custom_goodnight: false, goodnight_text: "Night, {name}", goodnight_subtext: "" },
      defaults,
    )).toEqual(base);
  });

  it("stores both end texts once you change them, filled in with the defaults", () => {
    const base = { type: "custom:bedtime-buddies-card" as const };
    const config = formDataToConfig(base, { custom_goodnight: true }, defaults);
    expect(config).toEqual({
      ...base,
      goodnight_text: "Sleep tight, {name}",
      goodnight_subtext: "The stars are watching over you",
    });
    expect(configToFormData(config, defaults)).toMatchObject({
      custom_goodnight: true,
      goodnight_text: "Sleep tight, {name}",
      goodnight_subtext: "The stars are watching over you",
    });
  });

  it("gives a cleared field its default back, but keeps a line left out in YAML", () => {
    const previous = {
      type: "custom:bedtime-buddies-card" as const,
      goodnight_text: "Night, {name}",
      goodnight_subtext: "",
    };
    const data = configToFormData(previous, defaults);
    expect(data.goodnight_subtext).toBe("");
    // Home Assistant's text field sends `undefined` when you clear it.
    const config = formDataToConfig(previous, { ...data, goodnight_text: undefined }, defaults);
    expect(config).toEqual({
      type: "custom:bedtime-buddies-card",
      goodnight_text: "Sleep tight, {name}",
      goodnight_subtext: "",
    });
    expect(formDataToConfig(config, { ...data, goodnight_subtext: " Dream " }, defaults))
      .toMatchObject({ goodnight_subtext: "Dream" });
  });
});
