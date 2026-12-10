import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Timers } from "./timers";

describe("Timers", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("runs a timer once and forgets it", () => {
    const timers = new Timers();
    const callback = vi.fn();
    timers.set(callback, 100);
    expect(vi.getTimerCount()).toBe(1);
    vi.advanceTimersByTime(100);
    expect(callback).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("stops every timer that has not run yet", () => {
    const timers = new Timers();
    const callback = vi.fn();
    timers.set(callback, 100);
    timers.set(callback, 200);
    timers.clearAll();
    vi.advanceTimersByTime(1000);
    expect(callback).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});
