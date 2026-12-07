import { afterEach, describe, expect, it, vi } from "vitest";
import { VIBRATE_MS, vibrate } from "./haptics";
import type { HomeAssistant } from "../types/ha";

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
    const listener = (e: Event) => events.push(String((e as CustomEvent).detail));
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
