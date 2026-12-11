const PREFIX = "[bedtime-buddies-card]";

export const warn = (...details: unknown[]): void => {
  console.warn(PREFIX, ...details);
};
