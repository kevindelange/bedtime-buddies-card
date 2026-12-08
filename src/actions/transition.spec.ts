import { describe, expect, it } from "vitest";

import { completeDelay, SETTLE_MARGIN_MS, transitionSeconds } from "./transition";

const action = (data?: Record<string, unknown>) => ({
  action: "perform-action" as const,
  perform_action: "light.turn_on",
  ...(data ? { data } : {}),
});

describe("transitionSeconds", () => {
  it("reads the transition of an action, also from the legacy service_data", () => {
    expect(transitionSeconds(action({ brightness_pct: 5, transition: 10 }))).toBe(10);
    expect(transitionSeconds(action({ transition: "2.5" }))).toBe(2.5);
    expect(transitionSeconds({ ...action(), service_data: { transition: 4 } })).toBe(4);
  });

  it("counts anything else as no transition", () => {
    expect(transitionSeconds(undefined)).toBe(0);
    expect(transitionSeconds({ action: "none" })).toBe(0);
    expect(transitionSeconds(action())).toBe(0);
    expect(transitionSeconds(action({ transition: "{{ states('input_number.t') }}" }))).toBe(0);
    expect(transitionSeconds(action({ transition: -3 }))).toBe(0);
    expect(transitionSeconds(action({ transition: "" }))).toBe(0);
  });
});

describe("completeDelay", () => {
  it("waits for the last transition still running, plus the margin", () => {
    expect(completeDelay([1000, 12_000, 5000], 2000)).toBe(10_000 + SETTLE_MARGIN_MS);
  });

  it("only waits the margin when every transition is over", () => {
    expect(completeDelay([], 2000)).toBe(SETTLE_MARGIN_MS);
    expect(completeDelay([500, 1500], 2000)).toBe(SETTLE_MARGIN_MS);
  });
});
