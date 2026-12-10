import { html, nothing, type SVGTemplateResult, type TemplateResult } from "lit";

import type { FigureLook } from "../art/figure";
import { VIEWBOX_ATTRIBUTE } from "../art/layout";
import type { SceneProgress, SceneTheme } from "../themes/theme";

export interface DrawingOptions {
  progress: SceneProgress;
  look: (index: number) => FigureLook;
  /** 1-based, when the figure was tapped. */
  order?: (index: number) => number | undefined;
  /** Drawn last in the foreground, such as the end text. */
  extra?: SVGTemplateResult | typeof nothing;
}

/** A theme's whole drawing, in the scene and in the theme picker alike. */
export const renderDrawing = (
  theme: SceneTheme,
  { progress, look, order = () => undefined, extra = nothing }: DrawingOptions,
): TemplateResult => html`
  ${theme.renderBackdrop(progress)}
  <svg class="fg" viewBox=${VIEWBOX_ATTRIBUTE} preserveAspectRatio="xMidYMid meet"
    aria-hidden="true">
    <defs>${theme.defs}</defs>
    ${theme.scenery}
    ${theme.figures.map((figure, index) => figure.render(look(index), order(index)))}
    ${theme.front}
    ${extra}
  </svg>
`;
