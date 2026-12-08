import { describe, expect, it } from "vitest";

import { duskOpacity, sunsetOpacity } from "./backdrop";

describe("jungle backdrop", () => {
  it("fades the sunset and darkens the jungle with every animal asleep", () => {
    expect([0, 1, 2, 3].map(sunsetOpacity)).toEqual([1, 0.65, 0.38, 0.16]);
    expect([0, 1, 2, 3].map(duskOpacity)).toEqual([0, 0.12, 0.22, 0.3]);
  });

  it("stays within its steps", () => {
    expect(sunsetOpacity(-1)).toBe(1);
    expect(sunsetOpacity(9)).toBe(0.16);
  });
});
