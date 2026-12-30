import { html, render } from "lit";
import { describe, expect, it, vi } from "vitest";

import { easyTap, SWIPE_DISTANCE } from "./easy-tap";

const createButton = () => {
  const container = document.createElement("div");
  const renderWith = (onTap: () => void): void => {
    render(html`<button ${easyTap(onTap)}></button>`, container);
  };
  const onTap = vi.fn();
  renderWith(onTap);
  const button = container.querySelector("button")!;
  const touch = (type: string, clientX: number, identifier = 0): Event => {
    const event = Object.assign(new Event(type, { cancelable: true }), {
      changedTouches: [{ identifier, clientX }],
    });
    button.dispatchEvent(event);
    return event;
  };
  return { button, onTap, renderWith, touch };
};

describe("easyTap", () => {
  it("takes an ordinary click, as from a mouse or the keyboard", () => {
    const { button, onTap } = createButton();
    button.click();
    expect(onTap).toHaveBeenCalledOnce();
  });

  it("taps when the finger slides a little, either way, without a click after it", () => {
    [-SWIPE_DISTANCE, 0, SWIPE_DISTANCE].forEach((slide) => {
      const { onTap, touch } = createButton();
      touch("touchstart", 100);
      expect(touch("touchend", 100 + slide).defaultPrevented).toBe(true);
      expect(onTap).toHaveBeenCalledOnce();
    });
  });

  it("does not tap after a swipe", () => {
    const { onTap, touch } = createButton();
    touch("touchstart", 100);
    expect(touch("touchend", 101 + SWIPE_DISTANCE).defaultPrevented).toBe(false);
    expect(onTap).not.toHaveBeenCalled();
  });

  it("follows each finger on its own", () => {
    const { onTap, touch } = createButton();
    touch("touchstart", 100, 0);
    touch("touchstart", 300, 1);
    touch("touchend", 200, 0);
    expect(onTap).not.toHaveBeenCalled();
    touch("touchend", 305, 1);
    expect(onTap).toHaveBeenCalledOnce();
  });

  it("ignores a cancelled touch and one that began elsewhere", () => {
    const { onTap, touch } = createButton();
    touch("touchstart", 100);
    touch("touchcancel", 100);
    touch("touchend", 100);
    expect(onTap).not.toHaveBeenCalled();
  });

  it("calls only the latest handler after a new render", () => {
    const { button, onTap, renderWith } = createButton();
    const next = vi.fn();
    renderWith(next);
    button.click();
    expect(onTap).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledOnce();
  });
});
