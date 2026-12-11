import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AudioEngine } from "./engine";
import { LULLABY_FADE } from "./music";

const audioParam = () => ({
  value: 1,
  setValueAtTime: vi.fn(),
  linearRampToValueAtTime: vi.fn(),
  exponentialRampToValueAtTime: vi.fn(),
  cancelScheduledValues: vi.fn(),
});

class FakeNode {
  readonly targets: FakeNode[] = [];

  connect(target: FakeNode): FakeNode {
    this.targets.push(target);
    return target;
  }
}

class FakeGain extends FakeNode {
  readonly gain = audioParam();
}

class FakeOscillator extends FakeNode {
  type = "";
  readonly frequency = audioParam();
  readonly start = vi.fn();
  readonly stop = vi.fn();
}

/** Just enough of an AudioContext for the engine, which happy-dom does not have. */
class FakeAudioContext {
  static last: FakeAudioContext | undefined;
  currentTime = 10;
  sampleRate = 100;
  state = "running";
  readonly destination = new FakeNode();
  readonly gains: FakeGain[] = [];
  readonly oscillators: FakeOscillator[] = [];
  readonly resume = vi.fn(() => Promise.resolve());
  readonly suspend = vi.fn(() => Promise.resolve());

  constructor() {
    FakeAudioContext.last = this;
  }

  createGain(): FakeGain {
    const gain = new FakeGain();
    this.gains.push(gain);
    return gain;
  }

  createOscillator(): FakeOscillator {
    const oscillator = new FakeOscillator();
    this.oscillators.push(oscillator);
    return oscillator;
  }

  createBiquadFilter() {
    return Object.assign(new FakeNode(), { type: "", frequency: audioParam(), Q: audioParam() });
  }

  createConvolver() {
    return Object.assign(new FakeNode(), { buffer: null });
  }

  createBuffer() {
    return { copyToChannel: vi.fn() };
  }

  createBufferSource() {
    return Object.assign(new FakeNode(), { buffer: null, start: vi.fn() });
  }
}

/** Every oscillator goes through a gain of its own, then to where the engine sends it. */
const outputsOf = (context: FakeAudioContext): FakeNode[] =>
  context.oscillators.map((oscillator) => oscillator.targets[0]?.targets[0] ?? new FakeNode());

const createEngine = (): { engine: AudioEngine; context: FakeAudioContext } => {
  const engine = AudioEngine.create();
  const context = FakeAudioContext.last;
  if (!engine || !context) throw new Error("no audio engine");
  return { engine, context };
};

beforeEach(() => {
  vi.stubGlobal("AudioContext", FakeAudioContext);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("audio engine", () => {
  it("fades out the lullaby, and only the lullaby", () => {
    const { engine, context } = createEngine();
    engine.figureBell(1);
    const bells = outputsOf(context);
    engine.lullaby();
    const lullaby = outputsOf(context).slice(bells.length);
    const volume = lullaby[0] as FakeGain;
    expect(volume).toBeInstanceOf(FakeGain);
    expect(lullaby.every((output) => output === volume)).toBe(true);
    expect(bells.every((output) => output !== volume)).toBe(true);

    engine.stopLullaby();
    expect(volume.gain.linearRampToValueAtTime).toHaveBeenCalledWith(0, 10 + LULLABY_FADE);
    const master = bells[0] as FakeGain;
    expect(master.gain.linearRampToValueAtTime).not.toHaveBeenCalled();
  });

  it("silences the lullaby at once when it suspends: it must not go on in the next scene", () => {
    const { engine, context } = createEngine();
    engine.lullaby();
    const volume = outputsOf(context)[0] as FakeGain;
    engine.suspend();
    expect(volume.gain.linearRampToValueAtTime).toHaveBeenCalledWith(0, 10);
    expect(context.suspend).toHaveBeenCalled();
  });
});
