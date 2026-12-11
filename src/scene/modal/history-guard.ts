import { asRecord } from "../../utils/record";

const MARKER = "bedtimeBuddiesGuard";
const BUFFER = "bedtimeBuddiesBuffer";

/** History state keys of Home Assistant's open dialogs (dialogs/make-dialog-manager.ts). */
const HA_DIALOG_KEYS = ["dialog", "dialogData"] as const;

let counter = 0;

/**
 * Makes the back button do nothing while the scene is open.
 *
 * When the browser lands on the history entry of a Home Assistant dialog (such as the card
 * editor), Home Assistant treats it as stale, goes back once more and closes the dialog.
 * Our popstate listener cannot run before Home Assistant's, so the browser must never land
 * on that entry because of the scene:
 *
 * - engage pushes a buffer and the guard. Back lands on the buffer, which Home Assistant
 *   ignores, and the guard is pushed again.
 * - release steps back to the buffer and puts the dialog's state on it, when a Home Assistant
 *   dialog was open. Otherwise it goes back over both entries.
 */
export class HistoryGuard {
  private token: string | undefined;
  private saved: unknown;
  private restore: { token: string; state: unknown } | undefined;
  private listening = false;

  constructor(private readonly browser: Window = window) {}

  private readonly onPopState = (event: PopStateEvent): void => {
    const state = asRecord(event.state);
    if (this.token) {
      if (state?.[BUFFER] !== this.token) this.push(BUFFER);
      this.push(MARKER);
      return;
    }
    if (this.restore) {
      // The step back of release(), onto the buffer.
      if (state?.[BUFFER] === this.restore.token) {
        this.browser.history.replaceState(this.restore.state, "", this.browser.location.href);
      }
      this.restore = undefined;
      this.stopListening();
    }
  };

  get engaged(): boolean {
    return this.token !== undefined;
  }

  engage(): void {
    if (this.token) return;
    counter += 1;
    this.token = `${Date.now().toString(36)}-${counter}`;
    this.saved = this.browser.history.state;
    this.restore = undefined;
    this.push(BUFFER);
    this.push(MARKER);
    this.startListening();
  }

  release(): void {
    if (!this.token) return;
    const token = this.token;
    this.token = undefined;
    if (asRecord(this.browser.history.state)?.[MARKER] !== token) {
      // Home Assistant navigated in the meantime.
      this.stopListening();
      return;
    }
    const saved = asRecord(this.saved);
    if (saved && HA_DIALOG_KEYS.some((key) => key in saved)) {
      this.restore = { token, state: this.saved };
      this.browser.history.back();
    } else {
      this.stopListening();
      this.browser.history.go(-2);
    }
  }

  private startListening(): void {
    if (this.listening) return;
    this.listening = true;
    this.browser.addEventListener("popstate", this.onPopState);
  }

  private stopListening(): void {
    if (!this.listening) return;
    this.listening = false;
    this.browser.removeEventListener("popstate", this.onPopState);
  }

  private push(key: typeof MARKER | typeof BUFFER): void {
    this.browser.history.pushState({ [key]: this.token }, "", this.browser.location.href);
  }
}
