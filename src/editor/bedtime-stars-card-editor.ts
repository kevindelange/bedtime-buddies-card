import { css, html, LitElement, type TemplateResult } from "lit";
import { describeAction } from "../actions/perform-action";
import type { BedtimeStarsCardConfig } from "../config/types";
import { createLocalize, defaultEndTexts, hassLanguage, type LocalizeFunc } from "../localize/localize";
import type { ActionConfig, HomeAssistant } from "../types/ha";
import { defineOnce } from "../utils/define";
import {
  configToFormData,
  formDataToConfig,
  type EditorFormData,
  type EndTextDefaults,
} from "./form-data";

export const EDITOR_TAG = "bedtime-stars-card-editor";

const EDITOR_ACTIONS = ["perform-action"] as const;

interface SchemaItem {
  name: string;
  type?: string;
  flatten?: boolean;
  title?: string;
  expanded?: boolean;
  selector?: Record<string, unknown>;
  schema?: SchemaItem[];
}

const actionSelector = { ui_action: { actions: EDITOR_ACTIONS, default_action: "none" } };
const text = { text: {} };
const toggle = { boolean: {} };

/** `flatten`: the fields stay top-level keys of the form data. */
const panel = (title: string, schema: SchemaItem[]): SchemaItem => ({
  name: "",
  type: "expandable",
  flatten: true,
  title,
  schema,
});

const actionPanel = (
  name: string,
  titleKey: string,
  action: ActionConfig | null | undefined,
  title: (key: string) => string,
): SchemaItem =>
  panel(
    action && action.action !== "none"
      ? `${title(titleKey)} · ${describeAction(action)}`
      : title(titleKey),
    [{ name, selector: actionSelector }],
  );

export const buildSchema = (
  title: (key: string) => string,
  config: BedtimeStarsCardConfig,
): SchemaItem[] => [
  panel(title("editor.card_texts"), [
    { name: "title", selector: text },
    { name: "subtitle", selector: text },
  ]),
  panel(title("editor.goodnight"), [
    { name: "child_name", selector: text },
    { name: "goodnight_text", selector: text },
    { name: "goodnight_subtext", selector: text },
  ]),
  actionPanel("star_1", "editor.star_1", config.star_actions?.[0], title),
  actionPanel("star_2", "editor.star_2", config.star_actions?.[1], title),
  actionPanel("star_3", "editor.star_3", config.star_actions?.[2], title),
  actionPanel("on_complete", "editor.on_complete", config.on_complete, title),
  panel(title("editor.feedback"), [
    { name: "sound", selector: toggle },
    { name: "lullaby", selector: toggle },
    { name: "vibration", selector: toggle },
    {
      name: "auto_close",
      selector: {
        number: { min: 0, max: 240, step: 1, mode: "box", unit_of_measurement: "min" },
      },
    },
  ]),
];

const HELPERS: Record<string, string> = {
  goodnight_subtext: "editor.goodnight_helper",
  lullaby: "editor.lullaby_helper",
  vibration: "editor.vibration_helper",
  auto_close: "editor.auto_close_helper",
  star_1: "editor.actions_helper",
};

const LABELS: Record<string, string> = {
  title: "editor.title",
  subtitle: "editor.subtitle",
  child_name: "editor.child_name",
  goodnight_text: "editor.line_1",
  goodnight_subtext: "editor.line_2",
  sound: "editor.sound",
  lullaby: "editor.lullaby",
  vibration: "editor.vibration",
  auto_close: "editor.auto_close",
  star_1: "editor.action",
  star_2: "editor.action",
  star_3: "editor.action",
  on_complete: "editor.action",
};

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

  private get endTextDefaults(): EndTextDefaults {
    return defaultEndTexts(this.localize);
  }

  private get t(): (key: string) => string {
    const localize = this.localize;
    return (key) => localize(key);
  }

  private readonly computeLabel = (item: SchemaItem): string => {
    const key = LABELS[item.name];
    return key ? this.t(key) : item.name;
  };

  private readonly computeHelper = (item: SchemaItem): string | undefined => {
    const key = HELPERS[item.name];
    return key ? this.t(key) : undefined;
  };

  private readonly valueChanged = (event: CustomEvent<{ value: EditorFormData }>): void => {
    event.stopPropagation();
    if (!this._config) return;
    const config = formDataToConfig(this._config, event.detail.value, this.endTextDefaults);
    this._config = config;
    this.dispatchEvent(
      new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }),
    );
  };

  protected override render(): TemplateResult | null {
    if (!this._config) return null;
    return html`
      <ha-form
        .hass=${this.hass}
        .data=${configToFormData(this._config, this.endTextDefaults)}
        .schema=${buildSchema(this.t, this._config)}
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
