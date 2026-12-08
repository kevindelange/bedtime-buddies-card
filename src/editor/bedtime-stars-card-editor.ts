import { css, html, LitElement, type TemplateResult } from "lit";

import type { BedtimeStarsCardConfig } from "../config/types";
import { createLocalize, defaultEndTexts, hassLanguage, type LocalizeFunc } from "../localize/localize";
import { starsTheme } from "../themes/stars/stars-theme";
import type { HomeAssistant } from "../types/ha";
import { defineOnce } from "../utils/define";
import { configToFormData, type EditorFormData, formDataToConfig } from "./form-data";
import { buildSchema, fieldHelper, fieldLabel, type SchemaItem } from "./schema";

export const EDITOR_TAG = "bedtime-stars-card-editor";

/**
 * Not `getConfigForm`: ha-form cannot address list items (`star_actions`), and its labels
 * can only use Home Assistant's own translations.
 */
export class BedtimeStarsCardEditor extends LitElement {
  // Inline (the default for custom elements), the form gets line spacing below it.
  static override styles = css`
    :host {
      display: block;
    }
  `;

  static override properties = {
    hass: { attribute: false },
    _config: { state: true },
  };

  hass: HomeAssistant | undefined;
  private _config: BedtimeStarsCardConfig | undefined;

  setConfig(config: BedtimeStarsCardConfig): void {
    this._config = config;
  }

  private get localize(): LocalizeFunc {
    return createLocalize(hassLanguage(this.hass));
  }

  private readonly computeLabel = (item: SchemaItem): string => fieldLabel(this.localize, item);

  private readonly computeHelper = (item: SchemaItem): string | undefined =>
    fieldHelper(this.localize, item);

  private readonly valueChanged = (event: CustomEvent<{ value: EditorFormData }>): void => {
    event.stopPropagation();
    if (!this._config) return;
    const defaults = defaultEndTexts(this.localize, starsTheme.watchingKey);
    const config = formDataToConfig(this._config, event.detail.value, defaults);
    this._config = config;
    this.dispatchEvent(
      new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }),
    );
  };

  protected override render(): TemplateResult | null {
    if (!this._config) return null;
    const localize = this.localize;
    return html`
      <ha-form
        .hass=${this.hass}
        .data=${configToFormData(this._config, defaultEndTexts(localize, starsTheme.watchingKey))}
        .schema=${buildSchema(localize, this._config)}
        .computeLabel=${this.computeLabel}
        .computeHelper=${this.computeHelper}
        @value-changed=${this.valueChanged}
      ></ha-form>
    `;
  }
}

defineOnce(EDITOR_TAG, BedtimeStarsCardEditor);

declare global {
  interface HTMLElementTagNameMap {
    "bedtime-stars-card-editor": BedtimeStarsCardEditor;
  }
}
