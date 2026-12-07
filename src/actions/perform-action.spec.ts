import { describe, expect, it } from "vitest";
import { actionName, isPerformAction } from "./perform-action";

describe("isPerformAction", () => {
  it("knows the current and the legacy name", () => {
    expect(isPerformAction({ action: "perform-action" })).toBe(true);
    expect(isPerformAction({ action: "call-service" })).toBe(true);
    expect(isPerformAction({ action: "none" })).toBe(false);
  });
});

describe("actionName", () => {
  it("prefers perform_action over the legacy service key", () => {
    expect(
      actionName({ action: "perform-action", perform_action: "light.turn_on", service: "light.turn_off" }),
    ).toBe("light.turn_on");
    expect(actionName({ action: "call-service", service: "light.turn_off" })).toBe(
      "light.turn_off",
    );
    expect(actionName({ action: "perform-action" })).toBeUndefined();
  });
});
