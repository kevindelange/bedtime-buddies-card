import { STAR_COUNT } from "../config/defaults";

/** Immutable: `lightStar` returns a new state, so a Lit property can hold it as it is. */
export interface SceneState {
  /** Per star (by position): the n-th star that was switched on, 1-based, or undefined. */
  readonly order: readonly (number | undefined)[];
}

export const INITIAL_STATE: SceneState = {
  order: Array.from({ length: STAR_COUNT }, () => undefined),
};

export const litStars = (state: SceneState): boolean[] =>
  state.order.map((order) => order !== undefined);

export const litCount = (state: SceneState): number => litStars(state).filter(Boolean).length;

export const isComplete = (state: SceneState): boolean => litCount(state) === STAR_COUNT;

export interface LightResult {
  state: SceneState;
  /** 1-based: the n-th star that was switched on. */
  order: number;
  /** True exactly once: when the last star is switched on. */
  complete: boolean;
}

/** null when the star was already on or does not exist. */
export const lightStar = (state: SceneState, index: number): LightResult | null => {
  if (!Number.isInteger(index) || index < 0 || index >= STAR_COUNT) return null;
  if (state.order[index] !== undefined) return null;
  const order = litCount(state) + 1;
  const next = { order: state.order.map((o, i) => (i === index ? order : o)) };
  return { state: next, order, complete: order === STAR_COUNT };
};

/** After the third star, in this order (see TIMELINE). */
export const PHASES = ["lighting", "moon", "settled", "shooting"] as const;

export type Phase = (typeof PHASES)[number];

export const reached = (phase: Phase, target: Phase): boolean =>
  PHASES.indexOf(phase) >= PHASES.indexOf(target);

/** Indexed by the number of lit stars. */
export const WINDOW_OPACITY = [1, 0.7, 0.45, 0.22] as const;

export const NIGHT_LIGHT_OPACITY = 0.12;

export const windowOpacity = (litCount: number, houseAsleep = false): number =>
  houseAsleep
    ? NIGHT_LIGHT_OPACITY
    : (WINDOW_OPACITY[Math.max(0, Math.min(STAR_COUNT, litCount))] ?? 1);
