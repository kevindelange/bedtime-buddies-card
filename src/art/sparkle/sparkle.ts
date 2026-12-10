import { svg, type SVGTemplateResult } from "lit";

import { round } from "../../utils/numbers";
import type { Point } from "../layout";

/** `size` is half the width; centred on 0,0. */
export const sparklePath = (size: number): string => {
  // How close to the centre the sides curve in.
  const pinch = round(size * 0.22, 2);
  return `M0 ${-size} Q${pinch} ${-pinch} ${size} 0 Q${pinch} ${pinch} 0 ${size}`
    + ` Q${-pinch} ${pinch} ${-size} 0 Q${-pinch} ${-pinch} 0 ${-size}Z`;
};

const MISS = sparklePath(8);

/** A tap next to a figure. */
export const renderMiss = ({ x, y }: Point): SVGTemplateResult => svg`
  <g transform="translate(${x} ${y})"><path class="miss" d=${MISS} fill="#fff6d0"></path></g>
`;
