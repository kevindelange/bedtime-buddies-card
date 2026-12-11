import { warn } from "../utils/log";
import {
  BELL_ATTACK,
  BELL_PARTIALS,
  CHAIN,
  FIGURE_BELL,
  FIGURE_BELLS,
  LULLABY_BELL,
  LULLABY_FADE,
  LULLABY_PAD,
  lullabySchedule,
} from "./music";

const SILENCE = 0.0001;

interface Tone {
  frequency: number;
  at: number;
  attack: number;
  duration: number;
  peak: number;
}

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
  private readonly input: GainNode;
  /** The lullaby has a volume of its own, so it can be stopped while it plays. */
  private lullabyVolume: GainNode | undefined;

  private constructor(private readonly context: AudioContext) {
    const master = context.createGain();
    master.gain.value = CHAIN.masterGain;

    const lowpass = context.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = CHAIN.lowpassHz;
    lowpass.Q.value = CHAIN.lowpassQ;

    const dry = context.createGain();
    dry.gain.value = CHAIN.dryGain;

    const reverb = context.createConvolver();
    reverb.buffer = this.impulseResponse(CHAIN.reverbSeconds);
    const wet = context.createGain();
    wet.gain.value = CHAIN.wetGain;

    master.connect(lowpass);
    lowpass.connect(dry).connect(context.destination);
    lowpass.connect(reverb).connect(wet).connect(context.destination);
    this.input = master;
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

  private bell(
    frequency: number,
    at: number,
    duration: number,
    volume: number,
    output: AudioNode = this.input,
  ): void {
    BELL_PARTIALS.forEach((partial) => {
      this.tone({
        frequency: frequency * partial.ratio,
        at,
        attack: BELL_ATTACK,
        duration: duration * partial.duration,
        peak: volume * partial.volume,
      }, output);
    });
  }

  figureBell(order: number): void {
    const frequency = FIGURE_BELLS[order - 1];
    if (frequency === undefined) return;
    this.bell(frequency, this.context.currentTime + 0.01, FIGURE_BELL.duration, FIGURE_BELL.volume);
  }

  lullaby(): void {
    this.stopLullaby(0);
    const volume = this.context.createGain();
    volume.connect(this.input);
    this.lullabyVolume = volume;
    const start = this.context.currentTime + 0.05;
    lullabySchedule().forEach(({ frequency, time }) => {
      this.bell(frequency, start + time, LULLABY_BELL.duration, LULLABY_BELL.volume, volume);
    });
    LULLABY_PAD.frequencies.forEach((frequency) => {
      this.tone({
        frequency,
        at: start,
        attack: LULLABY_PAD.attack,
        duration: LULLABY_PAD.duration,
        peak: LULLABY_PAD.volume,
      }, volume);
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

  /** A sine with a linear attack and an exponential tail. Times in seconds. */
  private tone({ frequency, at, attack, duration, peak }: Tone, output: AudioNode): void {
    const end = at + duration;
    const oscillator = this.context.createOscillator();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    const gain = this.context.createGain();
    // Exponential ramps cannot start from or reach 0.
    gain.gain.setValueAtTime(SILENCE, at);
    gain.gain.linearRampToValueAtTime(peak, at + attack);
    gain.gain.exponentialRampToValueAtTime(SILENCE, end);
    oscillator.connect(gain).connect(output);
    oscillator.start(at);
    oscillator.stop(end + 0.05);
  }

  /** Stereo noise that fades out with a cubic curve. */
  private impulseResponse(seconds: number): AudioBuffer {
    const length = Math.floor(this.context.sampleRate * seconds);
    const buffer = this.context.createBuffer(2, length, this.context.sampleRate);
    const noise = (): Float32Array<ArrayBuffer> =>
      Float32Array.from({ length }, (_, sample) =>
        (Math.random() * 2 - 1) * (1 - sample / length) ** 3);
    [0, 1].forEach((channel) => {
      buffer.copyToChannel(noise(), channel);
    });
    return buffer;
  }
}

let shared: AudioEngine | undefined;

export const sharedAudioEngine = (): AudioEngine | undefined => {
  shared ??= AudioEngine.create();
  return shared;
};
