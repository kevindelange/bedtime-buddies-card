import { html, svg, type SVGTemplateResult, type TemplateResult } from "lit";
import { when } from "lit/directives/when.js";

import type { FigureLook } from "../art/figure";
import { VIEWBOX_ATTRIBUTE } from "../art/layout";
import type { SceneProgress, SceneTheme } from "../themes/theme";

export interface DrawingOptions {
  progress: SceneProgress;
  look: (index: number) => FigureLook;
  /** 1-based, when the figure was tapped. */
  order?: (index: number) => number | undefined;
  /** On top of everything, such as the end text. */
  extra?: SVGTemplateResult;
}

const layer = (className: string, content: SVGTemplateResult): TemplateResult => html`
  <svg class="foreground ${className}" viewBox=${VIEWBOX_ATTRIBUTE}
    preserveAspectRatio="xMidYMid meet" aria-hidden="true">${content}</svg>
`;

/**
 * A theme's whole drawing, in the scene and in the theme picker alike. Over the backdrop come
 * three <svg>s in the same units: what moves at the end (the moon, the end text) each in a layer
 * of its own, so it does not make the browser draw the figures again with every frame.
 */
export const renderDrawing = (
  theme: SceneTheme,
  { progress, look, order = () => undefined, extra }: DrawingOptions,
): TemplateResult => html`
  ${theme.renderBackdrop(progress)}
  ${layer("scenery-layer", svg`<defs>${theme.defs}</defs>${theme.scenery}`)}
  ${layer("figures-layer", svg`
    ${theme.figures.map((figure, index) => figure.render(look(index), order(index)))}
    ${theme.front}
  `)}
  ${when(extra, (content) => layer("extra-layer", content))}
`;
