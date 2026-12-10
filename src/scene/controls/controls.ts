import { html, type TemplateResult } from "lit";
import { when } from "lit/directives/when.js";

import { backIcon, closeIcon, warningIcon } from "../../art/icons";
import type { LocalizeFunc } from "../../localize/localize";

export interface Failure {
  label: string;
  message: string;
}

export interface ControlsOptions {
  localize: LocalizeFunc;
  failures: readonly Failure[];
  panelOpen: boolean;
  onTogglePanel: () => void;
  onClose: () => void;
  /** Back to the choice of theme; without it, there is no back button. */
  onBack?: (() => void) | undefined;
}

/**
 * For parents: the close button, a warning sign with an explanation when an action failed, and,
 * with more than one theme, a way back to the choice.
 */
export const renderControls = ({
  localize,
  failures,
  panelOpen,
  onTogglePanel,
  onClose,
  onBack,
}: ControlsOptions): TemplateResult => {
  const failed = failures.length > 0;
  return html`
    ${when(onBack, (back) => html`
      <div class="controls start">
        <button class="back" aria-label=${localize("scene.back")} @click=${back}>${backIcon}</button>
      </div>
    `)}
    <div class="controls end">
      ${when(failed, () => html`
        <button
          class="warning"
          aria-label=${localize("scene.warning_button")}
          aria-expanded=${panelOpen ? "true" : "false"}
          @click=${onTogglePanel}
        >
          ${warningIcon}
        </button>
      `)}
      <button class="close" aria-label=${localize("scene.close")} @click=${onClose}>
        ${closeIcon}
      </button>
    </div>
    ${when(failed && panelOpen, () => html`
      <div class="panel" role="status">
        <strong>${localize("scene.warning_title")}</strong>
        ${localize("scene.warning_text")}
        <ul>
          ${failures.map(({ label, message }) => html`<li>${label}: ${message}</li>`)}
        </ul>
      </div>
    `)}
  `;
};
