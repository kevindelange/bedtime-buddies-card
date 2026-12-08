import type { CSSResultGroup, nothing, SVGTemplateResult, TemplateResult } from "lit";

import type { Point } from "../art/layout";
import type { ThemeName } from "../config/defaults";
import type { Phase } from "../scene/scene-state";

/** Before its tap, after it, and once the scene has settled at the end. */
export type FigureLook = "waiting" | "done" | "settled";

export interface SceneProgress {
  /** How many figures are done: 0 to 3. */
  done: number;
  phase: Phase;
}

/**
 * What a theme draws. The scene does the rest: the dialog, touch, the timeline, sound, the end
 * text and the controls. Its dialog has the classes `ending`, `settled` and `night` as the
 * ending goes on (see TIMELINE), for the theme's styles.
 *
 * Everything below the backdrop is inside the foreground <svg> (viewBox 400 × 760, `meet`).
 */
export interface SceneTheme {
  /** Its own texts are under `themes.<id>` in the language files (see createLocalize). */
  id: ThemeName;
  /** Per figure, in viewBox units; a touch within HIT_RADIUS counts. */
  figures: readonly Point[];
  /** Baselines of the two end lines, in viewBox units. */
  goodnight: { text: number; subtext: number };
  styles: CSSResultGroup;
  /** Behind the foreground <svg>, filling the screen. */
  renderBackdrop: (progress: SceneProgress) => TemplateResult;
  defs: SVGTemplateResult;
  /** Behind the figures. */
  scenery: SVGTemplateResult;
  /** `order`: 1-based, when this figure was tapped. */
  renderFigure: (index: number, look: FigureLook, order: number | undefined) => SVGTemplateResult;
  /** In front of the figures, behind the end text. */
  front: SVGTemplateResult | typeof nothing;
  /**
   * In front of everything but the controls, in screen space instead of the viewBox: for what
   * belongs at the edges of the screen, whatever its shape. Touches pass through it.
   */
  overlay: TemplateResult | typeof nothing;
  /** The three little figures on the dashboard card and its choice button, 64 × 30. */
  icon: SVGTemplateResult;
  /** CSS background of the dashboard card and of its choice button. */
  swatch: string;
}
