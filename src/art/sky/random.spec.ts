import { describe, expect, it } from "vitest";

import { starPoints } from "../stars/stars";
import { mulberry32 } from "./random";
import { skyData } from "./sky";

describe("mulberry32", () => {
  it("is deterministic and stays in [0, 1)", () => {
    const a = mulberry32(7);
    const b = mulberry32(7);
    const values = Array.from({ length: 100 }, () => a());
    expect(values).toEqual(Array.from({ length: 100 }, () => b()));
    expect(values.every((v) => v >= 0 && v < 1)).toBe(true);
  });
});

describe("sky", () => {
  it("draws the same 80 dots and 9 sparkles every time", () => {
    const sky = skyData();
    expect(sky.dots).toHaveLength(80);
    expect(sky.sparkles).toHaveLength(9);
    expect(skyData()).toEqual(sky);
    expect(sky.dots.every((d) => d.r >= 0.6 && d.r <= 2)).toBe(true);
    expect(sky.dots.every((d) => d.duration >= 2.5 && d.duration <= 5.5)).toBe(true);
  });
});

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
