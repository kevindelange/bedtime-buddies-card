import { BELL_ATTACK, BELL_PARTIALS, type BellSound, LULLABY_BELL, LULLABY_PAD, lullabySchedule } from "./music";

const SILENCE = 0.0001;

interface Tone {
  frequency: number;
  at: number;
  attack: number;
  duration: number;
  peak: number;
}

/** Plays the bells and the lullaby into `output`: live, or ahead of time to record them. */
export class Instrument {
  constructor(
    private readonly context: BaseAudioContext,
    private readonly output: AudioNode,
  ) {}

  /** `at` in the context's time, in seconds. */
  bell(frequency: number, at: number, { duration, volume }: BellSound): void {
    BELL_PARTIALS.forEach((partial) => {
      this.tone({
        frequency: frequency * partial.ratio,
        at,
        attack: BELL_ATTACK,
        duration: duration * partial.duration,
        peak: volume * partial.volume,
      });
    });
  }

  lullaby(at: number): void {
    lullabySchedule().forEach(({ frequency, time }) => {
      this.bell(frequency, at + time, LULLABY_BELL);
    });
    LULLABY_PAD.frequencies.forEach((frequency) => {
      this.tone({
        frequency,
        at,
        attack: LULLABY_PAD.attack,
        duration: LULLABY_PAD.duration,
        peak: LULLABY_PAD.volume,
      });
    });
  }

  /** A sine with a linear attack and an exponential tail. */
  private tone({ frequency, at, attack, duration, peak }: Tone): void {
    const end = at + duration;
    const oscillator = this.context.createOscillator();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    const gain = this.context.createGain();
    // Exponential ramps cannot start from or reach 0.
    gain.gain.setValueAtTime(SILENCE, at);
    gain.gain.linearRampToValueAtTime(peak, at + attack);
    gain.gain.exponentialRampToValueAtTime(SILENCE, end);
    oscillator.connect(gain).connect(this.output);
    oscillator.start(at);
    oscillator.stop(end + 0.05);
  }
}
