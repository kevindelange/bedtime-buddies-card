import "../main";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { BedtimeBuddiesScene } from "../scene/scene";
import { jungleTheme } from "../themes/jungle/jungle-theme";
import { starsTheme } from "../themes/stars/stars-theme";
import type { HomeAssistant } from "../types/ha";
import { BedtimeBuddiesCard } from "./bedtime-buddies-card";

const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

const createCard = (config: Record<string, unknown> = {}, language = "en") => {
  const card = document.createElement("bedtime-buddies-card");
  const callService = vi.fn<HomeAssistant["callService"]>(() => Promise.resolve());
  card.hass = { locale: { language }, callService };
  card.setConfig({ type: "custom:bedtime-buddies-card", ...config });
  document.body.append(card);
  return { card, callService };
};

const openScene = async (card: BedtimeBuddiesCard): Promise<BedtimeBuddiesScene> => {
  await card.updateComplete;
  card.shadowRoot?.querySelector("button")?.click();
  const scene = document.body.querySelector("bedtime-buddies-scene");
  if (!scene) throw new Error("scene did not open");
  return scene;
};

beforeEach(() => {
  vi.spyOn(window.history, "back").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("bedtime-buddies-card", () => {
  it("registers itself for the card picker", () => {
    expect(customElements.get("bedtime-buddies-card")).toBe(BedtimeBuddiesCard);
    expect(window.customCards?.some(({ type }) => type === "bedtime-buddies-card")).toBe(true);
  });

  it("reports its size and a working stub config", () => {
    const { card } = createCard();
    expect(card.getCardSize()).toBe(1);
    expect(card.getGridOptions()).toEqual({ columns: 12, rows: "auto", min_rows: 1 });
    expect(() => {
      card.setConfig({ type: "custom:bedtime-buddies-card", ...BedtimeBuddiesCard.getStubConfig() });
    }).not.toThrow();
  });

  it("throws a readable error for an invalid config", () => {
    const card = document.createElement("bedtime-buddies-card");
    expect(() => {
      card.setConfig({ type: "custom:bedtime-buddies-card", actions: [{}, {}, {}, {}] });
    }).toThrow(/only 3 \(one per tap\)/);
  });

  it("shows translated default texts and custom texts", async () => {
    const { card } = createCard({}, "nl");
    await card.updateComplete;
    expect(card.shadowRoot?.querySelector(".title")?.textContent).toBe("Slaapvriendjes");
    expect(card.shadowRoot?.querySelector("button")?.getAttribute("aria-label")).toBe(
      "Slaapvriendjes openen",
    );
    card.setConfig({ type: "custom:bedtime-buddies-card", title: "Time for bed" });
    await card.updateComplete;
    expect(card.shadowRoot?.querySelector(".title")?.textContent).toBe("Time for bed");
  });

  it("renders again when Home Assistant's language changes, not on every state change", async () => {
    const { card, callService } = createCard({}, "en");
    await card.updateComplete;
    card.hass = { locale: { language: "en" }, callService };
    expect(card.isUpdatePending).toBe(false);
    card.hass = { locale: { language: "nl" }, callService };
    await card.updateComplete;
    expect(card.shadowRoot?.querySelector(".title")?.textContent).toBe("Slaapvriendjes");
  });

  it("keeps its own texts in every theme, and opens the scene with that theme", async () => {
    const { card } = createCard({ themes: ["jungle"] }, "nl");
    await card.updateComplete;
    expect(card.shadowRoot?.querySelector(".title")?.textContent).toBe("Slaapvriendjes");
    expect(card.shadowRoot?.querySelector(".subtitle")?.textContent)
      .toBe("Tijd om welterusten te zeggen");
    const scene = await openScene(card);
    expect(scene.theme).toBe(jungleTheme);
  });

  it("lets a parent pick from several themes", async () => {
    const { card } = createCard({ themes: ["jungle", "stars"] });
    await card.updateComplete;
    const scene = await openScene(card);
    expect(scene.themes).toEqual([starsTheme, jungleTheme]);
    expect(scene.theme).toBeUndefined();
  });

  it("opens the scene on body and opens a fresh scene every time", async () => {
    const { card } = createCard();
    const first = await openScene(card);
    first.tapFigure(0);
    first.close();
    const second = await openScene(card);
    expect(second).not.toBe(first);
    await second.updateComplete;
    expect(second.shadowRoot?.querySelectorAll(".is-off")).toHaveLength(3);
  });

  it("runs the n-th action for the n-th star, then on_complete", async () => {
    const action = (name: string) => ({ action: "perform-action", perform_action: name });
    const { card, callService } = createCard({
      actions: [action("light.turn_off"), null, action("light.turn_on")],
      on_complete: action("script.turn_on"),
    });
    vi.useFakeTimers();
    const scene = await openScene(card);
    scene.tapFigure(2);
    scene.tapFigure(1);
    scene.tapFigure(0);
    const names = () => callService.mock.calls.map(([domain, service]) => `${domain}.${service}`);
    await vi.advanceTimersByTimeAsync(0);
    expect(names()).toEqual(["light.turn_off", "light.turn_on"]);
    await vi.advanceTimersByTimeAsync(1000);
    expect(names()).toEqual(["light.turn_off", "light.turn_on", "script.turn_on"]);
  });

  it("still runs on_complete after its wait when the scene closed", async () => {
    vi.useFakeTimers();
    const { card, callService } = createCard({
      actions: [null, null, { action: "perform-action", perform_action: "light.turn_on" }],
      on_complete: { action: "perform-action", perform_action: "script.turn_on" },
    });
    const scene = await openScene(card);
    scene.tapFigure(0);
    scene.tapFigure(1);
    scene.tapFigure(2);
    scene.close();
    await vi.advanceTimersByTimeAsync(1000);
    expect(callService).toHaveBeenCalledTimes(2);
  });

  it("starts the actions over when a parent goes back to the themes", async () => {
    const action = (name: string) => ({ action: "perform-action", perform_action: name });
    const { card, callService } = createCard({
      themes: ["stars", "jungle"],
      actions: [action("light.turn_off"), action("script.turn_on"), action("light.turn_on")],
      on_complete: action("script.fade"),
    });
    vi.useFakeTimers();
    const scene = await openScene(card);
    scene.chooseTheme(starsTheme);
    scene.tapFigure(0);
    scene.tapFigure(1);
    scene.chooseAgain();
    scene.chooseTheme(jungleTheme);
    [2, 0, 1].forEach((index) => {
      scene.tapFigure(index);
    });
    await vi.advanceTimersByTimeAsync(1000);
    const names = callService.mock.calls.map(([domain, service]) => `${domain}.${service}`);
    expect(names).toEqual([
      "light.turn_off",
      "script.turn_on",
      "light.turn_off",
      "script.turn_on",
      "light.turn_on",
      "script.fade",
    ]);
  });

  it("vibrates for every star, only when enabled", async () => {
    const vibrate = vi.fn(() => true);
    Object.defineProperty(navigator, "vibrate", { value: vibrate, configurable: true });
    const on = await openScene(createCard().card);
    on.tapFigure(0);
    expect(vibrate).toHaveBeenCalledWith(35);
    on.close();
    vibrate.mockClear();
    const off = await openScene(createCard({ vibration: false }).card);
    off.tapFigure(0);
    expect(vibrate).not.toHaveBeenCalled();
  });

  it("warns parents when an action fails, without stopping the scene", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { card, callService } = createCard({
      actions: [{ action: "perform-action", perform_action: "light.missing" }],
    });
    callService.mockRejectedValueOnce(new Error("Entity not found"));
    const scene = await openScene(card);
    scene.tapFigure(1);
    await flush();
    await scene.updateComplete;
    expect(warn).toHaveBeenCalled();
    expect(scene.shadowRoot?.querySelector("button.warning")).not.toBeNull();
    scene.tapFigure(0);
    scene.tapFigure(2);
    await scene.updateComplete;
    expect(scene.shadowRoot?.querySelectorAll(".is-on")).toHaveLength(3);
  });
});
