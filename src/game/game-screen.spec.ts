import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BedtimeStarsGame, GAME_TAG } from "./game-screen";
import { TIMELINE } from "./timeline";
import { validateConfig } from "../config/validate";
import { createLocalize } from "../localize/localize";
import type { AudioEngine } from "../audio/engine";

const createGame = (raw: Record<string, unknown> = {}): BedtimeStarsGame => {
  const game = document.createElement(GAME_TAG);
  game.config = validateConfig({ type: "custom:bedtime-stars-card", ...raw }).config;
  game.localize = createLocalize("en");
  document.body.append(game);
  return game;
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

describe("game screen", () => {
  it("opens as a dialog on top of everything", async () => {
    const game = createGame({ child_name: "Mila" });
    await game.updateComplete;
    const dialog = game.shadowRoot?.querySelector(".dialog");
    expect(dialog?.tagName).toBe("DIALOG");
    expect((dialog as HTMLDialogElement | null)?.open).toBe(true);
    expect(dialog?.getAttribute("aria-label")).toBe("Bedtime stars");
    expect(game.shadowRoot?.querySelector(".goodnight")?.textContent.trim()).toBe(
      "Sleep tight, Mila",
    );
    expect(game.shadowRoot?.querySelectorAll(".is-off")).toHaveLength(3);
  });

  it("rings, runs the star handler in lighting order and finishes once", async () => {
    const { audio, engine } = fakeAudio();
    const game = createGame();
    game.audio = engine;
    const onStar = vi.fn();
    game.onStar = onStar;
    game.lightStar(2);
    game.lightStar(2);
    game.lightStar(0);
    game.lightStar(1);
    expect(onStar.mock.calls).toEqual([
      [1, false],
      [2, false],
      [3, true],
    ]);
    expect(audio.starBell.mock.calls).toEqual([[1], [2], [3]]);
    await game.updateComplete;
    expect(game.shadowRoot?.querySelectorAll(".is-on")).toHaveLength(3);

    vi.advanceTimersByTime(TIMELINE.moon);
    expect(audio.lullaby).toHaveBeenCalledTimes(1);
    await game.updateComplete;
    expect(game.shadowRoot?.querySelector(".dialog")?.classList.contains("moon-up")).toBe(true);
    vi.advanceTimersByTime(TIMELINE.shootingStars);
    await game.updateComplete;
    const classes = game.shadowRoot?.querySelector(".dialog")?.classList;
    expect(classes?.contains("settled")).toBe(true);
    expect(classes?.contains("shooting")).toBe(true);
    expect(game.shadowRoot?.querySelectorAll(".is-on")).toHaveLength(3);
    expect(game.shadowRoot?.querySelector<SVGGElement>(".window")?.style.opacity).toBe("0.12");
    expect(game.shadowRoot?.querySelector(".dim")).toBeNull();
  });

  it("pops each next star a little less", async () => {
    const game = createGame();
    game.lightStar(1);
    game.lightStar(2);
    game.lightStar(0);
    await game.updateComplete;
    const pop = (i: number) =>
      game.shadowRoot?.querySelector<SVGGElement>(`.star-${i}`)?.style.getPropertyValue("--pop");
    expect([pop(1), pop(2), pop(0)]).toEqual(["1.32", "1.2", "1.1"]);
  });

  it("tells the parent's story in the end text", async () => {
    const game = createGame({ child_name: "Mila" });
    await game.updateComplete;
    expect(game.shadowRoot?.querySelector(".goodnight-sub")?.textContent.trim()).toBe(
      "The stars are watching over you",
    );
  });

  it("leaves out an empty end line, or both", async () => {
    const onlyFirst = createGame({ child_name: "Mila", goodnight_subtext: "" });
    await onlyFirst.updateComplete;
    expect(onlyFirst.shadowRoot?.querySelector(".goodnight")?.textContent.trim()).toBe(
      "Sleep tight, Mila",
    );
    expect(onlyFirst.shadowRoot?.querySelector(".goodnight-sub")).toBeNull();

    const none = createGame({ goodnight_text: "", goodnight_subtext: "" });
    await none.updateComplete;
    expect(none.shadowRoot?.querySelectorAll(".goodnight")).toHaveLength(0);
  });

  it("stays silent with sound off, and skips only the lullaby with lullaby off", () => {
    const silent = fakeAudio();
    const game = createGame({ sound: false });
    game.audio = silent.engine;
    [0, 1, 2].forEach((i) => {
      game.lightStar(i);
    });
    vi.advanceTimersByTime(TIMELINE.moon);
    expect(silent.audio.starBell).not.toHaveBeenCalled();
    expect(silent.audio.lullaby).not.toHaveBeenCalled();
    game.close();

    const bells = fakeAudio();
    const second = createGame({ lullaby: false });
    second.audio = bells.engine;
    [0, 1, 2].forEach((i) => {
      second.lightStar(i);
    });
    vi.advanceTimersByTime(TIMELINE.moon);
    expect(bells.audio.starBell).toHaveBeenCalledTimes(3);
    expect(bells.audio.lullaby).not.toHaveBeenCalled();
  });

  it("vibrates only when enabled", () => {
    const vibrate = vi.fn(() => true);
    Object.defineProperty(navigator, "vibrate", { value: vibrate, configurable: true });
    createGame().lightStar(0);
    expect(vibrate).toHaveBeenCalledWith(35);
    vibrate.mockClear();
    createGame({ vibration: false }).lightStar(0);
    expect(vibrate).not.toHaveBeenCalled();
  });

  it("keeps playing when the star handler throws", () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const game = createGame();
    game.onStar = () => {
      throw new Error("boom");
    };
    expect(() => {
      game.lightStar(0);
    }).not.toThrow();
  });

  it("stays open as a modal dialog when the browser asks it to close", async () => {
    const game = createGame();
    await game.updateComplete;
    const dialog = game.shadowRoot?.querySelector("dialog");
    const cancel = new Event("cancel", { cancelable: true });
    dialog?.dispatchEvent(cancel);
    expect(cancel.defaultPrevented).toBe(true);
    dialog?.close();
    dialog?.dispatchEvent(new Event("close"));
    expect(dialog?.open).toBe(true);
    game.close();
    expect(dialog?.open).toBe(false);
  });

  it("blocks Escape", () => {
    createGame();
    const event = new KeyboardEvent("keydown", { key: "Escape", cancelable: true });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it("closes only via the close button, and cleans up everything", async () => {
    const added = vi.spyOn(window, "addEventListener");
    const removed = vi.spyOn(window, "removeEventListener");
    const { audio, engine } = fakeAudio();
    const onClose = vi.fn();
    const game = createGame({ auto_close: 1 });
    game.audio = engine;
    game.onClose = onClose;
    await game.updateComplete;
    [0, 1, 2].forEach((i) => {
      game.lightStar(i);
    });
    expect(vi.getTimerCount()).toBeGreaterThan(0);

    game.shadowRoot?.querySelector<HTMLButtonElement>("button.close")?.click();

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.body.querySelector(GAME_TAG)).toBeNull();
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
    const game = createGame({ auto_close: 2 });
    [0, 1, 2].forEach((i) => {
      game.lightStar(i);
    });
    vi.advanceTimersByTime(2 * 60_000 - 1);
    expect(game.isConnected).toBe(true);
    vi.advanceTimersByTime(1);
    expect(game.isConnected).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("stays open with auto_close 0", () => {
    const game = createGame();
    [0, 1, 2].forEach((i) => {
      game.lightStar(i);
    });
    vi.advanceTimersByTime(60 * 60_000);
    expect(game.isConnected).toBe(true);
  });

  it("cleans up when removed from the page without the close button", () => {
    const game = createGame();
    game.lightStar(0);
    game.remove();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("shows a warning sign for parents when an action failed", async () => {
    const game = createGame();
    await game.updateComplete;
    expect(game.shadowRoot?.querySelector("button.warning")).toBeNull();
    game.addFailure("Star 1 (light.turn_on)", "Entity not found");
    await game.updateComplete;
    const warning = game.shadowRoot?.querySelector<HTMLButtonElement>("button.warning");
    expect(warning?.getAttribute("aria-label")).toBe("Some actions failed");
    warning?.click();
    await game.updateComplete;
    expect(game.shadowRoot?.querySelector(".panel")?.textContent).toContain("Entity not found");
  });
});
