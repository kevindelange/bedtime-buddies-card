import { describe, expect, it } from "vitest";

import { alpenglowLevel } from "./backdrop";

describe("mountains backdrop", () => {
  it("fades the light on the peaks with every animal asleep, without going out", () => {
    const levels = [0, 1, 2, 3].map(alpenglowLevel);
    expect(levels).toEqual([...levels].sort((higher, lower) => lower - higher));
    expect(levels[0]).toBe(1);
    expect(levels[3]).toBeGreaterThan(0);
  });
});
