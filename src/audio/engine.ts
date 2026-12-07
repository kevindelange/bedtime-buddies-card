import {
  BELL_ATTACK,
  BELL_PARTIALS,
  CHAIN,
  LULLABY_BELL,
  LULLABY_PAD,
  STAR_BELL,
  STAR_BELLS,
  lullabySchedule,
} from "./music";
import { warn } from "../utils/log";

const SILENCE = 0.0001;

interface Tone {
  frequency: number;
  at: number;
  attack: number;
  duration: number;
  peak: number;
}

type AudioContextCtor = typeof AudioContext;

/** `webkitAudioContext`: older Safari. */
const audioContextCtor = (): AudioContextCtor | undefined => {
  const win = window as { AudioContext?: AudioContextCtor; webkitAudioContext?: AudioContextCtor };
  return win.AudioContext ?? win.webkitAudioContext;
};

export class AudioEngine {
  private readonly input: GainNode;

  private constructor(private readonly ctx: AudioContext) {
    const master = ctx.createGain();
    master.gain.value = CHAIN.masterGain;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = CHAIN.lowpassHz;
    lowpass.Q.value = CHAIN.lowpassQ;

    const dry = ctx.createGain();
    dry.gain.value = CHAIN.dryGain;

    const reverb = ctx.createConvolver();
    reverb.buffer = this.impulseResponse(CHAIN.reverbSeconds);
    const wet = ctx.createGain();
    wet.gain.value = CHAIN.wetGain;

    master.connect(lowpass);
    lowpass.connect(dry).connect(ctx.destination);
    lowpass.connect(reverb).connect(wet).connect(ctx.destination);
    this.input = master;
  }

  static create(): AudioEngine | undefined {
    const Ctor = audioContextCtor();
    if (!Ctor) return undefined;
    try {
      return new AudioEngine(new Ctor());
    } catch (error) {
      warn("Audio is not available:", error);
      return undefined;
    }
  }

  /** Call inside a user gesture: iOS only starts audio after one. */
  unlock(): void {
    if (this.ctx.state !== "running") void this.ctx.resume().catch(() => undefined);
    const silence = this.ctx.createBufferSource();
    silence.buffer = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
    silence.connect(this.ctx.destination);
    silence.start();
  }

  suspend(): void {
    if (this.ctx.state === "running") void this.ctx.suspend().catch(() => undefined);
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
    this.bell(frequency, this.ctx.currentTime + 0.01, STAR_BELL.duration, STAR_BELL.volume);
  }

  lullaby(): void {
    const start = this.ctx.currentTime + 0.05;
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
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = frequency;
    const gain = this.ctx.createGain();
    // Exponential ramps cannot start from or reach 0.
    gain.gain.setValueAtTime(SILENCE, at);
    gain.gain.linearRampToValueAtTime(peak, at + attack);
    gain.gain.exponentialRampToValueAtTime(SILENCE, end);
    osc.connect(gain).connect(this.input);
    osc.start(at);
    osc.stop(end + 0.05);
  }

  /** Stereo noise that fades out with a cubic curve. */
  private impulseResponse(seconds: number): AudioBuffer {
    const length = Math.floor(this.ctx.sampleRate * seconds);
    const buffer = this.ctx.createBuffer(2, length, this.ctx.sampleRate);
    const noise = (): Float32Array<ArrayBuffer> =>
      Float32Array.from({ length }, (_, i) => (Math.random() * 2 - 1) * (1 - i / length) ** 3);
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
