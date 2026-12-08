import { render } from "lit";
import { describe, expect, it } from "vitest";

import { ANIMAL_POSITIONS, renderAnimal } from "./animal";

const draw = (index: number, look: Parameters<typeof renderAnimal>[1]) => {
  const root = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  render(renderAnimal(index, look), root);
  return root.querySelector(".animal");
};

describe("renderAnimal", () => {
  it("draws three animals, each at its own place", () => {
    expect(ANIMAL_POSITIONS).toHaveLength(3);
    expect(new Set(ANIMAL_POSITIONS.map(({ x, y }) => `${x},${y}`)).size).toBe(3);
  });

  it("puts an animal to sleep once it is tucked in, and keeps it asleep", () => {
    expect(draw(1, "waiting")?.classList.contains("is-asleep")).toBe(false);
    expect(draw(1, "done")?.classList.contains("is-asleep")).toBe(true);
    expect(draw(1, "settled")?.classList.contains("is-asleep")).toBe(true);
  });

  it("always has both poses, so switching never jumps", () => {
    const animal = draw(0, "waiting");
    expect(animal?.querySelector(".awake")).not.toBeNull();
    expect(animal?.querySelector(".asleep")).not.toBeNull();
  });
});
