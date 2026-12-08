import { describe, expect, it } from "vitest";

import { asRecord, isRecord } from "./record";

describe("isRecord", () => {
  it("accepts plain objects only", () => {
    expect(isRecord({ a: 1 })).toBe(true);
    expect(isRecord([])).toBe(false);
    expect(isRecord(null)).toBe(false);
    expect(isRecord("text")).toBe(false);
  });
});

describe("asRecord", () => {
  it("returns the object, or undefined", () => {
    const value = { a: 1 };
    expect(asRecord(value)).toBe(value);
    expect(asRecord(undefined)).toBeUndefined();
  });
});
