import { describe, expect, it } from "vitest";

import { STAR_POSITIONS } from "../../art/layout";
import { clientToViewBox, COOLDOWN_MS, findStar, HIT_RADIUS, HitTester } from "./hit-test";

const none = [false, false, false];

describe("findStar", () => {
  it("hits a star in its centre", () => {
    STAR_POSITIONS.forEach((star, index) => {
      expect(findStar(star, none)).toBe(index);
    });
  });

  it("hits on the edge of the hitbox and misses just outside", () => {
    expect(findStar({ x: 92 - HIT_RADIUS, y: 345 }, none)).toBe(0);
    expect(findStar({ x: 92 - HIT_RADIUS - 1, y: 345 }, none)).toBeNull();
  });

  it("misses far away", () => {
    expect(findStar({ x: 200, y: 700 }, none)).toBeNull();
  });

  it("picks the closest star when hitboxes overlap", () => {
    // Between star 0 (92,345) and star 1 (200,262), a little closer to star 1.
    expect(findStar({ x: 150, y: 300 }, none)).toBe(1);
    expect(findStar({ x: 140, y: 310 }, none)).toBe(0);
  });

  it("skips stars that are already on", () => {
    expect(findStar({ x: 150, y: 300 }, [false, true, false])).toBe(0);
    expect(findStar(STAR_POSITIONS[1]!, [false, true, false])).toBeNull();
  });
});

describe("HitTester", () => {
  it("counts a touch that starts on a star", () => {
    const tester = new HitTester();
    expect(tester.test({ x: 92, y: 345 }, "start", 0, none)).toEqual({ kind: "star", index: 0 });
  });

  it("counts a touch that ends on a star (swipe or long press)", () => {
    const tester = new HitTester();
    expect(tester.test({ x: 10, y: 700 }, "start", 0, none)).toEqual({ kind: "miss" });
    expect(tester.test({ x: 308, y: 345 }, "end", 900, none)).toEqual({ kind: "star", index: 2 });
  });

  it("only twinkles for a miss at the start of a touch", () => {
    const tester = new HitTester();
    expect(tester.test({ x: 10, y: 700 }, "end", 0, none)).toEqual({ kind: "ignored" });
  });

  it("ignores touches during the cooldown", () => {
    const tester = new HitTester();
    tester.test({ x: 92, y: 345 }, "start", 1000, none);
    const lit = [true, false, false];
    expect(tester.test({ x: 200, y: 262 }, "end", 1000 + COOLDOWN_MS - 1, lit)).toEqual({
      kind: "ignored",
    });
    expect(tester.test({ x: 10, y: 700 }, "start", 1500, lit)).toEqual({ kind: "ignored" });
    expect(tester.test({ x: 200, y: 262 }, "start", 1000 + COOLDOWN_MS, lit)).toEqual({
      kind: "star",
      index: 1,
    });
  });

  it("does not start a cooldown on a miss", () => {
    const tester = new HitTester();
    tester.test({ x: 10, y: 700 }, "start", 0, none);
    expect(tester.test({ x: 92, y: 345 }, "start", 10, none).kind).toBe("star");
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
