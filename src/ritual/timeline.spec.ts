import { describe, expect, it } from "vitest";

import { reached } from "./timeline";

describe("reached", () => {
  it("follows the phases in order", () => {
    expect(reached("ritual", "ending")).toBe(false);
    expect(reached("ending", "ending")).toBe(true);
    expect(reached("night", "settled")).toBe(true);
    expect(reached("settled", "night")).toBe(false);
  });
});
