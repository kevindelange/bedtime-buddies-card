import type { ActionConfig } from "../types/ha";
import { isPerformAction } from "./perform-action";

/**
 * Time for a device to take a command before the next one, in ms. Without it, a light that is
 * told twice in a row may skip the first command.
 */
export const SETTLE_MARGIN_MS = 1000;

/**
 * How long an action keeps changing things after Home Assistant returns: its `transition`, in
 * seconds, as lights and scenes take it. Anything else, such as a template, counts as 0.
 */
export const transitionSeconds = (action: ActionConfig | undefined): number => {
  if (!action || !isPerformAction(action)) return 0;
  const value = (action.data ?? action.service_data)?.["transition"];
  const seconds = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
  return typeof seconds === "number" && Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
};

/**
 * How long to wait before `on_complete`, in ms: until the last transition still running has
 * ended (`ends`, as timestamps), plus the margin.
 */
export const completeDelay = (ends: readonly number[], now: number): number =>
  Math.max(now, ...ends) - now + SETTLE_MARGIN_MS;
