import { css, html, LitElement, type TemplateResult } from "lit";

import type { BedtimeBuddiesCardConfig } from "../config/types";
import { themeList } from "../config/validate";
import { createLocalize, defaultEndTexts, hassLanguage, type LocalizeFunc } from "../localize/localize";
import type { HomeAssistant } from "../types/ha";
import { defineOnce } from "../utils/define";
import { configToFormData, type EditorFormData, formDataToConfig } from "./form-data";
import { buildSchema, fieldHelper, fieldLabel, type SchemaItem } from "./schema";

export const EDITOR_TAG = "bedtime-buddies-card-editor";

/**
 * Not `getConfigForm`: ha-form cannot address list items (`actions`), and its labels
 * can only use Home Assistant's own translations.
 */
export class BedtimeBuddiesCardEditor extends LitElement {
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
  private _config: BedtimeBuddiesCardConfig | undefined;

  setConfig(config: BedtimeBuddiesCardConfig): void {
    this._config = config;
  }

  private localize: LocalizeFunc = createLocalize(undefined);

  /** Once per render, not per field: the labels and the defaults follow the first theme. */
  protected override willUpdate(): void {
    this.localize = createLocalize(hassLanguage(this.hass), themeList(this._config?.themes)[0]);
  }

  private readonly computeLabel = (item: SchemaItem): string => fieldLabel(this.localize, item);

  private readonly computeHelper = (item: SchemaItem): string | undefined =>
    fieldHelper(this.localize, item);

  private readonly valueChanged = (event: CustomEvent<{ value: EditorFormData }>): void => {
    event.stopPropagation();
    if (!this._config) return;
    const defaults = defaultEndTexts(this.localize);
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
        .data=${configToFormData(this._config, defaultEndTexts(localize))}
        .schema=${buildSchema(localize, this._config)}
        .computeLabel=${this.computeLabel}
        .computeHelper=${this.computeHelper}
        @value-changed=${this.valueChanged}
      ></ha-form>
    `;
  }
}

defineOnce(EDITOR_TAG, BedtimeBuddiesCardEditor);

declare global {
  interface HTMLElementTagNameMap {
    "bedtime-buddies-card-editor": BedtimeBuddiesCardEditor;
  }
}
