import { describe, expect, it } from "vitest";

import { COOLDOWN_MS, findFigure, HIT_RADIUS, HitTester } from "./hit-test";

// Not a theme's: any three figures with overlapping hitboxes do.
const FIGURES = [
  { x: 100, y: 300 },
  { x: 200, y: 200 },
  { x: 300, y: 300 },
];

const none = [false, false, false];

describe("findFigure", () => {
  it("hits a figure in its centre", () => {
    FIGURES.forEach((figure, index) => {
      expect(findFigure(figure, FIGURES, none)).toBe(index);
    });
  });

  it("hits on the edge of the hitbox and misses just outside", () => {
    expect(findFigure({ x: 100 - HIT_RADIUS, y: 300 }, FIGURES, none)).toBe(0);
    expect(findFigure({ x: 100 - HIT_RADIUS - 1, y: 300 }, FIGURES, none)).toBeNull();
  });

  it("misses far away", () => {
    expect(findFigure({ x: 200, y: 700 }, FIGURES, none)).toBeNull();
  });

  it("picks the closest figure when hitboxes overlap", () => {
    // Within reach of figures 0 and 1, first a little closer to 1, then to 0.
    expect(findFigure({ x: 155, y: 245 }, FIGURES, none)).toBe(1);
    expect(findFigure({ x: 145, y: 255 }, FIGURES, none)).toBe(0);
  });

  it("skips figures that are already done", () => {
    expect(findFigure({ x: 155, y: 245 }, FIGURES, [false, true, false])).toBe(0);
    expect(findFigure(FIGURES[1]!, FIGURES, [false, true, false])).toBeNull();
  });
});

describe("HitTester", () => {
  it("counts a touch that starts on a figure", () => {
    const tester = new HitTester(FIGURES);
    expect(tester.test({ x: 100, y: 300 }, "start", 0, none)).toEqual({ kind: "figure", index: 0 });
  });

  it("counts a touch that ends on a figure (swipe or long press)", () => {
    const tester = new HitTester(FIGURES);
    expect(tester.test({ x: 10, y: 700 }, "start", 0, none)).toEqual({ kind: "miss" });
    expect(tester.test({ x: 300, y: 300 }, "end", 900, none)).toEqual({ kind: "figure", index: 2 });
  });

  it("only twinkles for a miss at the start of a touch", () => {
    const tester = new HitTester(FIGURES);
    expect(tester.test({ x: 10, y: 700 }, "end", 0, none)).toEqual({ kind: "ignored" });
  });

  it("ignores touches during the cooldown", () => {
    const tester = new HitTester(FIGURES);
    tester.test({ x: 100, y: 300 }, "start", 1000, none);
    const done = [true, false, false];
    expect(tester.test({ x: 200, y: 200 }, "end", 1000 + COOLDOWN_MS - 1, done)).toEqual({
      kind: "ignored",
    });
    expect(tester.test({ x: 10, y: 700 }, "start", 1500, done)).toEqual({ kind: "ignored" });
    expect(tester.test({ x: 200, y: 200 }, "start", 1000 + COOLDOWN_MS, done)).toEqual({
      kind: "figure",
      index: 1,
    });
  });

  it("does not start a cooldown on a miss", () => {
    const tester = new HitTester(FIGURES);
    tester.test({ x: 10, y: 700 }, "start", 0, none);
    expect(tester.test({ x: 100, y: 300 }, "start", 10, none).kind).toBe("figure");
  });
});
