export const NOTE = {
  C3: 130.81,
  G3: 196.0,
  C4: 261.63,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  G5: 783.99,
} as const;

/** Seconds and peak volume. */
export interface BellSound {
  duration: number;
  volume: number;
}

export const FIGURE_BELLS = [NOTE.C5, NOTE.E5, NOTE.G5] as const;
export const FIGURE_BELL: BellSound = { duration: 2.6, volume: 0.34 };

export const LULLABY_BEAT = 0.62;
export const LULLABY_BELL: BellSound = { duration: 2.4, volume: 0.19 };

/** Seconds: quick, but without a click. */
export const LULLABY_FADE = 0.4;

export interface LullabyNote {
  frequency: number;
  /** Start, in beats. */
  beat: number;
}

export const LULLABY_NOTES: readonly LullabyNote[] = [
  { frequency: NOTE.G5, beat: 0 },
  { frequency: NOTE.E5, beat: 1 },
  { frequency: NOTE.G5, beat: 2 },
  { frequency: NOTE.E5, beat: 3 },
  { frequency: NOTE.D5, beat: 4 },
  { frequency: NOTE.E5, beat: 5 },
  { frequency: NOTE.C5, beat: 6.5 },
];

export const LULLABY_PAD = {
  frequencies: [NOTE.C3, NOTE.G3, NOTE.C4],
  attack: 1.4,
  duration: 5.5,
  volume: 0.055,
} as const;

export interface BellPartial {
  ratio: number;
  volume: number;
  duration: number;
}

/** Relative to the bell's frequency, volume and duration. */
export const BELL_PARTIALS: readonly BellPartial[] = [
  { ratio: 1, volume: 1, duration: 1 },
  { ratio: 1.0025, volume: 0.45, duration: 0.9 },
  { ratio: 2, volume: 0.1, duration: 0.35 },
  { ratio: 3.01, volume: 0.025, duration: 0.15 },
];

export const BELL_ATTACK = 0.008;

export const CHAIN = {
  masterGain: 0.8,
  lowpassHz: 3800,
  lowpassQ: 0.5,
  dryGain: 0.75,
  wetGain: 0.45,
  reverbSeconds: 2.8,
} as const;

/** Start times in seconds. */
export const lullabySchedule = (): { frequency: number; time: number }[] =>
  LULLABY_NOTES.map((note) => ({ frequency: note.frequency, time: note.beat * LULLABY_BEAT }));

/** Until the last bell and the pad are over, without the reverb. */
export const LULLABY_SECONDS = Math.max(
  ...lullabySchedule().map(({ time }) => time + LULLABY_BELL.duration),
  LULLABY_PAD.duration,
);
