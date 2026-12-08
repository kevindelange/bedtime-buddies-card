import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BedtimeStarsCard } from "./bedtime-stars-card";
import "../main";
import type { BedtimeStarsGame } from "../game/game-screen";
import type { HomeAssistant } from "../types/ha";

const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

const createCard = (config: Record<string, unknown> = {}, language = "en") => {
  const card = document.createElement("bedtime-stars-card");
  const callService = vi.fn<HomeAssistant["callService"]>(() => Promise.resolve());
  card.hass = { locale: { language }, callService };
  card.setConfig({ type: "custom:bedtime-stars-card", ...config });
  document.body.append(card);
  return { card, callService };
};

const openGame = async (card: BedtimeStarsCard): Promise<BedtimeStarsGame> => {
  await card.updateComplete;
  card.shadowRoot?.querySelector("button")?.click();
  const game = document.body.querySelector("bedtime-stars-game");
  if (!game) throw new Error("game did not open");
  return game;
};

beforeEach(() => {
  vi.spyOn(window.history, "back").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("bedtime-stars-card", () => {
  it("registers itself for the card picker", () => {
    expect(customElements.get("bedtime-stars-card")).toBe(BedtimeStarsCard);
    expect(window.customCards?.some((c) => c.type === "bedtime-stars-card")).toBe(true);
  });

  it("reports its size and a working stub config", () => {
    const { card } = createCard();
    expect(card.getCardSize()).toBe(1);
    expect(card.getGridOptions()).toEqual({ columns: 12, rows: "auto", min_rows: 1 });
    expect(() => {
      card.setConfig({ type: "custom:bedtime-stars-card", ...BedtimeStarsCard.getStubConfig() });
    }).not.toThrow();
  });

  it("throws a readable error for an invalid config", () => {
    const card = document.createElement("bedtime-stars-card");
    expect(() => {
      card.setConfig({ type: "custom:bedtime-stars-card", star_actions: [{}, {}, {}, {}] });
    }).toThrow(/only 3 stars/);
  });

  it("shows translated default texts and custom texts", async () => {
    const { card } = createCard({}, "nl");
    await card.updateComplete;
    expect(card.shadowRoot?.querySelector(".title")?.textContent).toBe("Slaapsterretjes");
    expect(card.shadowRoot?.querySelector("button")?.getAttribute("aria-label")).toBe(
      "Slaapsterretjes openen",
    );
    card.setConfig({ type: "custom:bedtime-stars-card", title: "Time for bed" });
    await card.updateComplete;
    expect(card.shadowRoot?.querySelector(".title")?.textContent).toBe("Time for bed");
  });

  it("opens the game on body and opens a fresh game every time", async () => {
    const { card } = createCard();
    const first = await openGame(card);
    first.lightStar(0);
    first.close();
    const second = await openGame(card);
    expect(second).not.toBe(first);
    await second.updateComplete;
    expect(second.shadowRoot?.querySelectorAll(".is-off")).toHaveLength(3);
  });

  it("runs the n-th action for the n-th star, then on_complete", async () => {
    vi.useFakeTimers();
    const action = (name: string) => ({ action: "perform-action", perform_action: name });
    const { card, callService } = createCard({
      star_actions: [action("light.turn_off"), null, action("light.turn_on")],
      on_complete: action("script.turn_on"),
    });
    const game = await openGame(card);
    game.lightStar(2);
    game.lightStar(1);
    game.lightStar(0);
    const names = () => callService.mock.calls.map((c) => `${c[0]}.${c[1]}`);
    await vi.advanceTimersByTimeAsync(0);
    expect(names()).toEqual(["light.turn_off", "light.turn_on"]);
    await vi.advanceTimersByTimeAsync(1000);
    expect(names()).toEqual(["light.turn_off", "light.turn_on", "script.turn_on"]);
  });

  it("starts on_complete only once the last transition is over, even if the game closed", async () => {
    vi.useFakeTimers();
    const dim = (pct: number, transition: number) => ({
      action: "perform-action",
      perform_action: "light.turn_on",
      data: { brightness_pct: pct, transition },
    });
    const { card, callService } = createCard({
      star_actions: [null, dim(35, 20), dim(5, 4)],
      on_complete: dim(1, 300),
    });
    const game = await openGame(card);
    game.lightStar(0);
    game.lightStar(1);
    game.lightStar(2);
    game.close();
    await vi.advanceTimersByTimeAsync(20_000);
    expect(callService).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1000);
    expect(callService).toHaveBeenCalledTimes(3);
    expect(callService.mock.calls[2]?.[2]).toEqual({ brightness_pct: 1, transition: 300 });
  });

  it("vibrates for every star, only when enabled", async () => {
    const vibrate = vi.fn(() => true);
    Object.defineProperty(navigator, "vibrate", { value: vibrate, configurable: true });
    const on = await openGame(createCard().card);
    on.lightStar(0);
    expect(vibrate).toHaveBeenCalledWith(35);
    on.close();
    vibrate.mockClear();
    const off = await openGame(createCard({ vibration: false }).card);
    off.lightStar(0);
    expect(vibrate).not.toHaveBeenCalled();
  });

  it("warns parents when an action fails, without stopping the game", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { card, callService } = createCard({
      star_actions: [{ action: "perform-action", perform_action: "light.missing" }],
    });
    callService.mockRejectedValueOnce(new Error("Entity not found"));
    const game = await openGame(card);
    game.lightStar(1);
    await flush();
    await game.updateComplete;
    expect(warn).toHaveBeenCalled();
    expect(game.shadowRoot?.querySelector("button.warning")).not.toBeNull();
    game.lightStar(0);
    game.lightStar(2);
    await game.updateComplete;
    expect(game.shadowRoot?.querySelectorAll(".is-on")).toHaveLength(3);
  });
});
