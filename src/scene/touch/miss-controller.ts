import type { ReactiveController, ReactiveControllerHost } from "lit";

import type { Point } from "../../art/layout";
import { Timers } from "../../utils/timers";

const LIFETIME_MS = 700;

export interface Miss extends Point {
  id: number;
}

/** The little sparkles of taps next to a figure; each one disappears by itself. */
export class MissController implements ReactiveController {
  private _misses: readonly Miss[] = [];
  private lastId = 0;
  private readonly timers = new Timers();

  constructor(private readonly host: ReactiveControllerHost) {
    host.addController(this);
  }

  get misses(): readonly Miss[] {
    return this._misses;
  }

  add(point: Point): void {
    this.lastId += 1;
    const miss = { ...point, id: this.lastId };
    this.set([...this._misses, miss]);
    this.timers.set(() => {
      this.set(this._misses.filter(({ id }) => id !== miss.id));
    }, LIFETIME_MS);
  }

  clear(): void {
    this.timers.clearAll();
    this._misses = [];
  }

  hostDisconnected(): void {
    this.timers.clearAll();
  }

  private set(misses: readonly Miss[]): void {
    this._misses = misses;
    this.host.requestUpdate();
  }
}
