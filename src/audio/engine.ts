import { warn } from "../utils/log";
import {
  BELL_ATTACK,
  BELL_PARTIALS,
  CHAIN,
  LULLABY_BELL,
  LULLABY_PAD,
  lullabySchedule,
  STAR_BELL,
  STAR_BELLS,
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

  suspend(): void {
    if (this.context.state === "running") void this.context.suspend().catch(() => undefined);
  }

  bell(frequency: number, at: number, duration: number, volume: number): void {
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

  starBell(order: number): void {
    const frequency = STAR_BELLS[order - 1];
    if (frequency === undefined) return;
    this.bell(frequency, this.context.currentTime + 0.01, STAR_BELL.duration, STAR_BELL.volume);
  }

  lullaby(): void {
    const start = this.context.currentTime + 0.05;
    lullabySchedule().forEach((note) => {
      this.bell(note.frequency, start + note.time, LULLABY_BELL.duration, LULLABY_BELL.volume);
    });
    LULLABY_PAD.frequencies.forEach((frequency) => {
      this.tone({
        frequency,
        at: start,
        attack: LULLABY_PAD.attack,
        duration: LULLABY_PAD.duration,
        peak: LULLABY_PAD.volume,
      });
    });
  }

  /** A sine with a linear attack and an exponential tail. Times in seconds. */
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
    oscillator.connect(gain).connect(this.input);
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
