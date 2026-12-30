import { adoptStyles, css, html, LitElement, type PropertyValues, type TemplateResult } from "lit";

import type { SceneTheme } from "../../themes/theme";
import { defineOnce } from "../../utils/define";
import { renderDrawing } from "../drawing";

export const PREVIEW_TAG = "bedtime-buddies-theme-preview";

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
  .foreground {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  /*
   * Standing still. Moving, three whole scenes at once were hundreds of layers for the phone to
   * draw, and on a phone a buddy now and then went missing for a while.
   */
  * {
    animation: none !important;
    transition: none !important;
    will-change: auto !important;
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
        ${renderDrawing(theme, { progress: { done: 0, phase: "ritual" }, look: () => "waiting" })}
      </div>
    `;
  }
}

defineOnce(PREVIEW_TAG, ThemePreview);

declare global {
  interface HTMLElementTagNameMap {
    "bedtime-buddies-theme-preview": ThemePreview;
  }
}
