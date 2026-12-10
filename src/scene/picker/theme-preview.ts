import { adoptStyles, css, html, LitElement, type PropertyValues, type TemplateResult } from "lit";

import { VIEWBOX_ATTRIBUTE } from "../../art/layout";
import type { SceneTheme } from "../../themes/theme";
import { defineOnce } from "../../utils/define";

export const PREVIEW_TAG = "bedtime-theme-preview";

const previewStyles = css`
  :host {
    position: relative;
    display: block;
    overflow: hidden;
    pointer-events: none;
    container-type: size;
  }
  /* Themes colour the dialog behind their drawing; here this stands in for it. */
  .dialog {
    position: absolute;
    inset: 0;
  }
  .fg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
`;

/**
 * A theme as it looks when the ritual starts, for a parent to choose from. An element of its own
 * (not a template) so every preview has its own shadow root: themes share class names such as
 * `.twinkle` or `.dusk`, and their styles must not meet.
 */
export class ThemePreview extends LitElement {
  static override properties = { theme: { attribute: false } };

  theme: SceneTheme | undefined;

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("theme")) {
      adoptStyles(this.renderRoot as ShadowRoot, ThemePreview.finalizeStyles([
        previewStyles,
        this.theme?.styles ?? [],
      ]));
    }
  }

  protected override render(): TemplateResult | null {
    const theme = this.theme;
    if (!theme) return null;
    return html`
      <div class="dialog">
        ${theme.renderBackdrop({ done: 0, phase: "ritual" })}
        <svg class="fg" viewBox=${VIEWBOX_ATTRIBUTE} preserveAspectRatio="xMidYMid meet">
          <defs>${theme.defs}</defs>
          ${theme.scenery}
          ${theme.figures.map((_, i) => theme.renderFigure(i, "waiting", undefined))}
          ${theme.front}
        </svg>
        ${theme.overlay}
      </div>
    `;
  }
}

defineOnce(PREVIEW_TAG, ThemePreview);

declare global {
  interface HTMLElementTagNameMap {
    "bedtime-theme-preview": ThemePreview;
  }
}
