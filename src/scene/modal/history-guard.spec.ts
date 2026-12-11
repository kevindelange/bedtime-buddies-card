import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HistoryGuard } from "./history-guard";

const popstate = (state: unknown = window.history.state): void => {
  window.dispatchEvent(new PopStateEvent("popstate", { state }));
};

let back: ReturnType<typeof vi.fn<() => void>>;
let go: ReturnType<typeof vi.fn<(delta?: number) => void>>;

beforeEach(() => {
  window.history.replaceState(null, "", window.location.href);
  back = vi.fn<() => void>();
  go = vi.fn<(delta?: number) => void>();
  vi.spyOn(window.history, "back").mockImplementation(back);
  vi.spyOn(window.history, "go").mockImplementation(go);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("HistoryGuard", () => {
  it("pushes a buffer and a guard, and pushes the guard again on back", () => {
    const push = vi.spyOn(window.history, "pushState");
    const guard = new HistoryGuard();
    guard.engage();
    expect(push).toHaveBeenCalledTimes(2);
    const buffer = push.mock.calls[0]?.[0] as Record<string, string>;
    popstate({ bedtimeBuddiesBuffer: buffer.bedtimeBuddiesBuffer });
    expect(push).toHaveBeenCalledTimes(3);
    expect(push.mock.calls[2]?.[0]).toHaveProperty("bedtimeBuddiesGuard");
    guard.release();
  });

  it("rebuilds buffer and guard when the browser went back further", () => {
    const push = vi.spyOn(window.history, "pushState");
    const guard = new HistoryGuard();
    guard.engage();
    popstate(null);
    expect(push).toHaveBeenCalledTimes(4);
    guard.release();
  });

  it("goes back over both entries on release and stops listening", () => {
    const removed = vi.spyOn(window, "removeEventListener");
    const guard = new HistoryGuard();
    guard.engage();
    guard.release();
    expect(go).toHaveBeenCalledWith(-2);
    expect(back).not.toHaveBeenCalled();
    expect(guard.engaged).toBe(false);
    expect(removed).toHaveBeenCalledWith("popstate", expect.any(Function));

    const push = vi.spyOn(window.history, "pushState");
    popstate(null);
    expect(push).not.toHaveBeenCalled();
  });

  it("steps back only onto its own buffer when a Home Assistant dialog is open", () => {
    window.history.pushState({ dialog: "hui-dialog-edit-card" }, "", window.location.href);
    const guard = new HistoryGuard();
    guard.engage();
    guard.release();
    expect(back).toHaveBeenCalledTimes(1);
    expect(go).not.toHaveBeenCalled();
  });

  it("leaves a buffer of another scene alone", () => {
    window.history.pushState({ dialog: "hui-dialog-edit-card" }, "", window.location.href);
    const guard = new HistoryGuard();
    guard.engage();
    guard.release();
    window.history.replaceState({ bedtimeBuddiesBuffer: "other" }, "", window.location.href);
    popstate();
    expect(window.history.state).toEqual({ bedtimeBuddiesBuffer: "other" });
  });

  it("puts Home Assistant's dialog state on the buffer it lands on", () => {
    window.history.pushState({ dialog: "hui-dialog-edit-card" }, "", window.location.href);
    const push = vi.spyOn(window.history, "pushState");
    const removed = vi.spyOn(window, "removeEventListener");
    const guard = new HistoryGuard();
    guard.engage();
    const buffer: unknown = push.mock.calls[0]?.[0];
    guard.release();
    window.history.replaceState(buffer, "", window.location.href);
    popstate();
    expect(window.history.state).toEqual({ dialog: "hui-dialog-edit-card" });
    expect(removed).toHaveBeenCalledWith("popstate", expect.any(Function));
  });

  it("does not go back when Home Assistant navigated in the meantime", () => {
    const guard = new HistoryGuard();
    guard.engage();
    window.history.pushState({ other: true }, "", window.location.href);
    guard.release();
    expect(back).not.toHaveBeenCalled();
    expect(go).not.toHaveBeenCalled();
  });

  it("is safe to engage or release twice", () => {
    const push = vi.spyOn(window.history, "pushState");
    const guard = new HistoryGuard();
    guard.engage();
    guard.engage();
    expect(push).toHaveBeenCalledTimes(2);
    guard.release();
    guard.release();
    expect(go).toHaveBeenCalledTimes(1);
  });
});
