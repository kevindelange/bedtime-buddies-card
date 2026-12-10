import { describe, expect, it } from "vitest";

import { skyData } from "./sky";

describe("sky", () => {
  it("draws the same 80 dots and 9 sparkles every time", () => {
    const sky = skyData();
    expect(sky.dots).toHaveLength(80);
    expect(sky.sparkles).toHaveLength(9);
    expect(skyData()).toEqual(sky);
    expect(sky.dots.every(([, , r]) => r >= 0.6 && r <= 2)).toBe(true);
    expect(sky.dots.every(([, , , d]) => d >= 2.5 && d <= 5.5)).toBe(true);
  });
});
