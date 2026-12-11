import { describe, expect, it } from "vitest";

import { fitFontSize } from "./goodnight";

describe("fitFontSize", () => {
  const style = { maxWidth: 360, fontSize: 30, charWidth: 0.5, weight: 700 };

  it("keeps the font size for a short text", () => {
    expect(fitFontSize("Sleep tight", style)).toBe(30);
  });

  it("shrinks a long text so it fits", () => {
    expect(fitFontSize("x".repeat(36), style)).toBe(20);
  });
});
