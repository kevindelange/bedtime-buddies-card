import { svg, type SVGTemplateResult } from "lit";

import { round } from "../../utils/numbers";
import type { Point } from "../layout";

/** `size` is half the width; centred on 0,0. */
export const sparklePath = (s: number): string => {
  const k = round(s * 0.22, 2);
  return `M0 ${-s} Q${k} ${-k} ${s} 0 Q${k} ${k} 0 ${s} Q${-k} ${k} ${-s} 0 Q${-k} ${-k} 0 ${-s}Z`;
};

const MISS = sparklePath(8);

/** A tap next to a figure. */
export const renderMiss = ({ x, y }: Point): SVGTemplateResult => svg`
  <g transform="translate(${x} ${y})"><path class="miss" d=${MISS} fill="#fff6d0"></path></g>
`;
