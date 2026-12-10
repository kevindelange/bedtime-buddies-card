import { describe, expect, it } from "vitest";

import { mulberry32 } from "./random";

describe("mulberry32", () => {
  it("is deterministic and stays in [0, 1)", () => {
    const first = mulberry32(7);
    const second = mulberry32(7);
    const values = Array.from({ length: 100 }, () => first());
    expect(values).toEqual(Array.from({ length: 100 }, () => second()));
    expect(values.every((value) => value >= 0 && value < 1)).toBe(true);
  });
});
