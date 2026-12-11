import { warn } from "../utils/log";
import { createChain, impulseResponse } from "./chain";
import { Instrument } from "./instrument";
import { CHAIN, FIGURE_BELL, FIGURE_BELLS, LULLABY_FADE, LULLABY_SECONDS } from "./music";
import { Recordings, type Sound } from "./recordings";

type SoundName = `bell ${number}` | "lullaby";

/** In the order they are needed: the first bell is ready first. */
const SOUNDS: readonly Sound<SoundName>[] = [
  ...FIGURE_BELLS.map((frequency, index): Sound<SoundName> => ({
    name: `bell ${index + 1}`,
    seconds: FIGURE_BELL.duration + CHAIN.reverbSeconds,
    play: (instrument) => {
      instrument.bell(frequency, 0, FIGURE_BELL);
    },
  })),
  {
    name: "lullaby",
    seconds: LULLABY_SECONDS + CHAIN.reverbSeconds,
    play: (instrument) => {
      instrument.lullaby(0);
    },
  },
];

/** Seconds ahead, so a sound is set up before it starts. */
const LEAD = 0.05;

type AudioContextClass = typeof AudioContext;

/** `webkitAudioContext`: older Safari. */
const audioContextClass = (): AudioContextClass | undefined => {
  const browser = window as {
    AudioContext?: AudioContextClass;
    webkitAudioContext?: AudioContextClass;
  };
  return browser.AudioContext ?? browser.webkitAudioContext;
};

export class AudioEngine {
  /** Where live sound goes in; recordings already went through it. */
  private readonly chain: AudioNode;
  private readonly recordings: Recordings<SoundName>;
  /** The lullaby has a volume of its own, so it can be stopped while it plays. */
  private lullabyVolume: GainNode | undefined;

  private constructor(private readonly context: AudioContext) {
    const impulse = impulseResponse(context);
    this.chain = createChain(context, impulse);
    this.recordings = new Recordings(context.sampleRate, impulse, SOUNDS);
  }

  static create(): AudioEngine | undefined {
    const AudioContextClass = audioContextClass();
    if (!AudioContextClass) return undefined;
    try {
      return new AudioEngine(new AudioContextClass());
    } catch (error) {
      warn("Audio is not available:", error);
      return undefined;
    }
  }

  /** Call inside a user gesture: iOS only starts audio after one. */
  unlock(): void {
    if (this.context.state !== "running") void this.context.resume().catch(() => undefined);
    const silence = this.context.createBufferSource();
    silence.buffer = this.context.createBuffer(1, 1, this.context.sampleRate);
    silence.connect(this.context.destination);
    silence.start();
  }

  /**
   * The lullaby stops at once: a suspended context resumes where it was, so the rest of it would
   * play when the scene opens again.
   */
  suspend(): void {
    this.stopLullaby(0);
    if (this.context.state === "running") void this.context.suspend().catch(() => undefined);
  }

  figureBell(order: number): void {
    const frequency = FIGURE_BELLS[order - 1];
    if (frequency === undefined) return;
    this.play(`bell ${order}`, (instrument, at) => {
      instrument.bell(frequency, at, FIGURE_BELL);
    });
  }

  lullaby(): void {
    this.stopLullaby(0);
    this.lullabyVolume = this.play("lullaby", (instrument, at) => {
      instrument.lullaby(at);
    });
  }

  /** Fades out the lullaby, if it plays; `fadeSeconds` 0 silences it at once. */
  stopLullaby(fadeSeconds = LULLABY_FADE): void {
    const volume = this.lullabyVolume;
    if (!volume) return;
    this.lullabyVolume = undefined;
    const now = this.context.currentTime;
    volume.gain.cancelScheduledValues(now);
    volume.gain.setValueAtTime(volume.gain.value, now);
    volume.gain.linearRampToValueAtTime(0, now + fadeSeconds);
  }

  /**
   * Plays the recording, or, until it is ready, the same sound live through the chain: never
   * silence. Returns the sound's own volume.
   */
  private play(name: SoundName, playLive: (instrument: Instrument, at: number) => void): GainNode {
    const at = this.context.currentTime + LEAD;
    const volume = this.context.createGain();
    const recording = this.recordings.get(name);
    if (recording) {
      volume.connect(this.context.destination);
      const source = this.context.createBufferSource();
      source.buffer = recording;
      source.connect(volume);
      source.start(at);
    } else {
      volume.connect(this.chain);
      playLive(new Instrument(this.context, volume), at);
    }
    return volume;
  }
}

let shared: AudioEngine | undefined;

export const sharedAudioEngine = (): AudioEngine | undefined => {
  shared ??= AudioEngine.create();
  return shared;
};
