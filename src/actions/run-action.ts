import type { ActionConfig, HomeAssistant } from "../types/ha";
import { actionData, actionName, isPerformAction, parseActionName } from "./perform-action";

export type ActionResult = { ok: true } | { ok: false; error: string };

/** Home Assistant rejects with plain `{ code, message }` objects, not with an `Error`. */
const errorMessage = (error: unknown): string => {
  if (error instanceof Error) return error.message;
  if (
    typeof error === "object"
    && error !== null
    && "message" in error
    && typeof error.message === "string"
  ) {
    return error.message;
  }
  return String(error);
};

/** Never throws or rejects: a failing action must not stop the scene. */
export const runAction = async (
  action: ActionConfig | undefined,
  hass: HomeAssistant | undefined,
): Promise<ActionResult> => {
  if (!action || !isPerformAction(action)) return { ok: true };
  const name = actionName(action) ?? "";
  const parsed = parseActionName(name);
  if (!parsed) return { ok: false, error: `Invalid action name "${name}".` };
  if (!hass) return { ok: false, error: "Home Assistant is not available." };
  try {
    await hass.callService(parsed.domain, parsed.service, actionData(action), action.target);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }
};
