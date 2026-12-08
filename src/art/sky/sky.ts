import { svg, type SVGTemplateResult } from "lit";

import type { Point } from "../layout";
import { mulberry32 } from "./random";

export interface SkyDot {
  x: number;
  y: number;
  r: number;
  duration: number;
  delay: number;
}

export interface SkySparkle {
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
}

const round = (value: number): number => Math.round(value * 100) / 100;

export const skyData = (seed = 7): { dots: SkyDot[]; sparkles: SkySparkle[] } => {
  const random = mulberry32(seed);
  const twinkle = (): { duration: number; delay: number } => {
    const duration = 2.5 + random() * 3;
    return { duration: round(duration), delay: round(-random() * duration) };
  };
  const dots = Array.from({ length: 80 }, () => ({
    x: round(random() * 400),
    y: round(random() * 600),
    r: round(0.6 + random() * 1.4),
    ...twinkle(),
  }));
  const sparkles = Array.from({ length: 9 }, () => ({
    x: round(20 + random() * 360),
    y: round(20 + random() * 440),
    size: round(4 + random() * 4),
    ...twinkle(),
  }));
  return { dots, sparkles };
};

const SKY = skyData();

/** `size` is half the width; centred on 0,0. */
export const sparklePath = (s: number): string => {
  const k = round(s * 0.22);
  return `M0 ${-s} Q${k} ${-k} ${s} 0 Q${k} ${k} 0 ${s} Q${-k} ${k} ${-s} 0 Q${-k} ${-k} 0 ${-s}Z`;
};

export const sky: SVGTemplateResult = svg`
  ${SKY.dots.map(
    (dot) => svg`<circle class="twinkle" cx=${dot.x} cy=${dot.y} r=${dot.r} fill="#fff"
      style="--d:${dot.duration}s;--delay:${dot.delay}s"></circle>`,
  )}
  ${SKY.sparkles.map(
    (
      sp,
    ) => svg`<path class="twinkle" transform="translate(${sp.x} ${sp.y})" d=${sparklePath(sp.size)}
      fill="#fff6d0" style="--d:${sp.duration}s;--delay:${sp.delay}s"></path>`,
  )}
`;

const MISS = sparklePath(8);

/** A tap next to a star. */
export const renderMiss = ({ x, y }: Point): SVGTemplateResult => svg`
  <g transform="translate(${x} ${y})"><path class="miss" d=${MISS} fill="#fff6d0"></path></g>
`;
