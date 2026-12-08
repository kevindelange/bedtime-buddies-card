import { describe, expect, it } from "vitest";

import { alpenglowOpacity, duskOpacity } from "./backdrop";

describe("mountains backdrop", () => {
  it("fades the light on the peaks and darkens the valley with every animal asleep", () => {
    expect([0, 1, 2, 3].map(alpenglowOpacity)).toEqual([1, 0.6, 0.32, 0.1]);
    expect([0, 1, 2, 3].map(duskOpacity)).toEqual([0, 0.12, 0.22, 0.3]);
  });
});
