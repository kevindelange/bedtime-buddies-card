import { describe, expect, it, vi } from "vitest";
import { describeAction, runAction } from "./run-action";
import type { ActionConfig, HomeAssistant } from "../types/ha";

const fakeHass = (impl?: HomeAssistant["callService"]) => {
  const callService = vi.fn<HomeAssistant["callService"]>(impl ?? (() => Promise.resolve()));
  return { hass: { callService } satisfies HomeAssistant, callService };
};

describe("runAction", () => {
  it("does nothing for an empty slot or action none", async () => {
    const { hass, callService } = fakeHass();
    expect(await runAction(undefined, hass)).toEqual({ ok: true });
    expect(await runAction({ action: "none" }, hass)).toEqual({ ok: true });
    expect(callService).not.toHaveBeenCalled();
  });

  it("performs an action with data and target, and ignores confirmation", async () => {
    const { hass, callService } = fakeHass();
    const result = await runAction(
      {
        action: "perform-action",
        perform_action: "light.turn_on",
        target: { entity_id: "light.nightlight" },
        data: { brightness_pct: 5 },
        confirmation: { text: "Sure?" },
      },
      hass,
    );
    expect(result).toEqual({ ok: true });
    expect(callService).toHaveBeenCalledWith(
      "light",
      "turn_on",
      { brightness_pct: 5 },
      { entity_id: "light.nightlight" },
    );
  });

  it("supports the legacy call-service format", async () => {
    const { hass, callService } = fakeHass();
    await runAction(
      { action: "call-service", service: "script.turn_on", service_data: { a: 1 } },
      hass,
    );
    expect(callService).toHaveBeenCalledWith("script", "turn_on", { a: 1 }, undefined);
  });

  it("catches a rejected call", async () => {
    const { hass } = fakeHass(() => Promise.reject(new Error("Entity not found")));
    expect(
      await runAction({ action: "perform-action", perform_action: "light.turn_on" }, hass),
    ).toEqual({ ok: false, error: "Entity not found" });
  });

  it("catches a Home Assistant error object and a synchronous throw", async () => {
    const { hass: h1 } = fakeHass(() =>
      Promise.reject({ code: "not_found", message: "Action not found" }));
    const { hass: h2 } = fakeHass(() => {
      throw new Error("Connection lost");
    });
    const action: ActionConfig = { action: "perform-action", perform_action: "script.bedtime" };
    expect(await runAction(action, h1)).toEqual({ ok: false, error: "Action not found" });
    expect(await runAction(action, h2)).toEqual({ ok: false, error: "Connection lost" });
  });

  it("fails gently without hass or with an invalid name", async () => {
    expect(
      await runAction({ action: "perform-action", perform_action: "light.turn_on" }, undefined),
    ).toMatchObject({ ok: false });
    expect(
      await runAction({ action: "perform-action", perform_action: "nodot" }, fakeHass().hass),
    ).toMatchObject({ ok: false });
  });
});

describe("describeAction", () => {
  it("names actions for warnings", () => {
    expect(describeAction({ action: "perform-action", perform_action: "light.turn_on" })).toBe(
      "light.turn_on",
    );
    expect(describeAction({ action: "perform-action" })).toBe("perform-action");
    expect(describeAction({ action: "none" })).toBe("none");
  });
});
