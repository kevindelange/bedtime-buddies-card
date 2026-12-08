import { html, LitElement, type PropertyValues, type TemplateResult } from "lit";
import { describeAction } from "../actions/perform-action";
import { runStarActions, type FailedAction } from "../actions/star-actions";
import { cardDots } from "../art/card";
import { chevronIcon, miniStars } from "../art/icons";
import { sharedAudioEngine } from "../audio/engine";
import type { ResolvedConfig } from "../config/types";
import { validateConfig } from "../config/validate";
import { BedtimeStarsGame, GAME_TAG } from "../game/game-screen";
import { vibrate } from "../game/haptics";
import { createLocalize, hassLanguage, type LocalizeFunc } from "../localize/localize";
import { cardStyles } from "./bedtime-stars-card.styles";
import type { HomeAssistant } from "../types/ha";
import { defineOnce } from "../utils/define";
import { warn } from "../utils/log";

export const CARD_TAG = "bedtime-stars-card";

const failureLabel = (localize: LocalizeFunc, { slot }: FailedAction): string =>
  slot.kind === "star"
    ? localize("game.warning_star", { n: slot.order })
    : localize("game.warning_complete");

export class BedtimeStarsCard extends LitElement {
  static override styles = cardStyles;

  static override properties = {
    hass: { attribute: false },
    _config: { state: true },
  };

  hass: HomeAssistant | undefined;
  private _config: ResolvedConfig | undefined;
  private game: BedtimeStarsGame | undefined;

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

  private get localize(): LocalizeFunc {
    return createLocalize(hassLanguage(this.hass));
  }

  /** `hass` changes on every state change in Home Assistant; it does not affect the card. */
  protected override shouldUpdate(changed: PropertyValues<this>): boolean {
    if (changed.has("_config" as keyof BedtimeStarsCard)) return true;
    if (!changed.has("hass")) return changed.size > 0;
    return hassLanguage(changed.get("hass")) !== hassLanguage(this.hass);
  }

  private open(): void {
    const config = this._config;
    if (!config || this.game?.isConnected) return;
    const localize = this.localize;
    const game = document.createElement(GAME_TAG);
    game.config = config;
    game.localize = localize;
    // Inside this tap: iOS only allows audio after a user gesture.
    if (config.sound) {
      const audio = sharedAudioEngine();
      audio?.unlock();
      game.audio = audio;
    }
    game.addEventListener("star-lit", ({ detail }) => {
      if (config.vibration) vibrate(this.hass);
      void runStarActions(config, detail, this.hass, (failure) => {
        const label = `${failureLabel(localize, failure)} (${describeAction(failure.action)})`;
        warn(`${label} failed:`, failure.error);
        game.addFailure(label, failure.error);
      });
    });
    game.addEventListener("game-closed", () => {
      if (this.game === game) this.game = undefined;
      this.renderRoot.querySelector("button")?.focus({ preventScroll: true });
    });
    this.game = game;
    document.body.append(game);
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
          aria-label=${localize("card.open")}
          @click=${() => {
            this.open();
          }}
        >
          ${cardDots} ${miniStars}
          <span class="text">
            <span class="title">${title}</span>
            <span class="subtitle">${subtitle}</span>
          </span>
          ${chevronIcon}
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
