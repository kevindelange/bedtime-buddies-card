import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ActionConfig, HomeAssistant } from "../types/ha";
import { createRitualActions } from "./ritual-actions";

const action = (name: string): ActionConfig => ({ action: "perform-action", perform_action: name });

const dim = (pct: number, transition: number): ActionConfig => ({
  action: "perform-action",
  perform_action: "light.turn_on",
  data: { brightness_pct: pct, transition },
});

const config = {
  actions: [action("light.first"), undefined, action("light.third")] as const,
  onComplete: action("script.complete"),
};

const fakeHass = (failing: string[] = []) => {
  const callService = vi.fn<HomeAssistant["callService"]>((domain, service) =>
    failing.includes(`${domain}.${service}`)
      ? Promise.reject(new Error(`${domain}.${service} failed`))
      : Promise.resolve());
  return {
    hass: () => ({ callService }),
    callService,
    names: () => callService.mock.calls.map(([domain, service]) => `${domain}.${service}`),
  };
};

/** Runs every timer, so `on_complete` does not wait for real. */
const settle = async (running: Promise<void>): Promise<void> => {
  await vi.runAllTimersAsync();
  await running;
};

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("createRitualActions", () => {
  it("runs the action of the n-th star, by lighting order", async () => {
    const { hass, names } = fakeHass();
    const run = createRitualActions(config, hass, vi.fn());
    await run({ order: 1, complete: false });
    await run({ order: 2, complete: false });
    expect(names()).toEqual(["light.first"]);
  });

  it("runs on_complete a second after the last star's action", async () => {
    const { hass, names } = fakeHass();
    const running = createRitualActions(config, hass, vi.fn())({ order: 3, complete: true });
    await vi.advanceTimersByTimeAsync(999);
    expect(names()).toEqual(["light.third"]);
    await settle(running);
    expect(names()).toEqual(["light.third", "script.complete"]);
  });

  it("waits until the last transition of any star is over", async () => {
    const { hass, callService } = fakeHass();
    const run = createRitualActions(
      { actions: [undefined, dim(35, 20), dim(5, 4)], onComplete: dim(1, 300) },
      hass,
      vi.fn(),
    );
    void run({ order: 1, complete: false });
    void run({ order: 2, complete: false });
    void run({ order: 3, complete: true });
    await vi.advanceTimersByTimeAsync(20_000);
    expect(callService).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1000);
    expect(callService).toHaveBeenCalledTimes(3);
    expect(callService.mock.calls[2]?.[2]).toEqual({ brightness_pct: 1, transition: 300 });
  });

  it("uses the hass of the moment it runs on_complete", async () => {
    const first = fakeHass();
    const later = fakeHass();
    let hass = first.hass;
    const ritual = createRitualActions(config, () => hass(), vi.fn());
    const running = ritual({ order: 3, complete: true });
    await vi.advanceTimersByTimeAsync(0);
    hass = later.hass;
    await settle(running);
    expect(first.names()).toEqual(["light.third"]);
    expect(later.names()).toEqual(["script.complete"]);
  });

  it("reports each failure and still runs on_complete", async () => {
    const { hass, names } = fakeHass(["light.third", "script.complete"]);
    const onFailure = vi.fn();
    await settle(createRitualActions(config, hass, onFailure)({ order: 3, complete: true }));
    expect(names()).toEqual(["light.third", "script.complete"]);
    expect(onFailure.mock.calls).toEqual([
      [{ slot: { kind: "figure", order: 3 }, action: config.actions[2], error: "light.third failed" }],
      [{ slot: { kind: "complete" }, action: config.onComplete, error: "script.complete failed" }],
    ]);
  });

  it("still runs on_complete when reporting a failure throws", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { hass, names } = fakeHass(["light.third"]);
    const onFailure = vi.fn(() => {
      throw new Error("listener failed");
    });
    const running = createRitualActions(config, hass, onFailure)({ order: 3, complete: true });
    await expect(settle(running)).resolves.toBeUndefined();
    expect(names()).toEqual(["light.third", "script.complete"]);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});
