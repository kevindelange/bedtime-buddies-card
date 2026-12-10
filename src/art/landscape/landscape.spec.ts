import { describe, expect, it } from "vitest";

import { across, byFiguresDone, duskLevel, LEFT, REACH, wideSkyStars, WIDTH } from "./landscape";

describe("byFiguresDone", () => {
  it("picks the value for the number of figures done, keeping to the ends", () => {
    const step = byFiguresDone([1, 0.5, 0.25, 0]);
    expect([0, 1, 2, 3].map(step)).toEqual([1, 0.5, 0.25, 0]);
    expect(step(-1)).toBe(1);
    expect(step(9)).toBe(0);
  });
});

describe("duskLevel", () => {
  it("darkens the landscape with every figure done, starting from none", () => {
    const levels = [0, 1, 2, 3].map(duskLevel);
    expect(levels).toEqual([...levels].sort((lower, higher) => lower - higher));
    expect(levels[0]).toBe(0);
  });
});

describe("across", () => {
  it("covers the widest screen, `margin` inside its edges", () => {
    const positions = across(100, 300);
    expect(positions[0]).toBe(LEFT + 300);
    expect(positions.at(-1)).toBeGreaterThanOrEqual(LEFT + WIDTH - 300);
    expect(positions[1]! - positions[0]!).toBe(100);
  });
});

describe("wideSkyStars", () => {
  it("puts its stars beside the viewBox, within reach, the same every time", () => {
    const stars = wideSkyStars(17, 60, 320);
    expect(stars).toEqual(wideSkyStars(17, 60, 320));
    stars.forEach(([x, y]) => {
      expect(x < 0 || x > 460).toBe(true);
      expect(x).toBeGreaterThanOrEqual(-REACH);
      expect(x).toBeLessThanOrEqual(400 + REACH);
      expect(y).toBeLessThanOrEqual(330);
    });
  });
});
