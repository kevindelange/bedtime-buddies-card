import { FIGURE_COUNT } from "../config/defaults";

/** Immutable: `tapFigure` returns a new state, so a Lit property can hold it as it is. */
export interface SceneState {
  /** Per figure (by position): the n-th figure that was tapped, 1-based, or undefined. */
  readonly order: readonly (number | undefined)[];
}

export const INITIAL_STATE: SceneState = {
  order: Array.from({ length: FIGURE_COUNT }, () => undefined),
};

export const doneFigures = (state: SceneState): boolean[] =>
  state.order.map((order) => order !== undefined);

export const doneCount = (state: SceneState): number => doneFigures(state).filter(Boolean).length;

export const isComplete = (state: SceneState): boolean => doneCount(state) === FIGURE_COUNT;

export interface TapResult {
  state: SceneState;
  /** 1-based: the n-th figure that was tapped. */
  order: number;
  /** True exactly once: for the last figure. */
  complete: boolean;
}

/** null when the figure was already done or does not exist. */
export const tapFigure = (state: SceneState, index: number): TapResult | null => {
  if (!Number.isInteger(index) || index < 0 || index >= FIGURE_COUNT) return null;
  if (state.order[index] !== undefined) return null;
  const order = doneCount(state) + 1;
  const next = { order: state.order.map((o, i) => (i === index ? order : o)) };
  return { state: next, order, complete: order === FIGURE_COUNT };
};

/** Before and after the last figure, in this order (see TIMELINE). */
export const PHASES = ["ritual", "ending", "settled", "night"] as const;

export type Phase = (typeof PHASES)[number];

export const reached = (phase: Phase, target: Phase): boolean =>
  PHASES.indexOf(phase) >= PHASES.indexOf(target);
