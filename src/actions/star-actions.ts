import type { ResolvedConfig } from "../config/types";
import type { ActionConfig, HomeAssistant } from "../types/ha";
import { warn } from "../utils/log";
import { runAction } from "./run-action";

/** Which action failed: the one of the n-th star, or `on_complete`. */
export type ActionSlot = { kind: "star"; order: number } | { kind: "complete" };

export interface FailedAction {
  slot: ActionSlot;
  action: ActionConfig;
  error: string;
}

/**
 * The action of the n-th star that was switched on. After the last star, `on_complete`
 * follows once that action is done, whether it worked or not. Never rejects.
 */
export const runStarActions = async (
  config: Pick<ResolvedConfig, "starActions" | "onComplete">,
  star: { order: number; complete: boolean },
  hass: HomeAssistant | undefined,
  onFailure: (failure: FailedAction) => void,
): Promise<void> => {
  const run = async (slot: ActionSlot, action: ActionConfig | undefined): Promise<void> => {
    const result = await runAction(action, hass);
    if (result.ok || !action) return;
    try {
      onFailure({ slot, action, error: result.error });
    } catch (error) {
      warn("Could not report a failed action:", error);
    }
  };
  await run({ kind: "star", order: star.order }, config.starActions[star.order - 1]);
  if (star.complete) await run({ kind: "complete" }, config.onComplete);
};
