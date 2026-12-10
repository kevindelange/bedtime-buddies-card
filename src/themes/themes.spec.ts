import { render } from "lit";
import { describe, expect, it } from "vitest";

import { THEMES } from "./themes";

/** The custom properties a backdrop sets, and those its drawing uses. */
const levels = (container: HTMLElement) => {
  const style = container.querySelector(".landscape")?.getAttribute("style") ?? "";
  const set = [...style.matchAll(/(--[\w-]+):/g)].map(([, name]) => name);
  const used = [...container.querySelectorAll(".fades")].map((element) =>
    element.getAttribute("style")?.match(/var\((--[\w-]+)\)/)?.[1]);
  return { set, used };
};

describe.each(Object.values(THEMES))("$id theme", (theme) => {
  it("sets every level its backdrop fades by", () => {
    const container = document.createElement("div");
    render(theme.renderBackdrop({ done: 1, phase: "ritual" }), container);
    const { set, used } = levels(container);
    expect(used.length).toBeGreaterThan(0);
    used.forEach((name) => {
      expect(set).toContain(name);
    });
  });

  it("has three figures", () => {
    expect(theme.figures).toHaveLength(3);
  });
});
