import { svg, type SVGTemplateResult } from "lit";

import { sparklePath } from "../../../art/sparkle/sparkle";
import { round } from "../../../utils/numbers";
import { mulberry32 } from "../../../utils/random";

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

const toHundredths = (value: number): number => round(value, 2);

export const skyData = (seed = 7): { dots: SkyDot[]; sparkles: SkySparkle[] } => {
  const random = mulberry32(seed);
  const twinkle = (): { duration: number; delay: number } => {
    const duration = 2.5 + random() * 3;
    return { duration: toHundredths(duration), delay: toHundredths(-random() * duration) };
  };
  const dots = Array.from({ length: 80 }, () => ({
    x: toHundredths(random() * 400),
    y: toHundredths(random() * 600),
    r: toHundredths(0.6 + random() * 1.4),
    ...twinkle(),
  }));
  const sparkles = Array.from({ length: 9 }, () => ({
    x: toHundredths(20 + random() * 360),
    y: toHundredths(20 + random() * 440),
    size: toHundredths(4 + random() * 4),
    ...twinkle(),
  }));
  return { dots, sparkles };
};

const SKY = skyData();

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
