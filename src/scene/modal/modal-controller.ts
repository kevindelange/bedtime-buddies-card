import type { ReactiveController, ReactiveElement } from "lit";

import { HistoryGuard } from "./history-guard";

/** Scrolling, zooming, double-tap and the context menu. */
const BLOCKED_EVENTS = ["touchmove", "wheel", "gesturestart", "dblclick", "contextmenu"] as const;

const preventDefault = (event: Event): void => {
  if (event.cancelable) event.preventDefault();
};

/** On an element that scrolls sideways, such as the row of themes to pick from (picker.ts). */
const PAN_X_ATTRIBUTE = "data-pan-x";

const inSidewaysScroller = (event: Event): boolean =>
  event.composedPath().some((target) => target instanceof Element
    && target.hasAttribute(PAN_X_ATTRIBUTE));

/** Its own `touch-action: pan-x` keeps such a scroller from moving the page up or down. */
const blockGesture = (event: Event): void => {
  const sideways = event instanceof WheelEvent
    ? Math.abs(event.deltaX) > Math.abs(event.deltaY)
    : event.type === "touchmove";
  if (sideways && inSidewaysScroller(event)) return;
  preventDefault(event);
};

const blockEscape = (event: KeyboardEvent): void => {
  if (event.key !== "Escape") return;
  event.preventDefault();
  event.stopImmediatePropagation();
};

/**
 * Keeps the host on screen until it is released: a modal <dialog> with Escape, the back
 * button and page gestures blocked. Released once, it stays released.
 */
export class ModalController implements ReactiveController {
  private readonly guard = new HistoryGuard();
  private listeners: AbortController | undefined;
  private shown = false;
  private _released = false;

  constructor(private readonly host: ReactiveElement) {
    host.addController(this);
  }

  get released(): boolean {
    return this._released;
  }

  private get dialog(): HTMLDialogElement | null {
    return this.host.renderRoot.querySelector("dialog");
  }

  hostConnected(): void {
    if (this.listeners || this._released) return;
    this.listeners = new AbortController();
    const { signal } = this.listeners;
    this.guard.engage();
    window.addEventListener("keydown", blockEscape, { capture: true, signal });
    BLOCKED_EVENTS.forEach((type) => {
      this.host.addEventListener(type, blockGesture, { passive: false, signal });
    });
  }

  /** The dialog exists from the first render on. */
  hostUpdated(): void {
    const dialog = this.dialog;
    if (this.shown || !this.listeners || !dialog) return;
    this.shown = true;
    const { signal } = this.listeners;
    // Escape fires `cancel`.
    dialog.addEventListener("cancel", preventDefault, { signal });
    // Chrome closes a dialog anyway after a second Escape.
    dialog.addEventListener("close", () => {
      this.show();
    }, { signal });
    this.show();
    dialog.focus({ preventScroll: true });
  }

  hostDisconnected(): void {
    this.release();
  }

  release(): void {
    if (this._released) return;
    this._released = true;
    if (this.dialog?.open) this.dialog.close();
    this.guard.release();
    this.listeners?.abort();
    this.listeners = undefined;
  }

  /**
   * Modal: Home Assistant's dialogs (such as the card editor) are in the browser's top layer,
   * above any z-index. A modal dialog opened later goes on top of them.
   */
  private show(): void {
    const dialog = this.dialog;
    if (!dialog || dialog.open || this._released) return;
    try {
      dialog.showModal();
    } catch {
      dialog.setAttribute("open", "");
    }
  }
}
