import { afterEach, describe, expect, it, vi } from "vitest";

import type { HomeAssistant } from "../types/ha";
import { vibrate, VIBRATE_MS } from "./haptics";

const hass = (external: boolean): HomeAssistant => ({
  ...(external ? { auth: { external: {} } } : {}),
  callService: () => Promise.resolve(),
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("vibrate", () => {
  it("asks the Companion app for a haptic instead of navigator.vibrate", () => {
    const native = vi.fn(() => true);
    Object.defineProperty(navigator, "vibrate", { value: native, configurable: true });
    const events: string[] = [];
    const listener = (event: Event) => events.push(String((event as CustomEvent).detail));
    window.addEventListener("haptic", listener);
    vibrate(hass(true));
    window.removeEventListener("haptic", listener);
    expect(events).toEqual(["light"]);
    expect(native).not.toHaveBeenCalled();
  });

  it("uses the Vibration API in a normal browser", () => {
    const native = vi.fn(() => true);
    Object.defineProperty(navigator, "vibrate", { value: native, configurable: true });
    vibrate(hass(false));
    expect(native).toHaveBeenCalledWith(VIBRATE_MS);
  });

  it("never throws", () => {
    Object.defineProperty(navigator, "vibrate", {
      value: () => {
        throw new Error("blocked");
      },
      configurable: true,
    });
    expect(() => {
      vibrate(undefined);
    }).not.toThrow();
  });
});
