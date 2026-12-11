import { svg, type SVGTemplateResult } from "lit";

import { across, LEFT, WIDTH } from "../../../art/landscape/landscape";
import { range, round, toRadians } from "../../../utils/numbers";
import { mulberry32 } from "../../../utils/random";

/**
 * A pointed leaf from (x, y) as path data; `degrees` is the way it points (0 is right, 90 down).
 * Every leaf runs the same way round, so overlapping leaves in one path stay filled.
 */
export const leaf = (
  x: number,
  y: number,
  degrees: number,
  length: number,
  width: number,
): string => {
  const cos = Math.cos(toRadians(degrees));
  const sin = Math.sin(toRadians(degrees));
  /** A point `along` the leaf from its foot, and `aside` from its middle. */
  const at = (along: number, aside: number) =>
    `${round(x + along * cos - aside * sin)} ${round(y + along * sin + aside * cos)}`;
  const half = width / 2;
  return `M${at(0, 0)}C${at(length * 0.25, half)} ${at(length * 0.7, half)} ${at(length, 0)}`
    + `C${at(length * 0.7, -half)} ${at(length * 0.25, -half)} ${at(0, 0)}Z`;
};

/** Nine leaves around a dense core, pointing between `from` and `to` degrees, as path data. */
export const cluster = (
  cx: number,
  cy: number,
  radius: number,
  random: () => number,
  [from, to]: readonly [number, number],
): string => {
  const core = `M${round(cx - radius * 0.5)} ${round(cy)}`
    + `a${round(radius * 0.5)} ${round(radius * 0.4)} 0 1 0 ${round(radius)} 0`
    + `a${round(radius * 0.5)} ${round(radius * 0.4)} 0 1 0 ${round(-radius)} 0Z`;
  const leaves = range(0, 1, 9).map(() => {
    const degrees = from + random() * (to - from);
    const length = radius * (0.7 + random() * 0.5);
    const footX = cx + Math.cos(toRadians(degrees)) * radius * 0.2;
    const footY = cy + Math.sin(toRadians(degrees)) * radius * 0.2;
    return leaf(footX, footY, degrees, length, length * 0.42);
  });
  return core + leaves.join("");
};

const UPWARD = [190, 350] as const;

export interface Bushes {
  seed: number;
  /** Where the tops roll along, in viewBox units; solid below it. */
  line: number;
  size: number;
  fill: string;
  /** The tops, where the last light catches them. */
  rim: string;
}

/**
 * A row of undergrowth: leafy clusters along a rolling line. Drawn twice, the lighter copy a
 * little higher, so only the tops catch the light. One path each, however many leaves.
 */
export const bushes = ({ seed, line, size, fill, rim }: Bushes): SVGTemplateResult => {
  const random = mulberry32(seed);
  const top = (x: number) => line + Math.sin(x / 70 + seed) * 12 + Math.sin(x / 27) * 5;
  const clusters = across(size * 0.75).map((x) => {
    const radius = size * (0.55 + random() * 0.7);
    const cx = x + random() * size * 0.4;
    const cy = top(cx) - radius * 0.15 + (random() - 0.5) * size * 0.4;
    return cluster(cx, cy, radius, random, UPWARD);
  }).join("");
  // Right to left, the same way round as the leaves: the other way, overlaps would be holes.
  const tops = across(10).reverse().map((x) => `L${x} ${round(top(x) - size * 0.1)}`).join("");
  const outline = `${clusters}M${LEFT + WIDTH} 1400${tops}L${LEFT} 1400Z`;
  return svg`
    <path d=${outline} fill=${rim} transform="translate(0 -3)"></path>
    <path d=${outline} fill=${fill}></path>
  `;
};
