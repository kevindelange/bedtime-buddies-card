import { describe, expect, it } from "vitest";

import {
  BELL_PARTIALS,
  FIGURE_BELLS,
  LULLABY_BEAT,
  lullabySchedule,
  NOTE,
} from "./music";

describe("music data", () => {
  it("rings C5, E5, G5 for the first, second and third star", () => {
    expect(FIGURE_BELLS).toEqual([523.25, 659.25, 783.99]);
  });

  it("schedules the lullaby on a 0.62 s beat", () => {
    const schedule = lullabySchedule();
    expect(schedule.map(({ frequency }) => frequency)).toEqual([
      NOTE.G5,
      NOTE.E5,
      NOTE.G5,
      NOTE.E5,
      NOTE.D5,
      NOTE.E5,
      NOTE.C5,
    ]);
    expect(schedule.at(-1)?.time).toBeCloseTo(6.5 * LULLABY_BEAT);
  });

  it("keeps the soft bell partials", () => {
    expect(BELL_PARTIALS.map(({ ratio }) => ratio)).toEqual([1, 1.0025, 2, 3.01]);
  });
});
