import { describe, expect, it, vi } from "vitest";

import type { ActionConfig, HomeAssistant } from "../types/ha";
import { runStarActions } from "./star-actions";

const action = (name: string): ActionConfig => ({ action: "perform-action", perform_action: name });

const config = {
  starActions: [action("light.first"), undefined, action("light.third")] as const,
  onComplete: action("script.complete"),
};

const fakeHass = (failing: string[] = []) => {
  const callService = vi.fn<HomeAssistant["callService"]>((domain, service) =>
    failing.includes(`${domain}.${service}`)
      ? Promise.reject(new Error(`${domain}.${service} failed`))
      : Promise.resolve());
  return { hass: { callService }, names: () => callService.mock.calls.map((c) => `${c[0]}.${c[1]}`) };
};

describe("runStarActions", () => {
  it("runs the action of the n-th star, by lighting order", async () => {
    const { hass, names } = fakeHass();
    await runStarActions(config, { order: 1, complete: false }, hass, vi.fn());
    await runStarActions(config, { order: 2, complete: false }, hass, vi.fn());
    expect(names()).toEqual(["light.first"]);
  });

  it("runs on_complete after the last star's action", async () => {
    const { hass, names } = fakeHass();
    await runStarActions(config, { order: 3, complete: true }, hass, vi.fn());
    expect(names()).toEqual(["light.third", "script.complete"]);
  });

  it("reports each failure and still runs on_complete", async () => {
    const { hass, names } = fakeHass(["light.third", "script.complete"]);
    const onFailure = vi.fn();
    await runStarActions(config, { order: 3, complete: true }, hass, onFailure);
    expect(names()).toEqual(["light.third", "script.complete"]);
    expect(onFailure.mock.calls).toEqual([
      [{ slot: { kind: "star", order: 3 }, action: config.starActions[2], error: "light.third failed" }],
      [{ slot: { kind: "complete" }, action: config.onComplete, error: "script.complete failed" }],
    ]);
  });

  it("still runs on_complete when reporting a failure throws", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { hass, names } = fakeHass(["light.third"]);
    const onFailure = vi.fn(() => {
      throw new Error("listener failed");
    });
    await expect(
      runStarActions(config, { order: 3, complete: true }, hass, onFailure),
    ).resolves.toBeUndefined();
    expect(names()).toEqual(["light.third", "script.complete"]);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});
