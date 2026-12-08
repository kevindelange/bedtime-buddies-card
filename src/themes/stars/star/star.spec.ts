import { describe, expect, it } from "vitest";

import { starPoints } from "./star";

describe("starPoints", () => {
  it("has ten points with outer radius 46 and inner radius 23", () => {
    const points = starPoints()
      .split(" ")
      .map((p) => p.split(",").map(Number));
    expect(points).toHaveLength(10);
    expect(points[0]).toEqual([0, -46]);
    const radius = (p: number[]) => Math.hypot(p[0] ?? 0, p[1] ?? 0);
    expect(radius(points[1]!)).toBeCloseTo(23, 1);
  });
});
