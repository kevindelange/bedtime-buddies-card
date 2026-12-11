import { describe, expect, it } from "vitest";

import { sunsetLevel } from "./backdrop";

describe("jungle backdrop", () => {
  it("lets the sun go down with every animal asleep, without going out", () => {
    const levels = [0, 1, 2, 3].map(sunsetLevel);
    expect(levels).toEqual([...levels].sort((higher, lower) => lower - higher));
    expect(levels[0]).toBe(1);
    expect(levels[3]).toBeGreaterThan(0);
  });
});
