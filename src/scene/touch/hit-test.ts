import { type Point, VIEWBOX } from "../../art/layout";

/** Generous on purpose: a figure is about 55 units wide. */
export const HIT_RADIUS = 84;

export const COOLDOWN_MS = 700;

/** The closest figure that is not done yet and within the hitbox. */
export const findFigure = (
  point: Point,
  figures: readonly Point[],
  done: readonly boolean[],
): number | null => {
  const [closest] = figures
    .map(({ x, y }, index) => ({ index, distance: Math.hypot(point.x - x, point.y - y) }))
    .filter(({ index, distance }) => !done[index] && distance <= HIT_RADIUS)
    .sort((a, b) => a.distance - b.distance);
  return closest?.index ?? null;
};

export type TouchPhase = "start" | "end";

export type TouchOutcome = { kind: "figure"; index: number } | { kind: "miss" } | { kind: "ignored" };

/**
 * A touch counts when it starts or ends on a figure, so long presses and swipes work too.
 * A miss only twinkles at the start, so one tap never twinkles twice.
 */
export class HitTester {
  private cooldownUntil = -Infinity;

  constructor(
    private readonly figures: readonly Point[],
    private readonly cooldownMs = COOLDOWN_MS,
  ) {}

  test(point: Point, phase: TouchPhase, now: number, done: readonly boolean[]): TouchOutcome {
    if (now < this.cooldownUntil) return { kind: "ignored" };
    const index = findFigure(point, this.figures, done);
    if (index !== null) {
      this.cooldownUntil = now + this.cooldownMs;
      return { kind: "figure", index };
    }
    return phase === "start" ? { kind: "miss" } : { kind: "ignored" };
  }
}

/** For `preserveAspectRatio="xMidYMid meet"`. Fallback for when `getScreenCTM()` is unavailable. */
export const clientToViewBox = (
  rect: { left: number; top: number; width: number; height: number },
  clientX: number,
  clientY: number,
): Point | null => {
  const scale = Math.min(rect.width / VIEWBOX.width, rect.height / VIEWBOX.height);
  if (!Number.isFinite(scale) || scale <= 0) return null;
  const offsetX = rect.left + (rect.width - VIEWBOX.width * scale) / 2;
  const offsetY = rect.top + (rect.height - VIEWBOX.height * scale) / 2;
  return { x: (clientX - offsetX) / scale, y: (clientY - offsetY) / scale };
};
