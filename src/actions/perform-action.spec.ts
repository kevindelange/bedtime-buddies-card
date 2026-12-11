import { describe, expect, it } from "vitest";

import {
  actionData,
  actionName,
  describeAction,
  isPerformAction,
  parseActionName,
} from "./perform-action";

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

describe("actionData", () => {
  it("prefers data over the legacy service_data key", () => {
    expect(actionData({ action: "perform-action", data: { a: 1 }, service_data: { a: 2 } })).toEqual(
      { a: 1 },
    );
    expect(actionData({ action: "call-service", service_data: { a: 2 } })).toEqual({ a: 2 });
    expect(actionData({ action: "perform-action" })).toBeUndefined();
  });
});

describe("parseActionName", () => {
  it("splits a name into domain and service", () => {
    expect(parseActionName("light.turn_on")).toEqual({ domain: "light", service: "turn_on" });
    expect(parseActionName(" script.fade_out ")).toEqual({ domain: "script", service: "fade_out" });
  });

  it.each(["", "light", "light.", ".turn_on", "light.turn_on.extra", "light.turn on"])(
    "rejects %j",
    (name) => {
      expect(parseActionName(name)).toBeUndefined();
    },
  );
});

describe("describeAction", () => {
  it("names actions for warnings", () => {
    expect(describeAction({ action: "perform-action", perform_action: "light.turn_on" })).toBe(
      "light.turn_on",
    );
    expect(describeAction({ action: "perform-action" })).toBe("perform-action");
    expect(describeAction({ action: "none" })).toBe("none");
  });
});
