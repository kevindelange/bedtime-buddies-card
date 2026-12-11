import { describe, expect, it } from "vitest";

import { range, round } from "./numbers";

describe("range", () => {
  it("counts from a number, a step apart", () => {
    expect(range(-30, 66, 3)).toEqual([-30, 36, 102]);
    expect(range(1, 1, 0)).toEqual([]);
  });
});

describe("round", () => {
  it("rounds to one decimal unless told otherwise", () => {
    expect(round(1.26)).toBe(1.3);
    expect(round(1.256, 2)).toBe(1.26);
  });
});
