import { STAR_COUNT } from "../config/defaults";

export interface LightResult {
  /** 1-based: the n-th star that was switched on. */
  order: number;
  /** True exactly once: when the last star is switched on. */
  complete: boolean;
}

export class GameState {
  private readonly litStars: boolean[] = Array.from({ length: STAR_COUNT }, () => false);
  private litCount = 0;

  get lit(): readonly boolean[] {
    return this.litStars;
  }

  get count(): number {
    return this.litCount;
  }

  get complete(): boolean {
    return this.litCount === STAR_COUNT;
  }

  /** null when the star was already on or does not exist. */
  light(index: number): LightResult | null {
    if (!Number.isInteger(index) || index < 0 || index >= STAR_COUNT) return null;
    if (this.litStars[index]) return null;
    this.litStars[index] = true;
    this.litCount += 1;
    return { order: this.litCount, complete: this.litCount === STAR_COUNT };
  }
}

/** Indexed by the number of lit stars. */
export const WINDOW_OPACITY = [1, 0.7, 0.45, 0.22] as const;

export const NIGHT_LIGHT_OPACITY = 0.12;

export const windowOpacity = (litCount: number, houseAsleep = false): number =>
  houseAsleep
    ? NIGHT_LIGHT_OPACITY
    : (WINDOW_OPACITY[Math.max(0, Math.min(STAR_COUNT, litCount))] ?? 1);
