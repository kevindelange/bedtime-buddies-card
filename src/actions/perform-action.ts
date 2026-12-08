import type { ActionConfig, PerformActionConfig } from "../types/ha";

/** `call-service` is the name from before Home Assistant 2024.8. */
const PERFORM_ACTION_TYPES: ReadonlySet<string> = new Set(["perform-action", "call-service"]);

const ACTION_NAME = /^([a-z0-9_]+)\.([a-z0-9_]+)$/i;

export const isPerformAction = (action: ActionConfig): action is PerformActionConfig =>
  PERFORM_ACTION_TYPES.has(action.action);

/** `service` is the legacy name of `perform_action`. */
export const actionName = (action: PerformActionConfig): string | undefined =>
  action.perform_action ?? action.service;

/** `service_data` is the legacy name of `data`. */
export const actionData = (action: PerformActionConfig): Record<string, unknown> | undefined =>
  action.data ?? action.service_data;

/** "light.turn_on" → domain "light", service "turn_on", as `hass.callService` takes them. */
export const parseActionName = (
  name: string,
): { domain: string; service: string } | undefined => {
  const [, domain, service] = ACTION_NAME.exec(name.trim()) ?? [];
  return domain && service ? { domain, service } : undefined;
};

export const describeAction = (action: ActionConfig): string =>
  isPerformAction(action) ? (actionName(action) ?? action.action) : action.action;
