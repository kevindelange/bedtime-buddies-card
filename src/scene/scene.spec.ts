import { css, html, svg } from "lit";
import { classMap } from "lit/directives/class-map.js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Figure } from "../art/figure";
import type { Point } from "../art/layout";
import type { AudioEngine } from "../audio/engine";
import { validateConfig } from "../config/validate";
import { TIMELINE } from "../ritual/timeline";
import { jungleTheme } from "../themes/jungle/jungle-theme";
import { starsTheme } from "../themes/stars/stars-theme";
import type { SceneTheme } from "../themes/theme";
import { BedtimeBuddiesScene, type FigureDoneDetail, SCENE_TAG } from "./scene";
import { COOLDOWN_MS } from "./touch/hit-test";

const createScene = (
  raw: Record<string, unknown> = {},
  themes: SceneTheme[] = [starsTheme],
): BedtimeBuddiesScene => {
  const scene = document.createElement(SCENE_TAG);
  scene.config = validateConfig({ type: "custom:bedtime-buddies-card", ...raw }).config;
  scene.themes = themes;
  scene.language = "en";
  document.body.append(scene);
  return scene;
};

const fakeAudio = () => {
  const audio = {
    figureBell: vi.fn(),
    lullaby: vi.fn(),
    silence: vi.fn(),
    suspend: vi.fn(),
    unlock: vi.fn(),
  };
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

const testFigure = (x: number, index: number): Figure => ({
  at: { x, y: 50 },
  render: (look, order) => svg`<circle class=${classMap({ "test-figure": true, [look]: true })}
    data-index=${index} data-order=${order ?? ""}></circle>`,
});

const testTheme: SceneTheme = {
  id: "stars",
  figures: [50, 200, 350].map(testFigure),
  goodnight: { text: 600, subtext: 640 },
  styles: css`
    .test-figure {
      fill: red;
    }
  `,
  renderBackdrop: ({ done, phase }) =>
    html`<div class="backdrop" data-done=${done} data-phase=${phase}></div>`,
  defs: svg`<g class="defs"></g>`,
  scenery: svg`<g class="scenery"></g>`,
  front: svg`<g class="front"></g>`,
};

const styleText = (root: ShadowRoot): string =>
  [
    ...root.adoptedStyleSheets.flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText)),
    ...[...root.querySelectorAll("style")].map((style) => style.textContent),
  ].join("\n");

describe("scene", () => {
  it("draws what its theme draws, with the theme's styles", async () => {
    const scene = createScene({ child_name: "Mila" }, [testTheme]);
    await scene.updateComplete;
    const root = scene.shadowRoot!;
    expect(root.querySelectorAll(".test-figure.waiting")).toHaveLength(3);
    const parts = ["defs", "scenery", "front"].map((name) => root.querySelector(`.${name}`));
    expect(parts).not.toContain(null);
    expect(root.querySelector(".goodnight")?.getAttribute("y")).toBe("600");
    // What moves at the end is drawn apart from the figures, so the figures are not drawn again.
    expect(root.querySelector(".scenery-layer .scenery")).not.toBeNull();
    expect(root.querySelector(".extra-layer .goodnight")).not.toBeNull();
    expect(root.querySelectorAll(".figures-layer .test-figure")).toHaveLength(3);
    expect(styleText(root)).toContain(".test-figure");
    expect(styleText(root)).toContain(".controls");
    expect(styleText(root)).not.toMatch(/\.star\b/);

    scene.tapFigure(2);
    await scene.updateComplete;
    const done = root.querySelector(".test-figure.done");
    expect([done?.getAttribute("data-index"), done?.getAttribute("data-order")]).toEqual(["2", "1"]);
    expect(root.querySelector(".backdrop")?.getAttribute("data-done")).toBe("1");

    scene.tapFigure(0);
    scene.tapFigure(1);
    vi.advanceTimersByTime(TIMELINE.settled);
    await scene.updateComplete;
    expect(root.querySelectorAll(".test-figure.settled")).toHaveLength(3);
    expect(root.querySelector(".backdrop")?.getAttribute("data-phase")).toBe("settled");
  });

  it("lets a parent pick a theme first, then starts the ritual in it", async () => {
    const scene = createScene({}, [starsTheme, jungleTheme]);
    const done = vi.fn();
    scene.addEventListener("figure-done", done);
    await scene.updateComplete;
    const root = scene.shadowRoot!;
    expect(root.querySelector(".picker-heading")?.textContent).toBe("Choose a theme");
    expect(root.querySelector(".dialog")?.getAttribute("aria-label")).toBe("Bedtime buddies");
    const buttons = [...root.querySelectorAll<HTMLButtonElement>(".choices .choice")];
    expect(buttons.map((button) => button.querySelector(".name")?.textContent)).toEqual(["Stars", "Jungle"]);
    expect(buttons.map((button) => button.querySelector("bedtime-buddies-theme-preview")?.theme)).toEqual([
      starsTheme,
      jungleTheme,
    ]);
    expect(root.querySelector(".foreground")).toBeNull();
    scene.tapFigure(0);
    expect(done).not.toHaveBeenCalled();

    buttons[1]?.click();
    await scene.updateComplete;
    expect(scene.theme).toBe(jungleTheme);
    expect(root.querySelector(".picker")).toBeNull();
    expect(root.querySelector(".dialog")?.getAttribute("aria-label")).toBe("Bedtime jungle");
    expect(root.querySelectorAll(".animal")).toHaveLength(3);
    expect(styleText(root)).toContain(".animal");
    scene.tapFigure(0);
    expect(done).toHaveBeenCalledOnce();
  });

  it("picks a theme with a touch that slides a little, but not with a swipe", async () => {
    const scene = createScene({}, [starsTheme, jungleTheme]);
    await scene.updateComplete;
    const jungle = scene.shadowRoot!.querySelectorAll(".choices .choice")[1]!;
    const touch = (type: string, clientX: number): Event => {
      const event = Object.assign(new Event(type, { bubbles: true, cancelable: true }), {
        changedTouches: [{ identifier: 0, clientX }],
      });
      jungle.dispatchEvent(event);
      return event;
    };

    touch("touchstart", 200);
    expect(touch("touchend", 80).defaultPrevented).toBe(false);
    expect(scene.theme).toBeUndefined();

    touch("touchstart", 200);
    expect(touch("touchend", 225).defaultPrevented).toBe(true);
    expect(scene.theme).toBe(jungleTheme);
  });

  it("skips the choice with a single theme, and offers no way back to it", async () => {
    const scene = createScene({}, [jungleTheme]);
    await scene.updateComplete;
    expect(scene.theme).toBe(jungleTheme);
    expect(scene.shadowRoot?.querySelector(".picker")).toBeNull();
    expect(scene.shadowRoot?.querySelector("button.back")).toBeNull();
  });

  it("lets a parent go back to the choice, stops the lullaby and starts over in the next theme", async () => {
    const scene = createScene({ auto_close: 1 }, [starsTheme, jungleTheme]);
    const { audio, engine } = fakeAudio();
    scene.audio = engine;
    const orders: number[] = [];
    scene.addEventListener("figure-done", ({ detail }) => orders.push(detail.order));
    const root = scene.shadowRoot!;
    await scene.updateComplete;
    expect(root.querySelector("button.back")).toBeNull();

    scene.chooseTheme(starsTheme);
    await scene.updateComplete;
    [0, 1, 2].forEach((index) => {
      scene.tapFigure(index);
    });
    vi.advanceTimersByTime(TIMELINE.settled);
    await scene.updateComplete;
    const back = root.querySelector<HTMLButtonElement>("button.back");
    expect(back?.getAttribute("aria-label")).toBe("Choose another theme");

    expect(audio.lullaby).toHaveBeenCalledOnce();

    back?.click();
    await scene.updateComplete;
    expect(audio.silence).toHaveBeenCalledOnce();
    expect(scene.theme).toBeUndefined();
    expect(root.querySelector(".picker")).not.toBeNull();
    expect(root.querySelector(".dialog")?.classList.contains("settled")).toBe(false);
    expect(root.querySelector("button.back")).toBeNull();
    vi.advanceTimersByTime(60_000);
    expect(scene.isConnected).toBe(true);

    scene.chooseTheme(jungleTheme);
    await scene.updateComplete;
    expect(root.querySelectorAll(".animal:not(.is-asleep)")).toHaveLength(3);
    expect(styleText(root)).toContain(".animal");
    scene.tapFigure(1);
    expect(orders).toEqual([1, 2, 3, 1]);
  });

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

  it("rings, fires figure-done in tapping order and finishes once", async () => {
    const { audio, engine } = fakeAudio();
    const scene = createScene();
    scene.audio = engine;
    const done: FigureDoneDetail[] = [];
    scene.addEventListener("figure-done", ({ detail }) => done.push(detail));
    scene.tapFigure(2);
    scene.tapFigure(2);
    scene.tapFigure(0);
    scene.tapFigure(1);
    expect(done).toEqual([
      { order: 1, complete: false },
      { order: 2, complete: false },
      { order: 3, complete: true },
    ]);
    expect(audio.figureBell.mock.calls).toEqual([[1], [2], [3]]);
    await scene.updateComplete;
    expect(scene.shadowRoot?.querySelectorAll(".is-on")).toHaveLength(3);

    vi.advanceTimersByTime(TIMELINE.ending);
    expect(audio.lullaby).toHaveBeenCalledTimes(1);
    await scene.updateComplete;
    expect(scene.shadowRoot?.querySelector(".dialog")?.classList.contains("ending")).toBe(true);
    vi.advanceTimersByTime(TIMELINE.night);
    await scene.updateComplete;
    const classes = scene.shadowRoot?.querySelector(".dialog")?.classList;
    expect(classes?.contains("settled")).toBe(true);
    expect(classes?.contains("night")).toBe(true);
    expect(scene.shadowRoot?.querySelectorAll(".is-on")).toHaveLength(3);
    expect(scene.shadowRoot?.querySelector(".sloth.is-asleep")).not.toBeNull();
    expect(scene.shadowRoot?.querySelector(".zzz")).not.toBeNull();
    expect(scene.shadowRoot?.querySelector(".dim")).toBeNull();
  });

  it("pops each next star a little less", async () => {
    const scene = createScene();
    scene.tapFigure(1);
    scene.tapFigure(2);
    scene.tapFigure(0);
    await scene.updateComplete;
    const pop = (index: number) =>
      scene.shadowRoot?.querySelector<SVGGElement>(`.star-${index}`)?.style.getPropertyValue("--pop");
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
    [0, 1, 2].forEach((index) => {
      scene.tapFigure(index);
    });
    vi.advanceTimersByTime(TIMELINE.ending);
    expect(silent.audio.figureBell).not.toHaveBeenCalled();
    expect(silent.audio.lullaby).not.toHaveBeenCalled();
    scene.close();

    const bells = fakeAudio();
    const second = createScene({ lullaby: false });
    second.audio = bells.engine;
    [0, 1, 2].forEach((index) => {
      second.tapFigure(index);
    });
    vi.advanceTimersByTime(TIMELINE.ending);
    expect(bells.audio.figureBell).toHaveBeenCalledTimes(3);
    expect(bells.audio.lullaby).not.toHaveBeenCalled();
  });

  describe("touch", () => {
    let now = 0;

    // Screen pixels are viewBox units here, as on a screen of exactly 400 × 760.
    beforeEach(() => {
      vi.spyOn(SVGSVGElement.prototype, "getScreenCTM").mockReturnValue(new DOMMatrix());
      vi.spyOn(performance, "now").mockImplementation(() => now);
    });

    const touch = (scene: BedtimeBuddiesScene, type: "pointerdown" | "pointerup", at: Point) => {
      const event = new PointerEvent(type, {
        clientX: at.x,
        clientY: at.y,
        bubbles: true,
        cancelable: true,
      });
      scene.shadowRoot?.querySelector(".stage")?.dispatchEvent(event);
      return event;
    };

    const tappedOrders = (scene: BedtimeBuddiesScene): number[] => {
      const orders: number[] = [];
      scene.addEventListener("figure-done", ({ detail }) => orders.push(detail.order));
      return orders;
    };

    it("wakes the figure a touch starts on, and ignores touches for a moment after", async () => {
      const scene = createScene({}, [testTheme]);
      const orders = tappedOrders(scene);
      await scene.updateComplete;

      const down = touch(scene, "pointerdown", { x: 210, y: 60 });
      expect(down.defaultPrevented).toBe(true);
      expect(orders).toEqual([1]);

      now += COOLDOWN_MS - 1;
      touch(scene, "pointerdown", { x: 50, y: 50 });
      expect(orders).toEqual([1]);

      now += 1;
      touch(scene, "pointerdown", { x: 50, y: 50 });
      expect(orders).toEqual([1, 2]);
    });

    it("also counts a touch that only ends on a figure, such as a swipe", async () => {
      const scene = createScene({}, [testTheme]);
      const orders = tappedOrders(scene);
      await scene.updateComplete;
      touch(scene, "pointerdown", { x: 350, y: 400 });
      touch(scene, "pointerup", { x: 350, y: 60 });
      expect(orders).toEqual([1]);
    });

    it("twinkles a little next to a figure, and only where the touch starts", async () => {
      const scene = createScene({}, [testTheme]);
      const orders = tappedOrders(scene);
      await scene.updateComplete;
      touch(scene, "pointerdown", { x: 200, y: 500 });
      touch(scene, "pointerup", { x: 200, y: 520 });
      await scene.updateComplete;
      expect(orders).toEqual([]);
      expect(scene.shadowRoot?.querySelectorAll(".miss")).toHaveLength(1);

      vi.advanceTimersByTime(1000);
      await scene.updateComplete;
      expect(scene.shadowRoot?.querySelector(".miss")).toBeNull();
    });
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
    [0, 1, 2].forEach((index) => {
      scene.tapFigure(index);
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
    const withSignal = added.mock.calls.filter(([, , options]) => signalOf(options));
    const withoutSignal = added.mock.calls.filter(([, , options]) => !signalOf(options));
    expect(withSignal.every(([, , options]) => signalOf(options)?.aborted)).toBe(true);
    const types = (calls: unknown[][]) => calls.map(([type]) => type).sort();
    expect(types(removed.mock.calls)).toEqual(types(withoutSignal));

    const after = new KeyboardEvent("keydown", { key: "Escape", cancelable: true });
    window.dispatchEvent(after);
    expect(after.defaultPrevented).toBe(false);
  });

  it("closes by itself after auto_close minutes", () => {
    const scene = createScene({ auto_close: 2 });
    [0, 1, 2].forEach((index) => {
      scene.tapFigure(index);
    });
    vi.advanceTimersByTime(2 * 60_000 - 1);
    expect(scene.isConnected).toBe(true);
    vi.advanceTimersByTime(1);
    expect(scene.isConnected).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("stays open with auto_close 0", () => {
    const scene = createScene();
    [0, 1, 2].forEach((index) => {
      scene.tapFigure(index);
    });
    vi.advanceTimersByTime(60 * 60_000);
    expect(scene.isConnected).toBe(true);
  });

  it("cleans up when removed from the page without the close button", () => {
    const scene = createScene();
    scene.tapFigure(0);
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
