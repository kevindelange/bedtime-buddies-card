import { html, LitElement, type PropertyValues, type TemplateResult } from "lit";

import { describeAction } from "../actions/perform-action";
import { createStarActions, type FailedAction } from "../actions/star-actions";
import { bedtimeIcon } from "../art/icons";
import { sharedAudioEngine } from "../audio/engine";
import type { ResolvedConfig } from "../config/types";
import { validateConfig } from "../config/validate";
import { createLocalize, hassLanguage, type LocalizeFunc } from "../localize/localize";
import { BedtimeStarsScene, SCENE_TAG } from "../scene/scene";
import { THEMES } from "../themes/themes";
import type { HomeAssistant } from "../types/ha";
import { defineOnce } from "../utils/define";
import { warn } from "../utils/log";
import { cardStyles } from "./bedtime-stars-card.styles";
import { vibrate } from "./haptics";

export const CARD_TAG = "bedtime-stars-card";

const failureLabel = (localize: LocalizeFunc, { slot }: FailedAction): string =>
  slot.kind === "star"
    ? localize("scene.warning_star", { n: slot.order })
    : localize("scene.warning_complete");

export class BedtimeStarsCard extends LitElement {
  static override styles = cardStyles;

  static override properties = {
    hass: { attribute: false },
    _config: { state: true },
  };

  hass: HomeAssistant | undefined;
  private _config: ResolvedConfig | undefined;
  private scene: BedtimeStarsScene | undefined;

  static getConfigElement(): HTMLElement {
    return document.createElement("bedtime-stars-card-editor");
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

  /** The card looks like its first theme, also when a parent picks one each time. */
  private get localize(): LocalizeFunc {
    return createLocalize(hassLanguage(this.hass), this._config?.themes[0]);
  }

  /** `hass` changes on every state change in Home Assistant; it does not affect the card. */
  protected override shouldUpdate(changed: PropertyValues<this>): boolean {
    if (changed.has("_config" as keyof BedtimeStarsCard)) return true;
    if (!changed.has("hass")) return changed.size > 0;
    return hassLanguage(changed.get("hass")) !== hassLanguage(this.hass);
  }

  private open(): void {
    const config = this._config;
    if (!config || this.scene?.isConnected) return;
    const scene = document.createElement(SCENE_TAG);
    scene.config = config;
    scene.themes = config.themes.map((name) => THEMES[name]);
    scene.language = hassLanguage(this.hass);
    // Inside this tap: iOS only allows audio after a user gesture.
    if (config.sound) {
      const audio = sharedAudioEngine();
      audio?.unlock();
      scene.audio = audio;
    }
    // Outlives the scene on purpose: closing it early must not skip on_complete.
    const runStarActions = createStarActions(config, () => this.hass, (failure) => {
      const localize = createLocalize(hassLanguage(this.hass), scene.theme?.id);
      const label = `${failureLabel(localize, failure)} (${describeAction(failure.action)})`;
      warn(`${label} failed:`, failure.error);
      scene.addFailure(label, failure.error);
    });
    scene.addEventListener("figure-done", ({ detail }) => {
      if (config.vibration) vibrate(this.hass);
      void runStarActions(detail);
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

defineOnce(CARD_TAG, BedtimeStarsCard);

declare global {
  interface HTMLElementTagNameMap {
    "bedtime-stars-card": BedtimeStarsCard;
  }
}
