import type { ActionConfig } from "../types/ha";
import type { ThemeName } from "./defaults";

export interface BedtimeStarsCardConfig {
  type: string;
  /** More than one: a parent picks one each time the screen opens. */
  themes?: ThemeName | ThemeName[];
  title?: string;
  subtitle?: string;
  child_name?: string;
  /** `{name}` becomes the child's name. Empty: no line. */
  goodnight_text?: string | null;
  /** `{name}` becomes the child's name. Empty: no line. */
  goodnight_subtext?: string | null;
  sound?: boolean;
  lullaby?: boolean;
  vibration?: boolean;
  /** Minutes after the last star; 0 = never. */
  auto_close?: number;
  /** In the order the stars are switched on, not by position. */
  star_actions?: (ActionConfig | null | undefined)[];
  on_complete?: ActionConfig | null;
}

export interface ResolvedConfig {
  /** In the order of THEME_NAMES, without duplicates; never empty. */
  themes: readonly [ThemeName, ...ThemeName[]];
  title: string | undefined;
  subtitle: string | undefined;
  childName: string | undefined;
  /** `undefined`: the translated default. `""`: no line. */
  goodnightText: string | undefined;
  goodnightSubtext: string | undefined;
  sound: boolean;
  lullaby: boolean;
  vibration: boolean;
  autoCloseMinutes: number;
  starActions: readonly [
    ActionConfig | undefined,
    ActionConfig | undefined,
    ActionConfig | undefined,
  ];
  onComplete: ActionConfig | undefined;
}
