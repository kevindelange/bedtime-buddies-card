import { describe, expect, it } from "vitest";

import { windowOpacity } from "./hills";

describe("windowOpacity", () => {
  it("dims the house window with every star", () => {
    expect([0, 1, 2, 3].map((n) => windowOpacity(n))).toEqual([1, 0.7, 0.45, 0.22]);
    expect(windowOpacity(9)).toBe(0.22);
    expect(windowOpacity(-1)).toBe(1);
  });

  it("keeps a soft night light when the house falls asleep", () => {
    expect(windowOpacity(3, true)).toBe(0.12);
  });
});
