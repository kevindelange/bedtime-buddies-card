/** Seeded, so the sky looks the same every time. */
export const mulberry32 = (seed: number): (() => number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    const t1 = Math.imul(a ^ (a >>> 15), a | 1);
    const t2 = t1 ^ (t1 + Math.imul(t1 ^ (t1 >>> 7), t1 | 61));
    return ((t2 ^ (t2 >>> 14)) >>> 0) / 2 ** 32;
  };
};
