import { html, LitElement, nothing, svg, type PropertyValues, type TemplateResult } from "lit";
import { renderHills } from "../art/hills";
import { GOODNIGHT_POSITION, STAR_POSITIONS, VIEWBOX, type Point } from "../art/layout";
import { closeIcon, warningIcon } from "../art/icons";
import { moonDefs, renderMoon, renderShootingStar } from "../art/moon";
import { renderSky, sparklePath } from "../art/sky";
import { renderStar, starDefs, type StarLook } from "../art/stars";
import type { AudioEngine } from "../audio/engine";
import type { ResolvedConfig } from "../config/types";
import { endTexts, type LocalizeFunc } from "../localize/localize";
import { gameStyles } from "../styles/game-styles";
import { GameState, windowOpacity } from "./game-state";
import { vibrate } from "./haptics";
import { HistoryGuard } from "./history-guard";
import { HitTester, clientToViewBox, type TouchPhase } from "./hit-test";
import { TIMELINE } from "./timeline";
import { defineOnce } from "../utils/define";
import { warn } from "../utils/log";
import { Timers } from "../utils/timers";

export const GAME_TAG = "bedtime-stars-game";

export interface Failure {
  label: string;
  message: string;
}

interface Miss extends Point {
  id: number;
}

const MISS_LIFETIME_MS = 700;

const preventDefault = (event: Event): void => {
  if (event.cancelable) event.preventDefault();
};

/** Scrolling, zooming, double-tap and the context menu. */
const BLOCKED_EVENTS = ["touchmove", "wheel", "gesturestart", "dblclick", "contextmenu"] as const;

/** Units in the 400 units wide drawing. */
const END_TEXT = {
  maxWidth: 360,
  fontSize: 30,
  charWidth: 0.56,
} as const;

const END_SUBTEXT = {
  maxWidth: 370,
  fontSize: 17,
  charWidth: 0.52,
} as const;

/** Long texts shrink, so they always fit. `charWidth`: average character width per font unit. */
const fitFontSize = (
  text: string,
  { maxWidth, fontSize, charWidth }: { maxWidth: number; fontSize: number; charWidth: number },
): number => Math.min(fontSize, Math.floor(maxWidth / Math.max(1, text.length * charWidth)));

/** Lives on `document.body`. A new element every time, so the game always starts over. */
export class BedtimeStarsGame extends LitElement {
  static override styles = gameStyles;

  static override properties = {
    _lit: { state: true },
    _moonUp: { state: true },
    _settled: { state: true },
    _order: { state: true },
    _shooting: { state: true },
    _misses: { state: true },
    _failures: { state: true },
    _panelOpen: { state: true },
  };

  config!: ResolvedConfig;
  localize!: LocalizeFunc;
  audio: AudioEngine | undefined;
  /** `order`: 1, 2 or 3. */
  onStar: ((order: number, complete: boolean) => void) | undefined;
  onClose: (() => void) | undefined;
  /** Set by the card, which knows whether it runs in the Companion app. */
  vibrate: () => void = () => {
    vibrate(undefined);
  };

  private _lit: readonly boolean[] = [false, false, false];
  private _moonUp = false;
  private _settled = false;
  /** Per star index: when it was switched on (1, 2 or 3). */
  private _order: readonly (number | undefined)[] = [undefined, undefined, undefined];
  private _shooting = false;
  private _misses: Miss[] = [];
  private _failures: Failure[] = [];
  private _panelOpen = false;

  private readonly state = new GameState();
  private readonly hits = new HitTester();
  private readonly timers = new Timers();
  private readonly guard = new HistoryGuard();
  private missId = 0;
  private closed = false;
  private listeners: AbortController | undefined;

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  };

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.listeners || this.closed) return;
    this.listeners = new AbortController();
    const { signal } = this.listeners;
    this.guard.engage();
    window.addEventListener("keydown", this.onKeyDown, { capture: true, signal });
    BLOCKED_EVENTS.forEach((type) => {
      this.addEventListener(type, preventDefault, { passive: false, signal });
    });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.teardown();
  }

  protected override firstUpdated(changed: PropertyValues): void {
    super.firstUpdated(changed);
    this.showDialog();
    this.dialog?.focus({ preventScroll: true });
  }

  private get dialog(): HTMLDialogElement | null {
    return this.renderRoot.querySelector("dialog");
  }

  /**
   * A modal <dialog>: Home Assistant's dialogs (such as the card editor) are in the browser's
   * top layer, above any z-index. A modal dialog opened later goes on top of them.
   */
  private showDialog(): void {
    const dialog = this.dialog;
    if (!dialog || dialog.open || this.closed) return;
    try {
      dialog.showModal();
    } catch {
      dialog.setAttribute("open", "");
    }
  }

  /** Escape fires `cancel`. */
  private readonly onCancel = (event: Event): void => {
    event.preventDefault();
  };

  /** Chrome closes a dialog anyway after a second Escape. */
  private readonly onDialogClose = (): void => {
    if (!this.closed) this.showDialog();
  };

  addFailure(label: string, message: string): void {
    if (this.closed) return;
    this._failures = [...this._failures, { label, message }];
  }

  close(): void {
    if (this.closed) return;
    this.teardown();
    this.remove();
    this.onClose?.();
  }

  private teardown(): void {
    if (this.closed) return;
    this.closed = true;
    if (this.dialog?.open) this.dialog.close();
    this.timers.clearAll();
    this.guard.release();
    this.listeners?.abort();
    this.listeners = undefined;
    this.audio?.suspend();
  }

  private toViewBox(clientX: number, clientY: number): Point | null {
    const fg = this.renderRoot.querySelector<SVGSVGElement>("svg.fg");
    if (!fg) return null;
    const matrix = typeof fg.getScreenCTM === "function" ? fg.getScreenCTM() : null;
    if (matrix && typeof DOMPoint === "function") {
      const point = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
      return { x: point.x, y: point.y };
    }
    return clientToViewBox(fg.getBoundingClientRect(), clientX, clientY);
  }

  private handlePointer(event: PointerEvent, phase: TouchPhase): void {
    if (this.closed) return;
    if (phase === "start" && event.cancelable) event.preventDefault();
    const point = this.toViewBox(event.clientX, event.clientY);
    if (!point) return;
    const outcome = this.hits.test(point, phase, performance.now(), this.state.lit);
    if (outcome.kind === "star") this.lightStar(outcome.index);
    else if (outcome.kind === "miss") this.twinkle(point);
  }

  /** Public for tests and keyboard users. */
  lightStar(index: number): void {
    if (this.closed) return;
    const result = this.state.light(index);
    if (!result) return;
    this._lit = [...this.state.lit];
    this._order = this._order.map((o, i) => (i === index ? result.order : o));
    if (this.config.sound) this.audio?.starBell(result.order);
    if (this.config.vibration) this.vibrate();
    try {
      this.onStar?.(result.order, result.complete);
    } catch (error) {
      warn("Star handler failed:", error);
    }
    if (result.complete) this.finish();
  }

  private finish(): void {
    this.timers.set(() => {
      this._moonUp = true;
      if (this.config.sound && this.config.lullaby) this.audio?.lullaby();
    }, TIMELINE.moon);
    this.timers.set(() => {
      this._settled = true;
    }, TIMELINE.settle);
    this.timers.set(() => {
      this._shooting = true;
    }, TIMELINE.shootingStars);
    if (this.config.autoCloseMinutes > 0) {
      this.timers.set(() => {
        this.close();
      }, this.config.autoCloseMinutes * 60_000);
    }
  }

  private twinkle(point: Point): void {
    this.missId += 1;
    const miss = { ...point, id: this.missId };
    this._misses = [...this._misses, miss];
    this.timers.set(() => {
      this._misses = this._misses.filter((m) => m.id !== miss.id);
    }, MISS_LIFETIME_MS);
  }

  private starLook(index: number): StarLook {
    if (!this._lit[index]) return "off";
    return this._settled ? "watch" : "on";
  }

  protected override render(): TemplateResult {
    const { text, subtext } = endTexts(this.localize, this.config);
    const fontSize = fitFontSize(text, END_TEXT);
    const subFontSize = fitFontSize(subtext, END_SUBTEXT);
    const classes = [
      "dialog",
      this._moonUp ? "moon-up" : "",
      this._settled ? "settled" : "",
      this._shooting ? "shooting" : "",
    ].join(" ");
    const count = this._lit.filter(Boolean).length;

    return html`
      <dialog
        class=${classes}
        aria-label=${this.localize("game.dialog")}
        tabindex="-1"
        @cancel=${this.onCancel}
        @close=${this.onDialogClose}
      >
        <div
          class="stage"
          @pointerdown=${(e: PointerEvent) => {
            this.handlePointer(e, "start");
          }}
          @pointerup=${(e: PointerEvent) => {
            this.handlePointer(e, "end");
          }}
        >
          <svg
            class="sky"
            viewBox="0 0 ${VIEWBOX.width} ${VIEWBOX.height}"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            ${renderSky()}
          </svg>
          ${renderHills(windowOpacity(count, this._settled))}
          <svg
            class="fg"
            viewBox="0 0 ${VIEWBOX.width} ${VIEWBOX.height}"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
            <defs>${starDefs}${moonDefs}</defs>
            ${renderShootingStar()} ${renderMoon()}
            ${STAR_POSITIONS.map((_, i) => renderStar(i, this.starLook(i), this._order[i]))}
            ${this._misses.map(
              (miss) => svg`<g transform="translate(${miss.x} ${miss.y})">
                <path class="miss" d=${sparklePath(8)} fill="#fff6d0"></path></g>`,
            )}
            ${
              text
                ? svg`<text class="goodnight" x=${GOODNIGHT_POSITION.x} y=${GOODNIGHT_POSITION.text} text-anchor="middle" fill="#fff6d5"
                  font-size=${fontSize} font-weight="700">${text}</text>`
                : nothing
            }
            ${
              subtext
                ? svg`<text class="goodnight goodnight-sub" x=${GOODNIGHT_POSITION.x}
                  y=${GOODNIGHT_POSITION.subtext} text-anchor="middle"
                  fill="#fff6d5" font-size=${subFontSize} font-weight="600">${subtext}</text>`
                : nothing
            }
          </svg>
        </div>
        <div class="controls">
          ${
            this._failures.length > 0
              ? html`<button
                  class="warning"
                  aria-label=${this.localize("game.warning_button")}
                  aria-expanded=${this._panelOpen ? "true" : "false"}
                  @click=${() => (this._panelOpen = !this._panelOpen)}
                >
                  ${warningIcon}
                </button>`
              : null
          }
          <button
            class="close"
            aria-label=${this.localize("game.close")}
            @click=${() => {
              this.close();
            }}
          >
            ${closeIcon}
          </button>
        </div>
        ${
          this._panelOpen && this._failures.length > 0
            ? html`<div class="panel" role="status">
                <strong>${this.localize("game.warning_title")}</strong>
                ${this.localize("game.warning_text")}
                <ul>
                  ${this._failures.map((f) => html`<li>${f.label}: ${f.message}</li>`)}
                </ul>
              </div>`
            : null
        }
      </dialog>
    `;
  }
}

defineOnce(GAME_TAG, BedtimeStarsGame);

declare global {
  interface HTMLElementTagNameMap {
    "bedtime-stars-game": BedtimeStarsGame;
  }
}
