import { describe, expect, it } from "vitest";

import { JUNGLE_ANIMALS } from "./animals";

describe("jungle animals", () => {
  it("are three, each at its own place", () => {
    expect(JUNGLE_ANIMALS).toHaveLength(3);
    expect(new Set(JUNGLE_ANIMALS.map(({ at }) => `${at.x},${at.y}`)).size).toBe(3);
  });
});
