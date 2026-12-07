import type { ActionConfig, PerformActionConfig } from "../types/ha";

/** `call-service` is the name from before Home Assistant 2024.8. */
const PERFORM_ACTION_TYPES: ReadonlySet<string> = new Set(["perform-action", "call-service"]);

export const isPerformAction = (action: ActionConfig): action is PerformActionConfig =>
  PERFORM_ACTION_TYPES.has(action.action);

/** `service` is the legacy name of `perform_action`. */
export const actionName = (action: PerformActionConfig): string | undefined =>
  action.perform_action ?? action.service;
