import { adoptStyles, html, LitElement, type TemplateResult } from "lit";
import { classMap } from "lit/directives/class-map.js";
import { repeat } from "lit/directives/repeat.js";

import { renderGoodnight } from "../art/goodnight/goodnight";
import { goodnightStyles } from "../art/goodnight/goodnight.styles";
import { VIEWBOX_ATTRIBUTE } from "../art/layout";
import { renderMiss } from "../art/sparkle/sparkle";
import { sparkleStyles } from "../art/sparkle/sparkle.styles";
import type { AudioEngine } from "../audio/engine";
import type { ResolvedConfig } from "../config/types";
import { endTexts, type LocalizeFunc } from "../localize/localize";
import type { FigureLook, SceneTheme } from "../themes/theme";
import { defineOnce } from "../utils/define";
import { type Failure, renderControls } from "./controls/controls";
import { controlsStyles } from "./controls/controls.styles";
import { EndingController } from "./ending/ending-controller";
import { ModalController } from "./modal/modal-controller";
import { sceneStyles } from "./scene.styles";
import { doneCount, doneFigures, INITIAL_STATE, reached, tapFigure } from "./scene-state";
import { HitTester, type TouchPhase } from "./touch/hit-test";
import { MissController } from "./touch/miss-controller";
import { svgPoint } from "./touch/svg-point";

export const SCENE_TAG = "bedtime-stars-scene";

export interface FigureDoneDetail {
  /** 1-based: the n-th figure that was tapped. */
  order: number;
  /** True once: for the last figure. */
  complete: boolean;
}

/**
 * Lives on `document.body`. A new element every time, so the scene always starts over.
 * Set `theme` before adding it to the page, and a `localize` made for that theme.
 *
 * @fires figure-done - A figure was tapped for the first time.
 * @fires scene-closed - Closed with the close button or by `auto_close`, and removed.
 */
export class BedtimeStarsScene extends LitElement {
  static override styles = [sceneStyles, sparkleStyles, goodnightStyles, controlsStyles];

  static override properties = {
    _state: { state: true },
    _failures: { state: true },
    _panelOpen: { state: true },
  };

  config!: ResolvedConfig;
  localize!: LocalizeFunc;
  theme!: SceneTheme;
  audio: AudioEngine | undefined;

  private _state = INITIAL_STATE;
  private _failures: readonly Failure[] = [];
  private _panelOpen = false;

  private readonly modal = new ModalController(this);
  private readonly ending = new EndingController(this);
  private readonly misses = new MissController(this);
  private hits: HitTester | undefined;

  /** The theme's styles follow the scene's own, per element: each scene has its own theme. */
  protected override createRenderRoot(): HTMLElement | DocumentFragment {
    const root = super.createRenderRoot();
    adoptStyles(
      root as ShadowRoot,
      BedtimeStarsScene.finalizeStyles([BedtimeStarsScene.styles, this.theme.styles]),
    );
    return root;
  }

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
    this.dispatchEvent(new Event("scene-closed"));
  }

  /** Public for tests. */
  tapFigure(index: number): void {
    if (this.modal.released) return;
    const result = tapFigure(this._state, index);
    if (!result) return;
    this._state = result.state;
    if (this.config.sound) this.audio?.starBell(result.order);
    // A listener that throws is reported by the browser, but does not stop the scene.
    this.dispatchEvent(
      new CustomEvent<FigureDoneDetail>("figure-done", {
        detail: { order: result.order, complete: result.complete },
      }),
    );
    if (result.complete) {
      this.ending.start({
        autoCloseMinutes: this.config.autoCloseMinutes,
        onEnding: () => {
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
    this.hits ??= new HitTester(this.theme.figures);
    const outcome = this.hits.test(point, phase, performance.now(), doneFigures(this._state));
    if (outcome.kind === "figure") this.tapFigure(outcome.index);
    else if (outcome.kind === "miss") this.misses.add(point);
  }

  private readonly onPointerDown = (event: PointerEvent): void => {
    this.handlePointer(event, "start");
  };

  private readonly onPointerUp = (event: PointerEvent): void => {
    this.handlePointer(event, "end");
  };

  private figureLook(index: number): FigureLook {
    if (this._state.order[index] === undefined) return "waiting";
    return reached(this.ending.phase, "settled") ? "settled" : "done";
  }

  protected override render(): TemplateResult {
    const theme = this.theme;
    const phase = this.ending.phase;
    const { text, subtext } = endTexts(this.localize, this.config);
    const classes = {
      dialog: true,
      ending: reached(phase, "ending"),
      settled: reached(phase, "settled"),
      night: reached(phase, "night"),
    };

    return html`
      <dialog class=${classMap(classes)} aria-label=${this.localize("scene.dialog")} tabindex="-1">
        <div class="stage" @pointerdown=${this.onPointerDown} @pointerup=${this.onPointerUp}>
          ${theme.renderBackdrop({ done: doneCount(this._state), phase })}
          <svg
            class="fg"
            viewBox=${VIEWBOX_ATTRIBUTE}
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
            <defs>${theme.defs}</defs>
            ${theme.scenery}
            ${theme.figures.map((_, i) =>
              theme.renderFigure(i, this.figureLook(i), this._state.order[i]))}
            ${theme.front}
            ${repeat(this.misses.misses, (miss) => miss.id, renderMiss)}
            ${renderGoodnight(text, subtext, theme.goodnight)}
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

defineOnce(SCENE_TAG, BedtimeStarsScene);

declare global {
  interface HTMLElementTagNameMap {
    "bedtime-stars-scene": BedtimeStarsScene;
  }
  interface HTMLElementEventMap {
    "figure-done": CustomEvent<FigureDoneDetail>;
    "scene-closed": Event;
  }
}
