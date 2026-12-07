import type { ActionConfig, HomeAssistant } from "../types/ha";
import { actionName, isPerformAction } from "./perform-action";

export type ActionResult = { ok: true } | { ok: false; error: string };

const errorMessage = (error: unknown): string => {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null && "message" in error) {
    const message = error.message;
    if (typeof message === "string") return message;
  }
  return String(error);
};

/** Never throws or rejects: a failing action must not stop the game. */
export const runAction = async (
  action: ActionConfig | undefined,
  hass: HomeAssistant | undefined,
): Promise<ActionResult> => {
  if (!action || !isPerformAction(action)) return { ok: true };
  const name = (actionName(action) ?? "").trim();
  const [domain, service] = name.split(".", 2);
  if (!domain || !service) return { ok: false, error: `Invalid action name "${name}".` };
  if (!hass) return { ok: false, error: "Home Assistant is not available." };
  try {
    await hass.callService(domain, service, action.data ?? action.service_data, action.target);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }
};

export const describeAction = (action: ActionConfig): string =>
  isPerformAction(action) ? (actionName(action) ?? action.action) : action.action;
