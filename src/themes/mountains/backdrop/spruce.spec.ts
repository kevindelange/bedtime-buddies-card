import { describe, expect, it } from "vitest";

import { range } from "../../../utils/numbers";
import { spruce } from "./spruce";

const tree = { x: 100, base: 500, height: 300, spread: 0.16, seed: 4 };

const points = (path: string): number[][] => {
  const numbers = path.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
  return Array.from({ length: numbers.length / 2 }, (_, index) =>
    numbers.slice(index * 2, index * 2 + 2));
};

describe("spruce", () => {
  it("draws the same tree every time", () => {
    expect(spruce(tree)).toBe(spruce(tree));
    expect(spruce({ ...tree, seed: 5 })).not.toBe(spruce(tree));
  });

  it("stays within its height and about its spread", () => {
    const outline = spruce(tree);
    expect(outline.startsWith("M100 200")).toBe(true);
    const commands = outline.match(/[MLQ]-?\d+(\.\d+)?/g) ?? [];
    const xValues = commands.map((command) => Number(command.slice(1)));
    expect(Math.min(...xValues)).toBeGreaterThanOrEqual(100 - 300 * 0.16 * 1.2);
    expect(Math.max(...xValues)).toBeLessThanOrEqual(100 + 300 * 0.16 * 1.2);
    expect(points(outline).length).toBeGreaterThan(20);
  });

  it("is widest at its lowest branches, whatever the seed", () => {
    range(1, 1, 20).forEach((seed) => {
      const outline = spruce({ ...tree, seed });
      // Up the right side, every branch starts with a line to its tip; the first one after the
      // trunk is the lowest.
      const tips = [...outline.matchAll(/L(-?\d+(\.\d+)?) /g)].map(([, x]) => Number(x));
      const lowestTip = Number(/V485L(-?\d+(\.\d+)?)/.exec(outline)?.[1]);
      expect(lowestTip).toBe(Math.max(...tips));
    });
  });
});
