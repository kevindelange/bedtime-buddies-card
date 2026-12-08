import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { AudioEngine } from "../audio/engine";
import { validateConfig } from "../config/validate";
import { createLocalize } from "../localize/localize";
import { TIMELINE } from "./ending/timeline";
import { BedtimeStarsScene, SCENE_TAG, type StarLitDetail } from "./scene";

const createScene = (raw: Record<string, unknown> = {}): BedtimeStarsScene => {
  const scene = document.createElement(SCENE_TAG);
  scene.config = validateConfig({ type: "custom:bedtime-stars-card", ...raw }).config;
  scene.localize = createLocalize("en");
  document.body.append(scene);
  return scene;
};

const fakeAudio = () => {
  const audio = { starBell: vi.fn(), lullaby: vi.fn(), suspend: vi.fn(), unlock: vi.fn() };
  return { audio, engine: audio as unknown as AudioEngine };
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(window.history, "back").mockImplementation(() => undefined);
  vi.spyOn(window.history, "go").mockImplementation(() => undefined);
});

afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("scene", () => {
  it("opens as a dialog on top of everything", async () => {
    const scene = createScene({ child_name: "Mila" });
    await scene.updateComplete;
    const dialog = scene.shadowRoot?.querySelector(".dialog");
    expect(dialog?.tagName).toBe("DIALOG");
    expect((dialog as HTMLDialogElement | null)?.open).toBe(true);
    expect(dialog?.getAttribute("aria-label")).toBe("Bedtime stars");
    expect(scene.shadowRoot?.querySelector(".goodnight")?.textContent.trim()).toBe(
      "Sleep tight, Mila",
    );
    expect(scene.shadowRoot?.querySelectorAll(".is-off")).toHaveLength(3);
  });

  it("rings, fires star-lit in lighting order and finishes once", async () => {
    const { audio, engine } = fakeAudio();
    const scene = createScene();
    scene.audio = engine;
    const lit: StarLitDetail[] = [];
    scene.addEventListener("star-lit", ({ detail }) => lit.push(detail));
    scene.lightStar(2);
    scene.lightStar(2);
    scene.lightStar(0);
    scene.lightStar(1);
    expect(lit).toEqual([
      { order: 1, complete: false },
      { order: 2, complete: false },
      { order: 3, complete: true },
    ]);
    expect(audio.starBell.mock.calls).toEqual([[1], [2], [3]]);
    await scene.updateComplete;
    expect(scene.shadowRoot?.querySelectorAll(".is-on")).toHaveLength(3);

    vi.advanceTimersByTime(TIMELINE.moon);
    expect(audio.lullaby).toHaveBeenCalledTimes(1);
    await scene.updateComplete;
    expect(scene.shadowRoot?.querySelector(".dialog")?.classList.contains("moon-up")).toBe(true);
    vi.advanceTimersByTime(TIMELINE.shootingStars);
    await scene.updateComplete;
    const classes = scene.shadowRoot?.querySelector(".dialog")?.classList;
    expect(classes?.contains("settled")).toBe(true);
    expect(classes?.contains("shooting")).toBe(true);
    expect(scene.shadowRoot?.querySelectorAll(".is-on")).toHaveLength(3);
    expect(scene.shadowRoot?.querySelector<SVGGElement>(".window")?.style.opacity).toBe("0.12");
    expect(scene.shadowRoot?.querySelector(".dim")).toBeNull();
  });

  it("pops each next star a little less", async () => {
    const scene = createScene();
    scene.lightStar(1);
    scene.lightStar(2);
    scene.lightStar(0);
    await scene.updateComplete;
    const pop = (i: number) =>
      scene.shadowRoot?.querySelector<SVGGElement>(`.star-${i}`)?.style.getPropertyValue("--pop");
    expect([pop(1), pop(2), pop(0)]).toEqual(["1.32", "1.2", "1.1"]);
  });

  it("tells the parent's story in the end text", async () => {
    const scene = createScene({ child_name: "Mila" });
    await scene.updateComplete;
    expect(scene.shadowRoot?.querySelector(".goodnight-sub")?.textContent.trim()).toBe(
      "The stars are watching over you",
    );
  });

  it("leaves out an empty end line, or both", async () => {
    const onlyFirst = createScene({ child_name: "Mila", goodnight_subtext: "" });
    await onlyFirst.updateComplete;
    expect(onlyFirst.shadowRoot?.querySelector(".goodnight")?.textContent.trim()).toBe(
      "Sleep tight, Mila",
    );
    expect(onlyFirst.shadowRoot?.querySelector(".goodnight-sub")).toBeNull();

    const none = createScene({ goodnight_text: "", goodnight_subtext: "" });
    await none.updateComplete;
    expect(none.shadowRoot?.querySelectorAll(".goodnight")).toHaveLength(0);
  });

  it("stays silent with sound off, and skips only the lullaby with lullaby off", () => {
    const silent = fakeAudio();
    const scene = createScene({ sound: false });
    scene.audio = silent.engine;
    [0, 1, 2].forEach((i) => {
      scene.lightStar(i);
    });
    vi.advanceTimersByTime(TIMELINE.moon);
    expect(silent.audio.starBell).not.toHaveBeenCalled();
    expect(silent.audio.lullaby).not.toHaveBeenCalled();
    scene.close();

    const bells = fakeAudio();
    const second = createScene({ lullaby: false });
    second.audio = bells.engine;
    [0, 1, 2].forEach((i) => {
      second.lightStar(i);
    });
    vi.advanceTimersByTime(TIMELINE.moon);
    expect(bells.audio.starBell).toHaveBeenCalledTimes(3);
    expect(bells.audio.lullaby).not.toHaveBeenCalled();
  });

  it("stays open as a modal dialog when the browser asks it to close", async () => {
    const scene = createScene();
    await scene.updateComplete;
    const dialog = scene.shadowRoot?.querySelector("dialog");
    const cancel = new Event("cancel", { cancelable: true });
    dialog?.dispatchEvent(cancel);
    expect(cancel.defaultPrevented).toBe(true);
    dialog?.close();
    dialog?.dispatchEvent(new Event("close"));
    expect(dialog?.open).toBe(true);
    scene.close();
    expect(dialog?.open).toBe(false);
  });

  it("blocks Escape", () => {
    createScene();
    const event = new KeyboardEvent("keydown", { key: "Escape", cancelable: true });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it("closes only via the close button, and cleans up everything", async () => {
    const added = vi.spyOn(window, "addEventListener");
    const removed = vi.spyOn(window, "removeEventListener");
    const { audio, engine } = fakeAudio();
    const onClose = vi.fn();
    const scene = createScene({ auto_close: 1 });
    scene.audio = engine;
    scene.addEventListener("scene-closed", onClose);
    await scene.updateComplete;
    [0, 1, 2].forEach((i) => {
      scene.lightStar(i);
    });
    expect(vi.getTimerCount()).toBeGreaterThan(0);

    scene.shadowRoot?.querySelector<HTMLButtonElement>("button.close")?.click();

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.body.querySelector(SCENE_TAG)).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
    expect(audio.suspend).toHaveBeenCalled();
    // The browser answers the guard's step back with a popstate; then all is gone.
    window.dispatchEvent(new PopStateEvent("popstate", { state: null }));
    const signalOf = (options: unknown) =>
      typeof options === "object" && options !== null && "signal" in options
        ? (options.signal as AbortSignal)
        : undefined;
    const withSignal = added.mock.calls.filter((c) => signalOf(c[2]));
    const withoutSignal = added.mock.calls.filter((c) => !signalOf(c[2]));
    expect(withSignal.every((c) => signalOf(c[2])?.aborted)).toBe(true);
    const types = (calls: unknown[][]) => calls.map((c) => c[0]).sort();
    expect(types(removed.mock.calls)).toEqual(types(withoutSignal));

    const after = new KeyboardEvent("keydown", { key: "Escape", cancelable: true });
    window.dispatchEvent(after);
    expect(after.defaultPrevented).toBe(false);
  });

  it("closes by itself after auto_close minutes", () => {
    const scene = createScene({ auto_close: 2 });
    [0, 1, 2].forEach((i) => {
      scene.lightStar(i);
    });
    vi.advanceTimersByTime(2 * 60_000 - 1);
    expect(scene.isConnected).toBe(true);
    vi.advanceTimersByTime(1);
    expect(scene.isConnected).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("stays open with auto_close 0", () => {
    const scene = createScene();
    [0, 1, 2].forEach((i) => {
      scene.lightStar(i);
    });
    vi.advanceTimersByTime(60 * 60_000);
    expect(scene.isConnected).toBe(true);
  });

  it("cleans up when removed from the page without the close button", () => {
    const scene = createScene();
    scene.lightStar(0);
    scene.remove();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("shows a warning sign for parents when an action failed", async () => {
    const scene = createScene();
    await scene.updateComplete;
    expect(scene.shadowRoot?.querySelector("button.warning")).toBeNull();
    scene.addFailure("Star 1 (light.turn_on)", "Entity not found");
    await scene.updateComplete;
    const warning = scene.shadowRoot?.querySelector<HTMLButtonElement>("button.warning");
    expect(warning?.getAttribute("aria-label")).toBe("Some actions failed");
    warning?.click();
    await scene.updateComplete;
    expect(scene.shadowRoot?.querySelector(".panel")?.textContent).toContain("Entity not found");
  });
});
