import { svg, type SVGTemplateResult } from "lit";

import { type SkyStar, skyStars } from "../../../art/landscape/landscape";
import { sparklePath } from "../../../art/sparkle/sparkle";
import { round } from "../../../utils/numbers";
import { mulberry32 } from "../../../utils/random";

/** x, y, size, and as in SkyStar: seconds per twinkle and where it starts. */
export type SkySparkle = readonly [number, number, number, number, number];

const toHundredths = (value: number): number => round(value, 2);

/** Seeded, so the sky is the same every night. */
export const skyData = (seed = 7): { dots: SkyStar[]; sparkles: SkySparkle[] } => {
  const random = mulberry32(seed);
  const twinkle = (): [number, number] => {
    const duration = 2.5 + random() * 3;
    return [toHundredths(duration), toHundredths(-random() * duration)];
  };
  const dots = Array.from({ length: 80 }, (): SkyStar => [
    toHundredths(random() * 400),
    toHundredths(random() * 600),
    toHundredths(0.6 + random() * 1.4),
    ...twinkle(),
  ]);
  const sparkles = Array.from({ length: 9 }, (): SkySparkle => [
    toHundredths(20 + random() * 360),
    toHundredths(20 + random() * 440),
    toHundredths(4 + random() * 4),
    ...twinkle(),
  ]);
  return { dots, sparkles };
};

const SKY = skyData();

export const sky: SVGTemplateResult = svg`
  ${skyStars(SKY.dots)}
  ${SKY.sparkles.map(([x, y, size, duration, delay]) => svg`<path class="twinkle"
    transform="translate(${x} ${y})" d=${sparklePath(size)} fill="#fff6d0"
    style="--d:${duration}s;--delay:${delay}s"></path>`)}
`;
