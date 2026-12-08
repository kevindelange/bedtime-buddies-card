import { describe, expect, it } from "vitest";

import {
  INITIAL_STATE,
  isComplete,
  lightStar,
  litCount,
  litStars,
  reached,
  type SceneState,
  windowOpacity,
} from "./scene-state";

/** Lights stars in turn and keeps the results; a null result leaves the state as it was. */
const lightAll = (indexes: number[]) =>
  indexes.reduce<{ state: SceneState; results: ReturnType<typeof lightStar>[] }>(
    ({ state, results }, index) => {
      const result = lightStar(state, index);
      return { state: result?.state ?? state, results: [...results, result] };
    },
    { state: INITIAL_STATE, results: [] },
  );

describe("scene state", () => {
  it("starts with three sleeping stars", () => {
    expect(litStars(INITIAL_STATE)).toEqual([false, false, false]);
    expect(litCount(INITIAL_STATE)).toBe(0);
    expect(isComplete(INITIAL_STATE)).toBe(false);
  });

  it("lets any star go first and counts in lighting order", () => {
    const { state, results } = lightAll([2, 0, 1]);
    expect(results.map((r) => r && { order: r.order, complete: r.complete })).toEqual([
      { order: 1, complete: false },
      { order: 2, complete: false },
      { order: 3, complete: true },
    ]);
    expect(state.order).toEqual([2, 3, 1]);
    expect(isComplete(state)).toBe(true);
  });

  it("never changes a state, but returns a new one", () => {
    const result = lightStar(INITIAL_STATE, 1);
    expect(result?.state).not.toBe(INITIAL_STATE);
    expect(litCount(INITIAL_STATE)).toBe(0);
  });

  it("ignores a star that is already on", () => {
    const { state, results } = lightAll([1, 1]);
    expect(results[1]).toBeNull();
    expect(litCount(state)).toBe(1);
  });

  it("never counts more than three and completes only once", () => {
    const { state, results } = lightAll([0, 1, 2, 0, 1, 2]);
    expect(results.filter((r) => r?.complete)).toHaveLength(1);
    expect(litCount(state)).toBe(3);
  });

  it("ignores invalid indexes", () => {
    expect([-1, 3, 1.5].map((i) => lightStar(INITIAL_STATE, i))).toEqual([null, null, null]);
  });
});

describe("reached", () => {
  it("follows the phases in order", () => {
    expect(reached("lighting", "moon")).toBe(false);
    expect(reached("moon", "moon")).toBe(true);
    expect(reached("shooting", "settled")).toBe(true);
    expect(reached("settled", "shooting")).toBe(false);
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
