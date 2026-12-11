import { CHAIN } from "./music";

/** Stereo noise that fades out with a cubic curve: what the reverb sounds like. */
export const impulseResponse = (context: BaseAudioContext): AudioBuffer => {
  const length = Math.floor(context.sampleRate * CHAIN.reverbSeconds);
  const buffer = context.createBuffer(2, length, context.sampleRate);
  const noise = (): Float32Array<ArrayBuffer> =>
    Float32Array.from({ length }, (_, sample) =>
      (Math.random() * 2 - 1) * (1 - sample / length) ** 3);
  [0, 1].forEach((channel) => {
    buffer.copyToChannel(noise(), channel);
  });
  return buffer;
};

/**
 * Every sound's way out: a master volume and a lowpass, then to the speakers both as it is and
 * through the reverb. Returns where sounds go in.
 */
export const createChain = (context: BaseAudioContext, impulse: AudioBuffer): AudioNode => {
  const master = context.createGain();
  master.gain.value = CHAIN.masterGain;

  const lowpass = context.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.value = CHAIN.lowpassHz;
  lowpass.Q.value = CHAIN.lowpassQ;

  const dry = context.createGain();
  dry.gain.value = CHAIN.dryGain;

  const reverb = context.createConvolver();
  reverb.buffer = impulse;
  const wet = context.createGain();
  wet.gain.value = CHAIN.wetGain;

  master.connect(lowpass);
  lowpass.connect(dry).connect(context.destination);
  lowpass.connect(reverb).connect(wet).connect(context.destination);
  return master;
};
