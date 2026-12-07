/**
 * Checked against home-assistant/frontend (dev branch, December 2026):
 * - src/data/lovelace/config/action.ts (action format)
 */

export interface HassServiceTarget {
  entity_id?: string | string[];
  device_id?: string | string[];
  area_id?: string | string[];
  floor_id?: string | string[];
  label_id?: string | string[];
}

export interface HomeAssistant {
  /** `external` is set inside the Companion app. */
  auth?: { external?: unknown };
  language?: string;
  locale?: { language: string };
  callService(
    domain: string,
    service: string,
    serviceData?: Record<string, unknown>,
    target?: HassServiceTarget,
  ): Promise<unknown>;
}

export interface ConfirmationRestrictionConfig {
  text?: string;
  title?: string;
  confirm_text?: string;
  dismiss_text?: string;
  exemptions?: { user: string }[];
}

interface BaseActionConfig {
  action: string;
  /** Ignored: a child cannot confirm a dialog. */
  confirmation?: ConfirmationRestrictionConfig | boolean;
}

export interface NoActionConfig extends BaseActionConfig {
  action: "none";
}

export interface PerformActionConfig extends BaseActionConfig {
  action: "perform-action" | "call-service";
  perform_action?: string;
  /** Legacy alias of `perform_action`. */
  service?: string;
  target?: HassServiceTarget;
  data?: Record<string, unknown>;
  /** Legacy alias of `data`. */
  service_data?: Record<string, unknown>;
}

/** The only action types this card runs. */
export type ActionConfig = NoActionConfig | PerformActionConfig;

declare global {
  interface Window {
    customCards?: {
      type: string;
      name: string;
      description?: string;
      preview?: boolean;
      documentationURL?: string;
    }[];
  }
}
