/** `count` numbers, from `from` on, `step` apart. */
export const range = (from: number, step: number, count: number): number[] =>
  Array.from({ length: count }, (_, i) => from + i * step);

/** Rounded to `decimals`, to keep generated paths short. */
export const round = (value: number, decimals = 1): number => {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
};
