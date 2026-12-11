/**
 * Seeded, so the sky looks the same every time. The mulberry32 algorithm as published, which
 * mixes bits rather than meaning anything, hence the short names inside.
 */
export const mulberry32 = (seed: number): (() => number) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    const t1 = Math.imul(state ^ (state >>> 15), state | 1);
    const t2 = t1 ^ (t1 + Math.imul(t1 ^ (t1 >>> 7), t1 | 61));
    return ((t2 ^ (t2 >>> 14)) >>> 0) / 2 ** 32;
  };
};
