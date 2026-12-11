import type { ReactiveController, ReactiveControllerHost } from "lit";

import { type Phase, TIMELINE } from "../../ritual/timeline";
import { Timers } from "../../utils/timers";

const PHASE_TIMES: readonly (readonly [Phase, number])[] = [
  ["ending", TIMELINE.ending],
  ["settled", TIMELINE.settled],
  ["night", TIMELINE.night],
];

export interface EndingOptions {
  /** 0: stay open. */
  autoCloseMinutes: number;
  /** When the ending starts: the moment for the lullaby. */
  onEnding: () => void;
  onAutoClose: () => void;
}

/** What happens after the last figure, on a timeline. */
export class EndingController implements ReactiveController {
  private _phase: Phase = "ritual";
  private started = false;
  private readonly timers = new Timers();

  constructor(private readonly host: ReactiveControllerHost) {
    host.addController(this);
  }

  get phase(): Phase {
    return this._phase;
  }

  start({ autoCloseMinutes, onEnding, onAutoClose }: EndingOptions): void {
    if (this.started) return;
    this.started = true;
    PHASE_TIMES.forEach(([phase, at]) => {
      this.timers.set(() => {
        this._phase = phase;
        this.host.requestUpdate();
      }, at);
    });
    this.timers.set(onEnding, TIMELINE.ending);
    if (autoCloseMinutes > 0) this.timers.set(onAutoClose, autoCloseMinutes * 60_000);
  }

  /** Back to before the last figure, for a ritual that starts over. */
  reset(): void {
    this.timers.clearAll();
    this.started = false;
    this._phase = "ritual";
  }

  hostDisconnected(): void {
    this.timers.clearAll();
  }
}
