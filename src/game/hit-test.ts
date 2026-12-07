/** Coordinates are in the foreground SVG's viewBox (0 0 400 760). */

export interface Point {
  x: number;
  y: number;
}

export const STAR_POSITIONS: readonly Point[] = [
  { x: 92, y: 345 },
  { x: 200, y: 262 },
  { x: 308, y: 345 },
];

/** Generous on purpose: a star is about 55 units wide. */
export const HIT_RADIUS = 84;

export const COOLDOWN_MS = 700;

/** The closest star that is still off and within the hitbox. */
export const findStar = (point: Point, lit: readonly boolean[]): number | null => {
  const [closest] = STAR_POSITIONS
    .map((star, index) => ({ index, distance: Math.hypot(point.x - star.x, point.y - star.y) }))
    .filter(({ index, distance }) => !lit[index] && distance <= HIT_RADIUS)
    .sort((a, b) => a.distance - b.distance);
  return closest?.index ?? null;
};

export type TouchPhase = "start" | "end";

export type TouchOutcome = { kind: "star"; index: number } | { kind: "miss" } | { kind: "ignored" };

/**
 * A touch counts when it starts or ends on a star, so long presses and swipes work too.
 * A miss only twinkles at the start, so one tap never twinkles twice.
 */
export class HitTester {
  private cooldownUntil = -Infinity;

  constructor(private readonly cooldownMs = COOLDOWN_MS) {}

  test(point: Point, phase: TouchPhase, now: number, lit: readonly boolean[]): TouchOutcome {
    if (now < this.cooldownUntil) return { kind: "ignored" };
    const index = findStar(point, lit);
    if (index !== null) {
      this.cooldownUntil = now + this.cooldownMs;
      return { kind: "star", index };
    }
    return phase === "start" ? { kind: "miss" } : { kind: "ignored" };
  }
}

export const VIEWBOX = { width: 400, height: 760 } as const;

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
