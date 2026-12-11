import { render, svg } from "lit";
import { describe, expect, it } from "vitest";

import {
  across,
  atLevel,
  byFiguresDone,
  duskLevel,
  LEFT,
  REACH,
  renderLandscape,
  wideSkyStars,
  WIDTH,
} from "./landscape";

describe("byFiguresDone", () => {
  it("picks the value for the number of figures done, keeping to the ends", () => {
    const step = byFiguresDone([1, 0.5, 0.25, 0]);
    expect([0, 1, 2, 3].map(step)).toEqual([1, 0.5, 0.25, 0]);
    expect(step(-1)).toBe(1);
    expect(step(9)).toBe(0);
  });
});

describe("duskLevel", () => {
  it("darkens the landscape with every figure done, starting from none", () => {
    const levels = [0, 1, 2, 3].map(duskLevel);
    expect(levels).toEqual([...levels].sort((lower, higher) => lower - higher));
    expect(levels[0]).toBe(0);
  });
});

describe("across", () => {
  it("covers the widest screen, `margin` inside its edges", () => {
    const positions = across(100, 300);
    expect(positions[0]).toBe(LEFT + 300);
    expect(positions.at(-1)).toBeGreaterThanOrEqual(LEFT + WIDTH - 300);
    expect(positions[1]! - positions[0]!).toBe(100);
  });
});

describe("wideSkyStars", () => {
  it("puts its stars beside the viewBox, within reach, the same every time", () => {
    const stars = wideSkyStars(17, 60, 320);
    expect(stars).toEqual(wideSkyStars(17, 60, 320));
    stars.forEach(([x, y]) => {
      expect(x < 0 || x > 460).toBe(true);
      expect(x).toBeGreaterThanOrEqual(-REACH);
      expect(x).toBeLessThanOrEqual(400 + REACH);
      expect(y).toBeLessThanOrEqual(330);
    });
  });
});

describe("renderLandscape", () => {
  it("draws every layer as an <svg> of its own, each level as bright as it is set", () => {
    const container = document.createElement("div");
    render(renderLandscape([
      svg`<rect class="sky"></rect>`,
      atLevel("dusk", svg`<rect class="dark"></rect>`),
      svg`<rect class="hills"></rect>`,
    ], { dusk: 0.3 }), container);
    const landscape = container.querySelector<HTMLElement>(".landscape");
    expect(landscape?.style.getPropertyValue("--dusk")).toBe("0.3");
    const layers = [...(landscape?.children ?? [])];
    expect(layers.map((layer) => layer.tagName.toLowerCase())).toEqual(["svg", "svg", "svg"]);
    expect(layers.map((layer) => layer.firstElementChild?.getAttribute("class"))).toEqual([
      "sky",
      "dark",
      "hills",
    ]);
    expect(layers.map((layer) => layer.getAttribute("class"))).toEqual([null, "fades", null]);
    expect((layers[1] as SVGElement | undefined)?.style.opacity).toBe("var(--dusk)");
  });
});
