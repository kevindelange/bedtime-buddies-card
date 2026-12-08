import { render, svg } from "lit";
import { describe, expect, it } from "vitest";

import type { FigureLook } from "../figure";
import { type Animal, animalRenderer } from "./animal";

const animal = (x: number): Animal => ({
  at: { x, y: 100 },
  z: { x: 0, y: -20 },
  awake: svg`<circle r="10"></circle>`,
  asleep: svg`<ellipse rx="12" ry="8"></ellipse>`,
});

const renderAnimal = animalRenderer([animal(100), animal(200), animal(300)]);

const draw = (index: number, look: FigureLook) => {
  const root = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  render(renderAnimal(index, look), root);
  return root.querySelector(".animal");
};

describe("animalRenderer", () => {
  it("puts an animal to sleep once it is tucked in, and keeps it asleep", () => {
    expect(draw(1, "waiting")?.classList.contains("is-asleep")).toBe(false);
    expect(draw(1, "done")?.classList.contains("is-asleep")).toBe(true);
    expect(draw(1, "settled")?.classList.contains("is-asleep")).toBe(true);
  });

  it("always has both poses, so switching never jumps", () => {
    const drawn = draw(0, "waiting");
    expect(drawn?.querySelector(".awake")).not.toBeNull();
    expect(drawn?.querySelector(".asleep")).not.toBeNull();
  });

  it("has a tuck-in of little stars and a big Z, and a light that shows it is asleep", () => {
    const drawn = draw(2, "done");
    expect(drawn?.querySelectorAll(".tuck-in .puff")).toHaveLength(6);
    expect(drawn?.querySelector(".tuck-in .big-z")?.textContent).toBe("Z");
    expect(drawn?.querySelector(".nightlight")).not.toBeNull();
  });

  it("draws nothing for a figure it does not have", () => {
    expect(draw(3, "waiting")).toBeNull();
  });
});
