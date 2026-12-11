import { warn } from "../utils/log";
import { createChain } from "./chain";
import { Instrument } from "./instrument";

export interface Sound<Name extends string> {
  name: Name;
  /** Long enough for the reverb to die away. */
  seconds: number;
  play: (instrument: Instrument) => void;
}

/**
 * Sounds rendered ahead of time, chain and reverb included, so playing one costs next to nothing.
 * Made live, a phone that is busy drawing can be late with them, and they crackle. Recorded one
 * after another, so the first sound is ready first.
 */
export class Recordings<Name extends string> {
  private readonly ready = new Map<Name, AudioBuffer>();

  constructor(
    private readonly sampleRate: number,
    private readonly impulse: AudioBuffer,
    sounds: readonly Sound<Name>[],
  ) {
    // Older browsers play everything live.
    if (typeof OfflineAudioContext === "undefined") return;
    void sounds.reduce(
      (previous, sound) => previous.then(() => this.record(sound)),
      Promise.resolve(),
    );
  }

  /** Undefined until the sound is recorded. */
  get(name: Name): AudioBuffer | undefined {
    return this.ready.get(name);
  }

  private async record({ name, seconds, play }: Sound<Name>): Promise<void> {
    try {
      const length = Math.ceil(seconds * this.sampleRate);
      const context = new OfflineAudioContext(2, length, this.sampleRate);
      play(new Instrument(context, createChain(context, this.impulse)));
      this.ready.set(name, await context.startRendering());
    } catch (error) {
      warn(`Could not record the sound "${name}"; it plays live:`, error);
    }
  }
}
