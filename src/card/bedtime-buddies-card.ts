import { html, LitElement, type TemplateResult } from "lit";

import { describeAction } from "../actions/perform-action";
import { createRitualActions, type FailedAction, type RitualActions } from "../actions/ritual-actions";
import { bedtimeIcon } from "../art/icons";
import { sharedAudioEngine } from "../audio/engine";
import type { ResolvedConfig } from "../config/types";
import { validateConfig } from "../config/validate";
import { createLocalize, hassLanguage, type LocalizeFunc } from "../localize/localize";
import { BedtimeBuddiesScene, SCENE_TAG } from "../scene/scene";
import { THEMES } from "../themes/themes";
import type { HomeAssistant } from "../types/ha";
import { defineOnce } from "../utils/define";
import { warn } from "../utils/log";
import { cardStyles } from "./bedtime-buddies-card.styles";
import { vibrate } from "./haptics";

export const CARD_TAG = "bedtime-buddies-card";

const failureLabel = (localize: LocalizeFunc, { slot }: FailedAction): string =>
  slot.kind === "figure"
    ? localize("scene.warning_figure", { n: slot.order })
    : localize("scene.warning_complete");

export class BedtimeBuddiesCard extends LitElement {
  static override styles = cardStyles;

  static override properties = {
    _config: { state: true },
    _language: { state: true },
  };

  private _hass: HomeAssistant | undefined;
  private _config: ResolvedConfig | undefined;
  private _language: string | undefined;
  private scene: BedtimeBuddiesScene | undefined;

  static getConfigElement(): HTMLElement {
    return document.createElement("bedtime-buddies-card-editor");
  }

  static getStubConfig(): Record<string, unknown> {
    return {};
  }

  setConfig(config: unknown): void {
    const { config: resolved, warnings } = validateConfig(config);
    warnings.forEach((warning) => {
      warn(warning);
    });
    this._config = resolved;
  }

  getCardSize(): number {
    return 1;
  }

  getGridOptions(): { columns: number; rows: number | "auto"; min_rows: number } {
    return { columns: 12, rows: "auto", min_rows: 1 };
  }

  /**
   * Not a reactive property: Home Assistant sets it on every state change, and only its language
   * shows on the card.
   */
  get hass(): HomeAssistant | undefined {
    return this._hass;
  }

  set hass(hass: HomeAssistant | undefined) {
    this._hass = hass;
    this._language = hassLanguage(hass);
  }

  /** The card looks like its first theme, also when a parent picks one each time. */
  private get localize(): LocalizeFunc {
    return createLocalize(this._language, this._config?.themes[0]);
  }

  private open(): void {
    const config = this._config;
    if (!config || this.scene?.isConnected) return;
    const scene = document.createElement(SCENE_TAG);
    scene.config = config;
    scene.themes = config.themes.map((name) => THEMES[name]);
    scene.language = this._language;
    // Inside this tap: iOS only allows audio after a user gesture.
    if (config.sound) {
      const audio = sharedAudioEngine();
      audio?.unlock();
      scene.audio = audio;
    }
    const reportFailure = (failure: FailedAction): void => {
      const localize = createLocalize(hassLanguage(this.hass), scene.theme?.id);
      const label = `${failureLabel(localize, failure)} (${describeAction(failure.action)})`;
      warn(`${label} failed:`, failure.error);
      scene.addFailure(label, failure.error);
    };
    // Outlive the scene on purpose: closing it early must not skip on_complete.
    const newRitual = (): RitualActions =>
      createRitualActions(config, () => this.hass, reportFailure);
    // One per ritual: a parent who goes back to the themes starts a new one at its first figure.
    let runActions: RitualActions | undefined;
    scene.addEventListener("figure-done", ({ detail }) => {
      if (config.vibration) vibrate(this.hass);
      if (detail.order === 1 || !runActions) runActions = newRitual();
      void runActions(detail);
    });
    scene.addEventListener("scene-closed", () => {
      if (this.scene === scene) this.scene = undefined;
      this.renderRoot.querySelector("button")?.focus({ preventScroll: true });
    });
    this.scene = scene;
    document.body.append(scene);
  }

  protected override render(): TemplateResult | null {
    if (!this._config) return null;
    const localize = this.localize;
    const title = this._config.title ?? localize("card.title");
    const subtitle = this._config.subtitle ?? localize("card.subtitle");
    return html`
      <ha-card>
        <button
          type="button"
          class="tile"
          aria-label=${localize("card.open")}
          @click=${() => {
            this.open();
          }}
        >
          <span class="icon">${bedtimeIcon}</span>
          <span class="text">
            <span class="title">${title}</span>
            <span class="subtitle">${subtitle}</span>
          </span>
        </button>
      </ha-card>
    `;
  }
}

defineOnce(CARD_TAG, BedtimeBuddiesCard);

declare global {
  interface HTMLElementTagNameMap {
    "bedtime-buddies-card": BedtimeBuddiesCard;
  }
}
