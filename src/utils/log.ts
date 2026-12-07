const PREFIX = "[bedtime-stars-card]";

export const warn = (...details: unknown[]): void => {
  console.warn(PREFIX, ...details);
};
