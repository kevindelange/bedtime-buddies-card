import { describe, expect, it } from "vitest";

import {
  doneCount,
  doneFigures,
  INITIAL_STATE,
  isComplete,
  reached,
  type SceneState,
  tapFigure,
} from "./scene-state";

/** Taps figures in turn and keeps the results; a null result leaves the state as it was. */
const tapAll = (indexes: number[]) =>
  indexes.reduce<{ state: SceneState; results: ReturnType<typeof tapFigure>[] }>(
    ({ state, results }, index) => {
      const result = tapFigure(state, index);
      return { state: result?.state ?? state, results: [...results, result] };
    },
    { state: INITIAL_STATE, results: [] },
  );

describe("scene state", () => {
  it("starts with three figures that are not done", () => {
    expect(doneFigures(INITIAL_STATE)).toEqual([false, false, false]);
    expect(doneCount(INITIAL_STATE)).toBe(0);
    expect(isComplete(INITIAL_STATE)).toBe(false);
  });

  it("lets any figure go first and counts in tapping order", () => {
    const { state, results } = tapAll([2, 0, 1]);
    expect(results.map((r) => r && { order: r.order, complete: r.complete })).toEqual([
      { order: 1, complete: false },
      { order: 2, complete: false },
      { order: 3, complete: true },
    ]);
    expect(state.order).toEqual([2, 3, 1]);
    expect(isComplete(state)).toBe(true);
  });

  it("never changes a state, but returns a new one", () => {
    const result = tapFigure(INITIAL_STATE, 1);
    expect(result?.state).not.toBe(INITIAL_STATE);
    expect(doneCount(INITIAL_STATE)).toBe(0);
  });

  it("ignores a figure that is already done", () => {
    const { state, results } = tapAll([1, 1]);
    expect(results[1]).toBeNull();
    expect(doneCount(state)).toBe(1);
  });

  it("never counts more than three and completes only once", () => {
    const { state, results } = tapAll([0, 1, 2, 0, 1, 2]);
    expect(results.filter((r) => r?.complete)).toHaveLength(1);
    expect(doneCount(state)).toBe(3);
  });

  it("ignores invalid indexes", () => {
    expect([-1, 3, 1.5].map((i) => tapFigure(INITIAL_STATE, i))).toEqual([null, null, null]);
  });
});

describe("reached", () => {
  it("follows the phases in order", () => {
    expect(reached("ritual", "ending")).toBe(false);
    expect(reached("ending", "ending")).toBe(true);
    expect(reached("night", "settled")).toBe(true);
    expect(reached("settled", "night")).toBe(false);
  });
});
