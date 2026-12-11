/**
 * The ritual's phases and timing, shared by the scene and the themes: before the last figure,
 * then the ending in steps. A theme's styles follow them with the dialog's classes `ending`,
 * `settled` and `night`.
 */
const PHASES = ["ritual", "ending", "settled", "night"] as const;

export type Phase = (typeof PHASES)[number];

export const reached = (phase: Phase, target: Phase): boolean =>
  PHASES.indexOf(phase) >= PHASES.indexOf(target);

/** Milliseconds after the last figure. */
export const TIMELINE = {
  ending: 900,
  moonRiseDuration: 2200,
  settled: 3400,
  night: 9000,
  shootingStarLoop: 9000,
} as const;
