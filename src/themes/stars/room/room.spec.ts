import { describe, expect, it } from "vitest";

import { lampOpacity, nightOpacity, townLightsOpacity } from "./room";

describe("room", () => {
  const steps = (opacity: (done: number) => number) => [0, 1, 2, 3].map(opacity);

  it("turns the lamp and the town's lights down with every star", () => {
    expect(steps(lampOpacity)).toEqual([1, 0.62, 0.36, 0.14]);
    expect(steps(townLightsOpacity)).toEqual([1, 0.55, 0.25, 0.06]);
  });

  it("lets night fall over the room with every star", () => {
    expect(steps(nightOpacity)).toEqual([0, 0.2, 0.36, 0.5]);
    expect(nightOpacity(9)).toBe(0.5);
  });
});
