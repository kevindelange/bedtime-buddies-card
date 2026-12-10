import { describe, expect, it } from "vitest";

import { leaf } from "./foliage";

/** Twice the signed area of the polygon through a path's points: its sign is the way round. */
const winding = (path: string): number => {
  const points = [...path.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)]
    .map(([, x, y]) => [Number(x), Number(y)]);
  return points.reduce((sum, [x1 = 0, y1 = 0], index) => {
    const [x2 = 0, y2 = 0] = points[(index + 1) % points.length] ?? [];
    return sum + x1 * y2 - x2 * y1;
  }, 0);
};

describe("jungle foliage", () => {
  it("draws every leaf the same way round, so overlapping leaves stay filled", () => {
    const signs = [0, 90, 200, 300]
      .map((degrees) => Math.sign(winding(leaf(10, 20, degrees, 30, 12))));
    expect(new Set(signs)).toEqual(new Set([-1]));
  });

  it("points a leaf the way it is told", () => {
    expect(leaf(0, 0, 90, 30, 12)).toContain(" 0 30C");
  });
});
