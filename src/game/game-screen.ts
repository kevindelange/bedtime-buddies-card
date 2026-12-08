import { html, LitElement, type TemplateResult } from "lit";
import { classMap } from "lit/directives/class-map.js";
import { repeat } from "lit/directives/repeat.js";
import { renderGoodnight } from "../art/goodnight";
import { goodnightStyles } from "../art/goodnight.styles";
import { renderHills } from "../art/hills";
import { hillStyles } from "../art/hills.styles";
import { STAR_POSITIONS, VIEWBOX_ATTRIBUTE } from "../art/layout";
import { moon, moonDefs, shootingStar } from "../art/moon";
import { moonStyles } from "../art/moon.styles";
import { renderMiss, sky } from "../art/sky";
import { skyStyles } from "../art/sky.styles";
import { renderStar, starDefs, type StarLook } from "../art/stars";
import { starStyles } from "../art/stars.styles";
import type { AudioEngine } from "../audio/engine";
import type { ResolvedConfig } from "../config/types";
import { endTexts, type LocalizeFunc } from "../localize/localize";
import { defineOnce } from "../utils/define";
import { renderControls, type Failure } from "./controls";
import { controlsStyles } from "./controls.styles";
import { EndingController } from "./ending-controller";
import { INITIAL_STATE, lightStar, litCount, litStars, reached, windowOpacity } from "./game-state";
import { HitTester, type TouchPhase } from "./hit-test";
import { MissController } from "./miss-controller";
import { gameScreenStyles } from "./game-screen.styles";
import { ModalController } from "./modal-controller";
import { svgPoint } from "./svg-point";

export const GAME_TAG = "bedtime-stars-game";

export interface StarLitDetail {
  /** 1-based: the n-th star that was switched on. */
  order: number;
  /** True once: for the last star. */
  complete: boolean;
}

/**
 * Lives on `document.body`. A new element every time, so the game always starts over.
 *
 * @fires star-lit - A star was switched on.
 * @fires game-closed - Closed with the close button or by `auto_close`, and removed.
 */
export class BedtimeStarsGame extends LitElement {
  static override styles = [
    gameScreenStyles,
    skyStyles,
    hillStyles,
    starStyles,
    moonStyles,
    goodnightStyles,
    controlsStyles,
  ];

  static override properties = {
    _state: { state: true },
    _failures: { state: true },
    _panelOpen: { state: true },
  };

  config!: ResolvedConfig;
  localize!: LocalizeFunc;
  audio: AudioEngine | undefined;

  private _state = INITIAL_STATE;
  private _failures: readonly Failure[] = [];
  private _panelOpen = false;

  private readonly modal = new ModalController(this);
  private readonly ending = new EndingController(this);
  private readonly misses = new MissController(this);
  private readonly hits = new HitTester();

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.audio?.suspend();
  }

  addFailure(label: string, message: string): void {
    if (this.modal.released) return;
    this._failures = [...this._failures, { label, message }];
  }

  close(): void {
    if (this.modal.released) return;
    this.modal.release();
    this.remove();
    this.dispatchEvent(new Event("game-closed"));
  }

  /** Public for tests and keyboard users. */
  lightStar(index: number): void {
    if (this.modal.released) return;
    const result = lightStar(this._state, index);
    if (!result) return;
    this._state = result.state;
    if (this.config.sound) this.audio?.starBell(result.order);
    // A listener that throws is reported by the browser, but does not stop the game.
    this.dispatchEvent(
      new CustomEvent<StarLitDetail>("star-lit", {
        detail: { order: result.order, complete: result.complete },
      }),
    );
    if (result.complete) {
      this.ending.start({
        autoCloseMinutes: this.config.autoCloseMinutes,
        onMoonRise: () => {
          if (this.config.sound && this.config.lullaby) this.audio?.lullaby();
        },
        onAutoClose: () => {
          this.close();
        },
      });
    }
  }

  private handlePointer(event: PointerEvent, phase: TouchPhase): void {
    if (this.modal.released) return;
    if (phase === "start" && event.cancelable) event.preventDefault();
    const fg = this.renderRoot.querySelector<SVGSVGElement>("svg.fg");
    const point = fg && svgPoint(fg, event.clientX, event.clientY);
    if (!point) return;
    const outcome = this.hits.test(point, phase, performance.now(), litStars(this._state));
    if (outcome.kind === "star") this.lightStar(outcome.index);
    else if (outcome.kind === "miss") this.misses.add(point);
  }

  private readonly onPointerDown = (event: PointerEvent): void => {
    this.handlePointer(event, "start");
  };

  private readonly onPointerUp = (event: PointerEvent): void => {
    this.handlePointer(event, "end");
  };

  private starLook(index: number): StarLook {
    if (this._state.order[index] === undefined) return "off";
    return reached(this.ending.phase, "settled") ? "watch" : "on";
  }

  protected override render(): TemplateResult {
    const phase = this.ending.phase;
    const { text, subtext } = endTexts(this.localize, this.config);
    const classes = {
      "dialog": true,
      "moon-up": reached(phase, "moon"),
      "settled": reached(phase, "settled"),
      "shooting": reached(phase, "shooting"),
    };

    return html`
      <dialog class=${classMap(classes)} aria-label=${this.localize("game.dialog")} tabindex="-1">
        <div class="stage" @pointerdown=${this.onPointerDown} @pointerup=${this.onPointerUp}>
          <svg
            class="sky"
            viewBox=${VIEWBOX_ATTRIBUTE}
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            ${sky}
          </svg>
          ${renderHills(windowOpacity(litCount(this._state), reached(phase, "settled")))}
          <svg
            class="fg"
            viewBox=${VIEWBOX_ATTRIBUTE}
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
            <defs>${starDefs}${moonDefs}</defs>
            ${shootingStar} ${moon}
            ${STAR_POSITIONS.map((_, i) => renderStar(i, this.starLook(i), this._state.order[i]))}
            ${repeat(this.misses.misses, (miss) => miss.id, renderMiss)}
            ${renderGoodnight(text, subtext)}
          </svg>
        </div>
        ${renderControls({
          localize: this.localize,
          failures: this._failures,
          panelOpen: this._panelOpen,
          onTogglePanel: () => {
            this._panelOpen = !this._panelOpen;
          },
          onClose: () => {
            this.close();
          },
        })}
      </dialog>
    `;
  }
}

defineOnce(GAME_TAG, BedtimeStarsGame);

declare global {
  interface HTMLElementTagNameMap {
    "bedtime-stars-game": BedtimeStarsGame;
  }
  interface HTMLElementEventMap {
    "star-lit": CustomEvent<StarLitDetail>;
    "game-closed": Event;
  }
}
