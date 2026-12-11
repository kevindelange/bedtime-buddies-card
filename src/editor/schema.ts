import { describeAction } from "../actions/perform-action";
import { THEME_NAMES } from "../config/defaults";
import type { BedtimeBuddiesCardConfig } from "../config/types";
import type { LocalizeFunc } from "../localize/localize";
import type { ActionConfig } from "../types/ha";
import { ACTION_KEYS, hasCustomEndTexts } from "./form-data";

/** The part of Home Assistant's ha-form schema this editor uses. */
export interface SchemaItem {
  name: string;
  type?: string;
  flatten?: boolean;
  title?: string;
  expanded?: boolean;
  selector?: Record<string, unknown>;
  schema?: SchemaItem[];
}

const actionSelector = { ui_action: { actions: ["perform-action"], default_action: "none" } };
const text = { text: {} };
const toggle = { boolean: {} };

/** `flatten`: the fields stay top-level keys of the form data. */
const panel = (title: string, schema: SchemaItem[]): SchemaItem => ({
  name: "",
  type: "expandable",
  flatten: true,
  title,
  schema,
});

/** The title shows what is set, e.g. "Action for the 1st star · light.turn_on". */
const actionPanel = (
  name: string,
  action: ActionConfig | null | undefined,
  localize: LocalizeFunc,
): SchemaItem => {
  const title = localize(`editor.${name}`);
  return panel(action && action.action !== "none" ? `${title} · ${describeAction(action)}` : title, [
    { name, selector: actionSelector },
  ]);
};

/** Checkboxes, in the order they are offered. */
const themesField = (localize: LocalizeFunc): SchemaItem => ({
  name: "themes",
  selector: {
    select: {
      multiple: true,
      mode: "list",
      options: THEME_NAMES.map((value) => ({ value, label: localize(`theme_names.${value}`) })),
    },
  },
});

/**
 * The themes first, as they change what the rest is about. Every panel starts collapsed: a long
 * editor overflows Home Assistant's dialog.
 */
export const buildSchema = (
  localize: LocalizeFunc,
  config: BedtimeBuddiesCardConfig,
): SchemaItem[] => [
  themesField(localize),
  panel(localize("editor.card_texts"), [
    { name: "title", selector: text },
    { name: "subtitle", selector: text },
  ]),
  panel(localize("editor.goodnight"), [
    { name: "child_name", selector: text },
    { name: "custom_goodnight", selector: toggle },
    ...hasCustomEndTexts(config)
      ? [{ name: "goodnight_text", selector: text }, { name: "goodnight_subtext", selector: text }]
      : [],
  ]),
  ...ACTION_KEYS.map((name, index) => actionPanel(name, config.actions?.[index], localize)),
  actionPanel("on_complete", config.on_complete, localize),
  panel(localize("editor.feedback"), [
    { name: "sound", selector: toggle },
    { name: "lullaby", selector: toggle },
    { name: "vibration", selector: toggle },
    {
      name: "auto_close",
      selector: {
        number: { min: 0, max: 240, step: 1, mode: "box", unit_of_measurement: "min" },
      },
    },
  ]),
];

const LABELS: Record<string, string> = {
  themes: "editor.themes",
  title: "editor.title",
  subtitle: "editor.subtitle",
  child_name: "editor.child_name",
  custom_goodnight: "editor.custom_goodnight",
  goodnight_text: "editor.line_1",
  goodnight_subtext: "editor.line_2",
  sound: "editor.sound",
  lullaby: "editor.lullaby",
  vibration: "editor.vibration",
  auto_close: "editor.auto_close",
  action_1: "editor.action",
  action_2: "editor.action",
  action_3: "editor.action",
  on_complete: "editor.action",
};

/** Only under the first action: it explains all of them. */
const HELPERS: Record<string, string> = {
  themes: "editor.themes_helper",
  custom_goodnight: "editor.custom_goodnight_helper",
  goodnight_subtext: "editor.goodnight_helper",
  lullaby: "editor.lullaby_helper",
  vibration: "editor.vibration_helper",
  auto_close: "editor.auto_close_helper",
  action_1: "editor.actions_helper",
};

export const fieldLabel = (localize: LocalizeFunc, { name }: SchemaItem): string => {
  const key = LABELS[name];
  return key ? localize(key) : name;
};

export const fieldHelper = (localize: LocalizeFunc, { name }: SchemaItem): string | undefined => {
  const key = HELPERS[name];
  return key ? localize(key) : undefined;
};
