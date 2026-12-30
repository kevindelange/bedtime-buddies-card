import type { CSSResultGroup, SVGTemplateResult, TemplateResult } from "lit";

import type { Figure } from "../art/figure";
import type { ThemeName } from "../config/defaults";
import type { Phase } from "../ritual/timeline";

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
 * Everything below the backdrop is drawn in <svg>s over it (viewBox 400 × 760, `meet`).
 */
export interface SceneTheme {
  /** Its own texts are under `themes.<id>` in the language files (see createLocalize). */
  id: ThemeName;
  /** Always three. */
  figures: readonly Figure[];
  /** Baselines of the two end lines, in viewBox units. */
  goodnight: { text: number; subtext: number };
  styles: CSSResultGroup;
  /** Behind the foreground <svg>, filling the screen. */
  renderBackdrop: (progress: SceneProgress) => TemplateResult;
  defs: SVGTemplateResult;
  /** Behind the figures, in an <svg> of its own: what moves at the end, such as the moon. */
  scenery: SVGTemplateResult;
  /** In front of the figures, behind the end text. */
  front?: SVGTemplateResult;
}
