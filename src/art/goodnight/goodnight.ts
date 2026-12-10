import { svg, type SVGTemplateResult } from "lit";
import { when } from "lit/directives/when.js";

import { VIEWBOX } from "../layout";

interface LineStyle {
  maxWidth: number;
  fontSize: number;
  /** Average character width per font unit. */
  charWidth: number;
  weight: number;
}

/** Units of the 400 units wide drawing. */
const TEXT: LineStyle = { maxWidth: 360, fontSize: 30, charWidth: 0.56, weight: 700 };
const SUBTEXT: LineStyle = { maxWidth: 370, fontSize: 17, charWidth: 0.52, weight: 600 };

/** Long texts shrink, so they always fit. */
export const fitFontSize = (text: string, { maxWidth, fontSize, charWidth }: LineStyle): number =>
  Math.min(fontSize, Math.floor(maxWidth / Math.max(1, text.length * charWidth)));

const line = (
  text: string,
  y: number,
  style: LineStyle,
  className: string,
): SVGTemplateResult => svg`
  <text class=${className} x=${VIEWBOX.width / 2} y=${y} text-anchor="middle" fill="#fff6d5"
    font-size=${fitFontSize(text, style)} font-weight=${style.weight}>${text}</text>
`;

/** Centred; `baselines` in viewBox units. An empty line is left out. */
export const renderGoodnight = (
  text: string,
  subtext: string,
  baselines: { text: number; subtext: number },
): SVGTemplateResult => svg`
  ${when(text, () => line(text, baselines.text, TEXT, "goodnight"))}
  ${when(subtext, () => line(subtext, baselines.subtext, SUBTEXT, "goodnight goodnight-sub"))}
`;
