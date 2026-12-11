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
      goodnight_text: "Sleep tight, {name}",
      goodnight_subtext: "The stars are watching over you",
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

  it("stores end texts only when they differ from the default", () => {
    const config = formDataToConfig(
      { type: "custom:bedtime-buddies-card", goodnight_text: "Good night, {name}" },
      {
        goodnight_text: "Sweet dreams, {name}",
        goodnight_subtext: "The stars are watching over you",
      },
      defaults,
    );
    expect(config).toEqual({
      type: "custom:bedtime-buddies-card",
      goodnight_text: "Sweet dreams, {name}",
    });
  });

  it("stores a cleared end text as an empty line, and the default again as nothing", () => {
    // Home Assistant's text field sends `undefined` when you clear it.
    const cleared = formDataToConfig(
      { type: "custom:bedtime-buddies-card", goodnight_subtext: "Sweet dreams" },
      { goodnight_text: undefined, goodnight_subtext: "  " },
      defaults,
    );
    expect(cleared).toEqual({
      type: "custom:bedtime-buddies-card",
      goodnight_text: "",
      goodnight_subtext: "",
    });
    const restored = formDataToConfig(
      cleared,
      { goodnight_text: "Sleep tight, {name}", goodnight_subtext: "" },
      defaults,
    );
    expect(restored).toEqual({ type: "custom:bedtime-buddies-card", goodnight_subtext: "" });
  });

  it("shows an empty line as an empty field, not as the default", () => {
    const data = configToFormData(
      { type: "custom:bedtime-buddies-card", goodnight_text: "", goodnight_subtext: null },
      defaults,
    );
    expect([data.goodnight_text, data.goodnight_subtext]).toEqual(["", ""]);
  });

  it("shows a stored end text instead of the default", () => {
    expect(
      configToFormData(
        { type: "custom:bedtime-buddies-card", goodnight_subtext: "Sweet dreams" },
        defaults,
      ).goodnight_subtext,
    ).toBe("Sweet dreams");
  });
});
