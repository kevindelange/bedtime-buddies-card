import { describe, expect, it } from "vitest";

import { FAR, NEAR, outline, SHORE, snowCaps } from "./peaks";

const ridge = {
  base: 400,
  peaks: [
    { x: 0, y: 300 },
    { x: 50, y: 200 },
    { x: 100, y: 320 },
    { x: 150, y: 260 },
    { x: 200, y: 340 },
  ],
};

describe("peaks", () => {
  it("closes each ridge along its base", () => {
    expect(outline(ridge)).toBe("M0 400L0 300L50 200L100 320L150 260L200 340L200 400Z");
  });

  it("puts snow only on the peaks that stand out and are high enough", () => {
    const caps = (below: number) => snowCaps(ridge, below, 26).match(/M/g)?.length ?? 0;
    expect(caps(400)).toBe(2);
    expect(caps(240)).toBe(1);
  });

  it("keeps both ridges behind the shore", () => {
    [FAR, NEAR].forEach(({ peaks, base }) => {
      expect(base).toBeGreaterThan(SHORE);
      expect(Math.max(...peaks.map(({ y }) => y))).toBeLessThan(SHORE);
    });
  });
});
