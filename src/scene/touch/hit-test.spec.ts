import { describe, expect, it } from "vitest";

import { clientToViewBox, COOLDOWN_MS, findFigure, HIT_RADIUS, HitTester } from "./hit-test";

const FIGURES = [
  { x: 92, y: 345 },
  { x: 200, y: 262 },
  { x: 308, y: 345 },
];

const none = [false, false, false];

describe("findFigure", () => {
  it("hits a figure in its centre", () => {
    FIGURES.forEach((figure, index) => {
      expect(findFigure(figure, FIGURES, none)).toBe(index);
    });
  });

  it("hits on the edge of the hitbox and misses just outside", () => {
    expect(findFigure({ x: 92 - HIT_RADIUS, y: 345 }, FIGURES, none)).toBe(0);
    expect(findFigure({ x: 92 - HIT_RADIUS - 1, y: 345 }, FIGURES, none)).toBeNull();
  });

  it("misses far away", () => {
    expect(findFigure({ x: 200, y: 700 }, FIGURES, none)).toBeNull();
  });

  it("picks the closest figure when hitboxes overlap", () => {
    // Between figure 0 (92,345) and figure 1 (200,262), a little closer to figure 1.
    expect(findFigure({ x: 150, y: 300 }, FIGURES, none)).toBe(1);
    expect(findFigure({ x: 140, y: 310 }, FIGURES, none)).toBe(0);
  });

  it("skips figures that are already done", () => {
    expect(findFigure({ x: 150, y: 300 }, FIGURES, [false, true, false])).toBe(0);
    expect(findFigure(FIGURES[1]!, FIGURES, [false, true, false])).toBeNull();
  });
});

describe("HitTester", () => {
  it("counts a touch that starts on a figure", () => {
    const tester = new HitTester(FIGURES);
    expect(tester.test({ x: 92, y: 345 }, "start", 0, none)).toEqual({ kind: "figure", index: 0 });
  });

  it("counts a touch that ends on a figure (swipe or long press)", () => {
    const tester = new HitTester(FIGURES);
    expect(tester.test({ x: 10, y: 700 }, "start", 0, none)).toEqual({ kind: "miss" });
    expect(tester.test({ x: 308, y: 345 }, "end", 900, none)).toEqual({ kind: "figure", index: 2 });
  });

  it("only twinkles for a miss at the start of a touch", () => {
    const tester = new HitTester(FIGURES);
    expect(tester.test({ x: 10, y: 700 }, "end", 0, none)).toEqual({ kind: "ignored" });
  });

  it("ignores touches during the cooldown", () => {
    const tester = new HitTester(FIGURES);
    tester.test({ x: 92, y: 345 }, "start", 1000, none);
    const done = [true, false, false];
    expect(tester.test({ x: 200, y: 262 }, "end", 1000 + COOLDOWN_MS - 1, done)).toEqual({
      kind: "ignored",
    });
    expect(tester.test({ x: 10, y: 700 }, "start", 1500, done)).toEqual({ kind: "ignored" });
    expect(tester.test({ x: 200, y: 262 }, "start", 1000 + COOLDOWN_MS, done)).toEqual({
      kind: "figure",
      index: 1,
    });
  });

  it("does not start a cooldown on a miss", () => {
    const tester = new HitTester(FIGURES);
    tester.test({ x: 10, y: 700 }, "start", 0, none);
    expect(tester.test({ x: 92, y: 345 }, "start", 10, none).kind).toBe("figure");
  });
});

describe("clientToViewBox", () => {
  it("maps a letterboxed SVG (meet) back to viewBox units", () => {
    // 800 × 760 screen: scale 1, 200 px bars left and right.
    const rect = { left: 0, top: 0, width: 800, height: 760 };
    expect(clientToViewBox(rect, 292, 345)).toEqual({ x: 92, y: 345 });
  });

  it("handles a scaled phone screen", () => {
    const rect = { left: 0, top: 0, width: 200, height: 760 };
    expect(clientToViewBox(rect, 100, 380)).toEqual({ x: 200, y: 380 });
  });

  it("returns null for an empty rect", () => {
    expect(clientToViewBox({ left: 0, top: 0, width: 0, height: 0 }, 1, 1)).toBeNull();
  });
});
