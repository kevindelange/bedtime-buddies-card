import { describe, expect, it } from "vitest";
import { GameState, windowOpacity } from "./game-state";

describe("GameState", () => {
  it("starts with three sleeping stars", () => {
    const state = new GameState();
    expect(state.lit).toEqual([false, false, false]);
    expect(state.count).toBe(0);
    expect(state.complete).toBe(false);
  });

  it("lets any star go first and counts in lighting order", () => {
    const state = new GameState();
    expect(state.light(2)).toEqual({ order: 1, complete: false });
    expect(state.light(0)).toEqual({ order: 2, complete: false });
    expect(state.light(1)).toEqual({ order: 3, complete: true });
    expect(state.lit).toEqual([true, true, true]);
    expect(state.complete).toBe(true);
  });

  it("ignores a star that is already on", () => {
    const state = new GameState();
    state.light(1);
    expect(state.light(1)).toBeNull();
    expect(state.count).toBe(1);
  });

  it("never counts more than three and completes only once", () => {
    const state = new GameState();
    const results = [0, 1, 2, 0, 1, 2].map((i) => state.light(i));
    expect(results.filter((r) => r?.complete)).toHaveLength(1);
    expect(state.count).toBe(3);
  });

  it("ignores invalid indexes", () => {
    const state = new GameState();
    expect(state.light(-1)).toBeNull();
    expect(state.light(3)).toBeNull();
    expect(state.light(1.5)).toBeNull();
    expect(state.count).toBe(0);
  });
});

describe("windowOpacity", () => {
  it("dims the house window with every star", () => {
    expect([0, 1, 2, 3].map((n) => windowOpacity(n))).toEqual([1, 0.7, 0.45, 0.22]);
    expect(windowOpacity(9)).toBe(0.22);
    expect(windowOpacity(-1)).toBe(1);
  });

  it("keeps a soft night light when the house falls asleep", () => {
    expect(windowOpacity(3, true)).toBe(0.12);
  });
});
