import type { ResolvedConfig } from "../config/types";
import type { ActionConfig, HomeAssistant } from "../types/ha";
import { warn } from "../utils/log";
import { runAction } from "./run-action";
import { completeDelay, transitionSeconds } from "./transition";

/** Which action failed: the one of the n-th figure that was tapped, or `on_complete`. */
export type ActionSlot = { kind: "figure"; order: number } | { kind: "complete" };

export interface FailedAction {
  slot: ActionSlot;
  action: ActionConfig;
  error: string;
}

export type RitualActions = (figure: { order: number; complete: boolean }) => Promise<void>;

/**
 * Runs the action of the n-th figure that was tapped, for one ritual. After the last figure,
 * `on_complete` follows once every other action is done, whether it worked or not, and its
 * `transition` is over: a light told twice in a row may skip the first command. The returned
 * promises never reject.
 */
export const createRitualActions = (
  config: Pick<ResolvedConfig, "actions" | "onComplete">,
  hass: () => HomeAssistant | undefined,
  onFailure: (failure: FailedAction) => void,
): RitualActions => {
  const ends: Promise<number>[] = [];
  const run = async (slot: ActionSlot, action: ActionConfig | undefined): Promise<void> => {
    const result = await runAction(action, hass());
    if (result.ok || !action) return;
    try {
      onFailure({ slot, action, error: result.error });
    } catch (error) {
      warn("Could not report a failed action:", error);
    }
  };
  return async ({ order, complete }) => {
    const action = config.actions[order - 1];
    const end = run({ kind: "figure", order }, action).then(
      () => Date.now() + transitionSeconds(action) * 1000,
    );
    ends.push(end);
    await end;
    if (!complete) return;
    const delay = completeDelay(await Promise.all(ends), Date.now());
    await new Promise((resolve) => window.setTimeout(resolve, delay));
    await run({ kind: "complete" }, config.onComplete);
  };
};
