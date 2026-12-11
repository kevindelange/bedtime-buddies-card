import { describe, expect, it } from "vitest";

import { lampLevel, nightLevel, townLightsLevel } from "./room";

const steps = (level: (done: number) => number): number[] => [0, 1, 2, 3].map(level);
const falling = (levels: number[]): number[] => [...levels].sort((higher, lower) => lower - higher);

describe("room", () => {
  it("turns the lamp and the town's lights down with every star, without going out", () => {
    [lampLevel, townLightsLevel].map(steps).forEach((levels) => {
      expect(levels).toEqual(falling(levels));
      expect(levels[0]).toBe(1);
      expect(levels[3]).toBeGreaterThan(0);
    });
  });

  it("lets night fall over the room with every star", () => {
    const levels = steps(nightLevel);
    expect(levels).toEqual(falling(levels).reverse());
    expect(levels[0]).toBe(0);
  });
});
