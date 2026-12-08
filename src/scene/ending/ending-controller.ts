import type { ReactiveController, ReactiveControllerHost } from "lit";

import { Timers } from "../../utils/timers";
import type { Phase } from "../scene-state";
import { TIMELINE } from "./timeline";

const PHASE_TIMES: readonly (readonly [Phase, number])[] = [
  ["moon", TIMELINE.moon],
  ["settled", TIMELINE.settle],
  ["shooting", TIMELINE.shootingStars],
];

export interface EndingOptions {
  /** 0: stay open. */
  autoCloseMinutes: number;
  onMoonRise: () => void;
  onAutoClose: () => void;
}

/** What happens after the third star, on a timeline. */
export class EndingController implements ReactiveController {
  private _phase: Phase = "lighting";
  private started = false;
  private readonly timers = new Timers();

  constructor(private readonly host: ReactiveControllerHost) {
    host.addController(this);
  }

  get phase(): Phase {
    return this._phase;
  }

  start({ autoCloseMinutes, onMoonRise, onAutoClose }: EndingOptions): void {
    if (this.started) return;
    this.started = true;
    PHASE_TIMES.forEach(([phase, ms]) => {
      this.timers.set(() => {
        this._phase = phase;
        this.host.requestUpdate();
      }, ms);
    });
    this.timers.set(onMoonRise, TIMELINE.moon);
    if (autoCloseMinutes > 0) this.timers.set(onAutoClose, autoCloseMinutes * 60_000);
  }

  hostDisconnected(): void {
    this.timers.clearAll();
  }
}
