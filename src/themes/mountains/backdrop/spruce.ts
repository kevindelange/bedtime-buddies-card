import { svg, type SVGTemplateResult } from "lit";

import type { Point } from "../../../art/layout";
import { round } from "../../../utils/numbers";
import { mulberry32 } from "../../../utils/random";

const at = ({ x, y }: Point): string => `${round(x)} ${round(y)}`;

export interface Spruce {
  /** The foot of the trunk. */
  x: number;
  base: number;
  height: number;
  /** Half the width of the lowest branches, as a share of the height. */
  spread: number;
  seed: number;
}

interface Branch {
  bend: Point;
  tip: Point;
  /** Where the next branch down starts. */
  inner: Point;
}

/**
 * A spruce's outline: a narrow crown of many short, drooping branches, each side its own, and a
 * bit of trunk below. Seeded, so the same tree is drawn every time.
 */
export const spruce = ({ x, base, height, spread, seed }: Spruce): string => {
  const random = mulberry32(seed);
  const tiers = Math.max(4, Math.round(height / 24));
  const crown = height * 0.95;
  const top = { x, y: base - height };
  const trunk = Math.max(0.8, height * 0.018);
  const foot = top.y + crown;
  // Uneven gaps between the branches, as in a real tree.
  const gaps = Array.from({ length: tiers }, () => 0.6 + random() * 0.8);
  const total = gaps.reduce((sum, gap) => sum + gap, 0);
  const levels = gaps
    .map((_, index) => gaps.slice(0, index + 1).reduce((sum, gap) => sum + gap, 0) / total);

  const branches = (sign: number): Branch[] => {
    const shapes = levels.map((level) => ({
      length: height * spread * level ** 0.9 * (random() < 0.15 ? 0.7 : 0.85 + random() * 0.35),
      inner: 0.3 + random() * 0.2,
    }));
    return shapes.map(({ inner }, index) => {
      const y = top.y + (levels[index] ?? 1) * crown;
      const step = (gaps[index] ?? 1) / total * crown;
      // Some branches reach out further than others, but none is shorter than one above it: a
      // spruce only widens towards the ground.
      const half = sign * Math.max(...shapes.slice(0, index + 1).map(({ length }) => length));
      return {
        bend: { x: x + half * 0.55, y: y - step * 0.9 },
        tip: { x: x + half, y: y + step * 0.1 },
        inner: { x: x + half * inner, y: y - step * 0.15 },
      };
    });
  };

  const left = branches(-1).map(({ bend, tip, inner }) => `Q${at(bend)} ${at(tip)}L${at(inner)}`);
  // Walked from the bottom up, so the outline goes round the tree.
  const right = branches(1).map(({ bend, tip }, index, all) =>
    `L${at(tip)}Q${at(bend)} ${at(all[index - 1]?.inner ?? top)}`).reverse();

  return `M${at(top)}${left.join("")}L${at({ x: x - trunk, y: foot })}V${base}`
    + `H${round(x + trunk)}V${round(foot)}${right.join("")}Z`;
};

/** A spruce seeded by where it stands, so every tree differs but stays the same. */
export const renderSpruce = (
  x: number,
  base: number,
  height: number,
  spread: number,
): SVGTemplateResult =>
  svg`<path d=${spruce({ x, base, height, spread, seed: Math.round(Math.abs(x * 13 + height)) })}>
  </path>`;
