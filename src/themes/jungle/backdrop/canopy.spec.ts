import { describe, expect, it } from "vitest";

import { canopyEdge, GAP } from "./canopy";

describe("jungle canopy", () => {
  it("opens up where the moon rises", () => {
    expect(canopyEdge(GAP)).toBeLessThan(0);
  });

  it("hangs down on both sides of the tree, above the animals", () => {
    [0, 100, 400].forEach((x) => {
      expect(canopyEdge(x)).toBeGreaterThan(30);
      expect(canopyEdge(x)).toBeLessThan(200);
    });
  });
});
