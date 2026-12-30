import "./theme-preview";

import { html, type TemplateResult } from "lit";
import { ref } from "lit/directives/ref.js";

import type { LocalizeFunc } from "../../localize/localize";
import type { SceneTheme } from "../../themes/theme";
import { easyTap } from "../touch/easy-tap";

export interface PickerOptions {
  themes: readonly SceneTheme[];
  localize: LocalizeFunc;
  onPick: (theme: SceneTheme) => void;
}

/**
 * Opens on the middle theme, so the others peek in on both sides. Once per row, in the next
 * frame (before it is painted): the row's own children are rendered after it.
 */
const centerMiddle = (row: Element | undefined): void => {
  if (!(row instanceof HTMLElement)) return;
  requestAnimationFrame(() => {
    const middle = row.children[Math.floor((row.children.length - 1) / 2)];
    if (!(middle instanceof HTMLElement)) return;
    row.scrollLeft = middle.offsetLeft + middle.offsetWidth / 2 - row.clientWidth / 2;
  });
};

/**
 * For a parent or a child, before the ritual starts: every theme as a little screen, with only
 * its name, in a row to swipe through when they do not all fit.
 */
export const renderPicker = ({ themes, localize, onPick }: PickerOptions): TemplateResult => html`
  <div class="picker">
    <h2 class="picker-heading">${localize("scene.choose")}</h2>
    <div class="choices" data-pan-x ${ref(centerMiddle)}>
      ${themes.map((theme) => {
        const name = localize(`theme_names.${theme.id}`);
        return html`
          <button
            type="button"
            class="choice"
            aria-label=${name}
            ${easyTap(() => {
              onPick(theme);
            })}
          >
            <bedtime-buddies-theme-preview class="preview" .theme=${theme} aria-hidden="true">
            </bedtime-buddies-theme-preview>
            <span class="name">${name}</span>
          </button>
        `;
      })}
    </div>
  </div>
`;
