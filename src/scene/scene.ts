import { adoptStyles, html, LitElement, svg, type TemplateResult } from "lit";
import { classMap } from "lit/directives/class-map.js";
import { repeat } from "lit/directives/repeat.js";

import type { FigureLook } from "../art/figure";
import { renderGoodnight } from "../art/goodnight/goodnight";
import { goodnightStyles } from "../art/goodnight/goodnight.styles";
import { renderMiss } from "../art/sparkle/sparkle";
import { sparkleStyles } from "../art/sparkle/sparkle.styles";
import type { AudioEngine } from "../audio/engine";
import type { ResolvedConfig } from "../config/types";
import { createLocalize, endTexts, type LocalizeFunc } from "../localize/localize";
import { reached } from "../ritual/timeline";
import { addNunito } from "../styles/nunito/nunito";
import type { SceneTheme } from "../themes/theme";
import { defineOnce } from "../utils/define";
import { type Failure, renderControls } from "./controls/controls";
import { controlsStyles } from "./controls/controls.styles";
import { renderDrawing } from "./drawing";
import { EndingController } from "./ending/ending-controller";
import { ModalController } from "./modal/modal-controller";
import { renderPicker } from "./picker/picker";
import { pickerStyles } from "./picker/picker.styles";
import { sceneStyles } from "./scene.styles";
import { doneCount, doneFigures, INITIAL_STATE, tapFigure } from "./scene-state";
import { HitTester, type TouchPhase } from "./touch/hit-test";
import { MissController } from "./touch/miss-controller";
import { svgPoint } from "./touch/svg-point";

export const SCENE_TAG = "bedtime-buddies-scene";

export interface FigureDoneDetail {
  /** 1-based: the n-th figure that was tapped. */
  order: number;
  /** True once: for the last figure. */
  complete: boolean;
}

/**
 * Lives on `document.body`. A new element every time, so the scene always starts over.
 * Set `themes` and `language` before adding it to the page. With more than one theme, a parent
 * picks one first, and can go back to pick another: the ritual then starts over, and the next
 * figure-done has order 1 again.
 *
 * @fires figure-done - A figure was tapped for the first time.
 * @fires scene-closed - Closed with the close button or by `auto_close`, and removed.
 */
export class BedtimeBuddiesScene extends LitElement {
  static override styles = [
    sceneStyles,
    sparkleStyles,
    goodnightStyles,
    controlsStyles,
    pickerStyles,
  ];

  static override properties = {
    _theme: { state: true },
    _state: { state: true },
    _failures: { state: true },
    _panelOpen: { state: true },
  };

  config!: ResolvedConfig;
  themes: readonly SceneTheme[] = [];
  language: string | undefined;
  audio: AudioEngine | undefined;

  private _theme: SceneTheme | undefined;
  private localize: LocalizeFunc = createLocalize(undefined);
  private _state = INITIAL_STATE;
  private _failures: readonly Failure[] = [];
  private _panelOpen = false;

  private readonly modal = new ModalController(this);
  private readonly ending = new EndingController(this);
  private readonly misses = new MissController(this);
  private hits: HitTester | undefined;

  /** Undefined while a parent picks one. */
  get theme(): SceneTheme | undefined {
    return this._theme;
  }

  override connectedCallback(): void {
    addNunito();
    const [only, ...others] = this.themes;
    this.useTheme(others.length === 0 ? only : undefined);
    super.connectedCallback();
  }

  protected override createRenderRoot(): HTMLElement | DocumentFragment {
    const root = super.createRenderRoot();
    this.adoptThemeStyles(root as ShadowRoot);
    return root;
  }

  /** The theme's styles follow the scene's own, per element: each scene has its own theme. */
  private adoptThemeStyles(root: ShadowRoot): void {
    adoptStyles(
      root,
      BedtimeBuddiesScene.finalizeStyles([BedtimeBuddiesScene.styles, this._theme?.styles ?? []]),
    );
  }

  private useTheme(theme: SceneTheme | undefined): void {
    this._theme = theme;
    this.localize = createLocalize(this.language, theme?.id);
    this.hits = undefined;
  }

  private get canChooseAgain(): boolean {
    return this.themes.length > 1;
  }

  /** Public for tests. */
  chooseTheme(theme: SceneTheme): void {
    if (this.modal.released || this._theme) return;
    this.useTheme(theme);
    this.adoptThemeStyles(this.renderRoot as ShadowRoot);
  }

  /** Back to the choice of theme; the ritual starts over. Public for tests. */
  chooseAgain(): void {
    if (this.modal.released || !this._theme || !this.canChooseAgain) return;
    this._state = INITIAL_STATE;
    this.ending.reset();
    this.audio?.silence();
    this.misses.clear();
    this.useTheme(undefined);
    this.adoptThemeStyles(this.renderRoot as ShadowRoot);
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
    if (this.modal.released || !this._theme) return;
    const result = tapFigure(this._state, index);
    if (!result) return;
    this._state = result.state;
    if (this.config.sound) this.audio?.figureBell(result.order);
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
    const theme = this._theme;
    if (this.modal.released || !theme) return;
    if (phase === "start" && event.cancelable) event.preventDefault();
    const foreground = this.renderRoot.querySelector<SVGSVGElement>("svg.foreground");
    const point = foreground && svgPoint(foreground, event.clientX, event.clientY);
    if (!point) return;
    this.hits ??= new HitTester(theme.figures.map(({ at }) => at));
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

  private readonly onBack = (): void => {
    this.chooseAgain();
  };

  private figureLook(index: number): FigureLook {
    if (this._state.order[index] === undefined) return "waiting";
    return reached(this.ending.phase, "settled") ? "settled" : "done";
  }

  private renderThemeChoice(): TemplateResult {
    return renderPicker({
      themes: this.themes,
      localize: this.localize,
      onPick: (theme) => {
        this.chooseTheme(theme);
      },
    });
  }

  private renderRitual(theme: SceneTheme): TemplateResult {
    const phase = this.ending.phase;
    const { text, subtext } = endTexts(this.localize, this.config);
    return html`
      <div class="stage" @pointerdown=${this.onPointerDown} @pointerup=${this.onPointerUp}>
        ${renderDrawing(theme, {
          progress: { done: doneCount(this._state), phase },
          look: (index) => this.figureLook(index),
          order: (index) => this._state.order[index],
          extra: svg`
            ${repeat(this.misses.misses, (miss) => miss.id, renderMiss)}
            ${renderGoodnight(text, subtext, theme.goodnight)}
          `,
        })}
      </div>
    `;
  }

  protected override render(): TemplateResult {
    const theme = this._theme;
    const phase = this.ending.phase;
    const classes = {
      dialog: true,
      choosing: !theme,
      ending: reached(phase, "ending"),
      settled: reached(phase, "settled"),
      night: reached(phase, "night"),
    };

    return html`
      <dialog class=${classMap(classes)} aria-label=${this.localize("scene.dialog")} tabindex="-1">
        ${theme ? this.renderRitual(theme) : this.renderThemeChoice()}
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
          onBack: theme && this.canChooseAgain ? this.onBack : undefined,
        })}
      </dialog>
    `;
  }
}

defineOnce(SCENE_TAG, BedtimeBuddiesScene);

declare global {
  interface HTMLElementTagNameMap {
    "bedtime-buddies-scene": BedtimeBuddiesScene;
  }
  interface HTMLElementEventMap {
    "figure-done": CustomEvent<FigureDoneDetail>;
    "scene-closed": Event;
  }
}
