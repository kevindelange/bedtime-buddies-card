import { html, LitElement, type PropertyValues, type TemplateResult } from "lit";
import { describeAction } from "./actions/perform-action";
import { runAction } from "./actions/run-action";
import { completeDelay, transitionSeconds } from "./actions/transition";
import { chevronIcon, miniStars } from "./art/icons";
import { sharedAudioEngine } from "./audio/engine";
import type { ResolvedConfig } from "./config/types";
import { validateConfig } from "./config/validate";
import { BedtimeStarsGame, GAME_TAG } from "./game/game-screen";
import { vibrate } from "./game/haptics";
import { createLocalize, hassLanguage, type LocalizeFunc } from "./localize/localize";
import { cardStyles } from "./styles/card-styles";
import type { ActionConfig, HomeAssistant } from "./types/ha";
import { defineOnce } from "./utils/define";
import { warn } from "./utils/log";
import "./editor/bedtime-stars-card-editor";

declare const __CARD_VERSION__: string;

export const CARD_TAG = "bedtime-stars-card";
export const CARD_VERSION = __CARD_VERSION__;
const DOTS = [
  { left: "38%", top: "22%", delay: "0s" },
  { left: "58%", top: "70%", delay: "-1.2s" },
  { left: "74%", top: "28%", delay: "-2.4s" },
  { left: "86%", top: "66%", delay: "-0.6s" },
];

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
    // When each star's action will have finished changing things: after its transition.
    const ends: Promise<number>[] = [];
    game.onStar = (order, complete) => {
      const action = config.starActions[order - 1];
      ends.push(
        this.run(action, localize("game.warning_star", { n: order }), game).then(
          () => Date.now() + transitionSeconds(action) * 1000,
        ),
      );
      if (complete) {
        void Promise.all(ends).then((done) => {
          // A light told twice in a row may skip the first command, so on_complete waits until
          // the last transition is over. The timer outlives the game screen on purpose: closing
          // it early must not skip on_complete.
          window.setTimeout(() => {
            void this.run(config.onComplete, localize("game.warning_complete"), game);
          }, completeDelay(done, Date.now()));
        });
      }
    };
    game.vibrate = () => {
      vibrate(this.hass);
    };
    game.onClose = () => {
      if (this.game === game) this.game = undefined;
      this.renderRoot.querySelector("button")?.focus({ preventScroll: true });
    };
    this.game = game;
    document.body.append(game);
  }

  private async run(
    action: ActionConfig | undefined,
    label: string,
    game: BedtimeStarsGame,
  ): Promise<void> {
    const result = await runAction(action, this.hass);
    if (!result.ok && action) {
      const what = describeAction(action);
      warn(`${label} (${what}) failed:`, result.error);
      game.addFailure(`${label} (${what})`, result.error);
    }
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
          ${DOTS.map(
            (dot) =>
              html`<span
                class="dot"
                style="left:${dot.left};top:${dot.top};animation-delay:${dot.delay}"
              ></span>`,
          )}
          ${miniStars}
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

if (!customElements.get(CARD_TAG)) {
  defineOnce(CARD_TAG, BedtimeStarsCard);
  const localize = createLocalize(navigator.language);
  window.customCards ??= [];
  window.customCards.push({
    type: CARD_TAG,
    name: localize("card.name"),
    description: localize("card.description"),
    preview: true,
    documentationURL: "https://github.com/kevindelange/bedtime-stars-card",
  });
  console.info(
    `%c BEDTIME-STARS-CARD %c v${CARD_VERSION} `,
    "color:#1a1d58;background:#ffe066;font-weight:700;border-radius:4px 0 0 4px",
    "color:#fff;background:#3b3290;border-radius:0 4px 4px 0",
  );
}

declare global {
  interface HTMLElementTagNameMap {
    "bedtime-stars-card": BedtimeStarsCard;
  }
}
