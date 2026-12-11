import type { HomeAssistant } from "../types/ha";

export const VIBRATE_MS = 35;

/**
 * In the Companion app (Android and iOS) `navigator.vibrate` does nothing. The app listens for
 * a `haptic` event on `window` instead (home-assistant/frontend:
 * src/external_app/external_app_entrypoint.ts). Elsewhere only Android browsers can vibrate.
 */
export const vibrate = (hass: HomeAssistant | undefined, browser: Window = window): void => {
  try {
    if (hass?.auth?.external) {
      browser.dispatchEvent(new CustomEvent("haptic", { detail: "light" }));
      return;
    }
    if ("vibrate" in browser.navigator) browser.navigator.vibrate(VIBRATE_MS);
  } catch {
    // Never let vibration stop the scene.
  }
};
