import { html, type TemplateResult } from "lit";

import { renderThemeButton } from "../../art/theme-button/theme-button";
import { createLocalize } from "../../localize/localize";
import type { SceneTheme } from "../../themes/theme";

export interface PickerOptions {
  themes: readonly SceneTheme[];
  language: string | undefined;
  heading: string;
  onPick: (theme: SceneTheme) => void;
}

/** For a parent, before the ritual starts: each theme as its own dashboard card. */
export const renderPicker = ({ themes, language, heading, onPick }: PickerOptions): TemplateResult => html`
  <div class="picker">
    <h2 class="picker-heading">${heading}</h2>
    <div class="choices">
      ${themes.map((theme) => {
        const localize = createLocalize(language, theme.id);
        const title = localize("card.title");
        return renderThemeButton({
          theme,
          title,
          subtitle: localize("card.subtitle"),
          label: title,
          onClick: () => {
            onPick(theme);
          },
        });
      })}
    </div>
  </div>
`;
