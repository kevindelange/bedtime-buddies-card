import { svg, type SVGTemplateResult } from "lit";

import { LEFT, WIDTH } from "../../../art/landscape/landscape";
import { range, round } from "../../../utils/numbers";
import { mulberry32 } from "../../../utils/random";

/**
 * A pointed leaf from (x, y) as path data; `deg` is the way it points (0 is right, 90 down).
 * Every leaf runs the same way round, so overlapping leaves in one path stay filled.
 */
export const leaf = (x: number, y: number, deg: number, length: number, width: number): string => {
  const a = (deg * Math.PI) / 180;
  const at = (u: number, v: number) =>
    `${round(x + u * Math.cos(a) - v * Math.sin(a))} ${round(y + u * Math.sin(a) + v * Math.cos(a))}`;
  return `M${at(0, 0)}C${at(length * 0.25, width / 2)} ${at(length * 0.7, width / 2)} ${at(length, 0)}`
    + `C${at(length * 0.7, -width / 2)} ${at(length * 0.25, -width / 2)} ${at(0, 0)}Z`;
};

/** Nine leaves around a dense core, pointing between `from` and `to` degrees, as path data. */
export const cluster = (
  cx: number,
  cy: number,
  r: number,
  random: () => number,
  [from, to]: readonly [number, number],
): string => {
  const core = `M${round(cx - r * 0.5)} ${round(cy)}`
    + `a${round(r * 0.5)} ${round(r * 0.4)} 0 1 0 ${round(r)} 0`
    + `a${round(r * 0.5)} ${round(r * 0.4)} 0 1 0 ${round(-r)} 0Z`;
  const leaves = range(0, 1, 9).map(() => {
    const deg = from + random() * (to - from);
    const length = r * (0.7 + random() * 0.5);
    const a = (deg * Math.PI) / 180;
    return leaf(cx + Math.cos(a) * r * 0.2, cy + Math.sin(a) * r * 0.2, deg, length, length * 0.42);
  });
  return core + leaves.join("");
};

/** From one side of the widest screen to the other, `step` apart. */
export const across = (step: number): number[] =>
  range(LEFT + 300, step, Math.ceil((WIDTH - 600) / step));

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
    const r = size * (0.55 + random() * 0.7);
    const cx = x + random() * size * 0.4;
    return cluster(cx, top(cx) - r * 0.15 + (random() - 0.5) * size * 0.4, r, random, UPWARD);
  }).join("");
  // Right to left, the same way round as the leaves: the other way, overlaps would be holes.
  const tops = across(10).reverse().map((x) => `L${x} ${round(top(x) - size * 0.1)}`).join("");
  const d = `${clusters}M${LEFT + WIDTH} 1400${tops}L${LEFT} 1400Z`;
  return svg`
    <path d=${d} fill=${rim} transform="translate(0 -3)"></path>
    <path d=${d} fill=${fill}></path>
  `;
};
