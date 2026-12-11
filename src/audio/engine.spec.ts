import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AudioEngine } from "./engine";
import { BELL_PARTIALS, CHAIN, FADE_OUT, FIGURE_BELL, LULLABY_SECONDS } from "./music";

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

class FakeConvolver extends FakeNode {
  buffer: unknown = null;
}

class FakeBufferSource extends FakeNode {
  buffer: unknown = null;
  readonly start = vi.fn();
}

/** Just enough of a context for the engine, which happy-dom does not have. */
class FakeContext {
  currentTime = 10;
  readonly destination = new FakeNode();
  readonly oscillators: FakeOscillator[] = [];
  readonly sources: FakeBufferSource[] = [];

  constructor(readonly sampleRate = 100) {}

  createGain(): FakeGain {
    return new FakeGain();
  }

  createOscillator(): FakeOscillator {
    const oscillator = new FakeOscillator();
    this.oscillators.push(oscillator);
    return oscillator;
  }

  createBiquadFilter() {
    return Object.assign(new FakeNode(), { type: "", frequency: audioParam(), Q: audioParam() });
  }

  createConvolver(): FakeConvolver {
    return new FakeConvolver();
  }

  createBuffer() {
    return { copyToChannel: vi.fn() };
  }

  createBufferSource(): FakeBufferSource {
    const source = new FakeBufferSource();
    this.sources.push(source);
    return source;
  }
}

class FakeAudioContext extends FakeContext {
  static last: FakeAudioContext | undefined;
  state = "running";
  readonly resume = vi.fn(() => Promise.resolve());
  readonly suspend = vi.fn(() => Promise.resolve());

  constructor() {
    super();
    FakeAudioContext.last = this;
  }
}

class FakeOfflineAudioContext extends FakeContext {
  static made: FakeOfflineAudioContext[] = [];
  static fails = false;
  readonly recording = { recordedBy: this };

  constructor(_channels: number, readonly length: number, sampleRate: number) {
    super(sampleRate);
    FakeOfflineAudioContext.made.push(this);
  }

  startRendering() {
    return FakeOfflineAudioContext.fails
      ? Promise.reject(new Error("no rendering"))
      : Promise.resolve(this.recording);
  }
}

/** Whether sound that goes into `node` reaches the speakers through the reverb. */
const throughReverb = (node: FakeNode): boolean =>
  node instanceof FakeConvolver || node.targets.some(throughReverb);

/** Every oscillator goes through a gain of its own, then into the sound's volume. */
const volumesOf = (oscillators: FakeOscillator[]): FakeNode[] =>
  oscillators.map((oscillator) => oscillator.targets[0]?.targets[0] ?? new FakeNode());

/** Recording is instant here: every step is an already resolved promise. */
const recorded = () => new Promise((resolve) => setTimeout(resolve));

const createEngine = (): { engine: AudioEngine; context: FakeAudioContext } => {
  const engine = AudioEngine.create();
  const context = FakeAudioContext.last;
  if (!engine || !context) throw new Error("no audio engine");
  return { engine, context };
};

beforeEach(() => {
  FakeOfflineAudioContext.made = [];
  FakeOfflineAudioContext.fails = false;
  vi.stubGlobal("AudioContext", FakeAudioContext);
  vi.stubGlobal("OfflineAudioContext", FakeOfflineAudioContext);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("audio engine", () => {
  it("records the bells first and the lullaby last, each with room for its reverb", async () => {
    createEngine();
    await recorded();
    const bell = Math.ceil((FIGURE_BELL.duration + CHAIN.reverbSeconds) * 100);
    const lullaby = Math.ceil((LULLABY_SECONDS + CHAIN.reverbSeconds) * 100);
    expect(FakeOfflineAudioContext.made.map(({ length }) => length)).toEqual([
      bell,
      bell,
      bell,
      lullaby,
    ]);
    FakeOfflineAudioContext.made.forEach((recording) => {
      expect(recording.oscillators.length).toBeGreaterThan(0);
      expect(volumesOf(recording.oscillators).every(throughReverb)).toBe(true);
    });
  });

  it("plays a bell live, through the reverb, until its recording is ready", () => {
    const { engine, context } = createEngine();
    engine.figureBell(1);
    expect(context.oscillators).toHaveLength(BELL_PARTIALS.length);
    expect(volumesOf(context.oscillators).every(throughReverb)).toBe(true);
    expect(context.sources).toHaveLength(0);
  });

  it("then plays the recording, straight to the speakers: the reverb is in it", async () => {
    const { engine, context } = createEngine();
    await recorded();
    engine.figureBell(2);
    expect(context.oscillators).toHaveLength(0);
    const [source] = context.sources;
    expect(source?.buffer).toBe(FakeOfflineAudioContext.made[1]?.recording);
    expect(source?.start).toHaveBeenCalled();
    expect(source?.targets[0]?.targets).toEqual([context.destination]);
  });

  it("plays live when recording fails, or the browser cannot record", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    FakeOfflineAudioContext.fails = true;
    const failing = createEngine();
    await recorded();
    failing.engine.figureBell(1);
    expect(failing.context.oscillators).toHaveLength(BELL_PARTIALS.length);
    expect(warn).toHaveBeenCalled();

    vi.stubGlobal("OfflineAudioContext", undefined);
    const older = createEngine();
    await recorded();
    older.engine.lullaby();
    expect(older.context.oscillators.length).toBeGreaterThan(0);
  });

  it("fades out every sound that still plays, but not the ones after", async () => {
    const { engine, context } = createEngine();
    await recorded();
    engine.figureBell(1);
    engine.lullaby();
    engine.silence();
    engine.figureBell(2);
    const [bell, lullaby, next] = context.sources.map((source) => source.targets[0] as FakeGain);
    expect(bell?.gain.linearRampToValueAtTime).toHaveBeenCalledWith(0, 10 + FADE_OUT);
    expect(lullaby?.gain.linearRampToValueAtTime).toHaveBeenCalledWith(0, 10 + FADE_OUT);
    expect(next?.gain.linearRampToValueAtTime).not.toHaveBeenCalled();
  });

  it("silences everything at once when it suspends: nothing may go on in the next scene", () => {
    const { engine, context } = createEngine();
    engine.figureBell(3);
    engine.lullaby();
    const volumes = [...new Set(volumesOf(context.oscillators))] as FakeGain[];
    expect(volumes).toHaveLength(2);
    engine.suspend();
    volumes.forEach(({ gain }) => {
      expect(gain.linearRampToValueAtTime).toHaveBeenCalledWith(0, 10);
    });
    expect(context.suspend).toHaveBeenCalled();
  });
});
