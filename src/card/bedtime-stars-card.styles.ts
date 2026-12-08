import { css } from "lit";

import { themeButtonStyles } from "../art/theme-button/theme-button.styles";

export const cardStyles = [
  themeButtonStyles,
  css`
    :host {
      display: block;
      height: 100%;
    }
    ha-card {
      height: 100%;
      overflow: hidden;
      border-radius: var(--ha-card-border-radius, 12px);
    }
    .theme-button {
      height: 100%;
    }
  `,
];
