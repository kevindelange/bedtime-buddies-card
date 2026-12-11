import { describe, expect, it } from "vitest";

import { starPoints } from "./star";

describe("starPoints", () => {
  it("has ten points with outer radius 46 and inner radius 23", () => {
    const points = starPoints()
      .split(" ")
      .map((point) => point.split(",").map(Number));
    expect(points).toHaveLength(10);
    expect(points[0]).toEqual([0, -46]);
    const radius = ([x = 0, y = 0]: number[]) => Math.hypot(x, y);
    expect(radius(points[1]!)).toBeCloseTo(23, 1);
  });
});
