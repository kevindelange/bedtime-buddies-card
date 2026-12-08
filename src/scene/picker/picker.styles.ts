import { css } from "lit";

import { themeButtonStyles } from "../../art/theme-button/theme-button.styles";

export const pickerStyles = [
  themeButtonStyles,
  css`
    .choosing {
      background:
        radial-gradient(70% 45% at 50% 42%, rgba(107, 91, 214, 0.2), transparent),
        linear-gradient(#070b2a 0%, #151a52 60%, #2f2766 100%);
    }
    .picker {
      position: absolute;
      inset: 0;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 16px;
      max-width: 440px;
      margin: 0 auto;
      padding:
        calc(env(safe-area-inset-top, 0px) + 72px)
        calc(env(safe-area-inset-right, 0px) + 20px)
        calc(env(safe-area-inset-bottom, 0px) + 24px)
        calc(env(safe-area-inset-left, 0px) + 20px);
    }
    .picker-heading {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      text-align: center;
      color: rgba(255, 255, 255, 0.85);
    }
    .choices {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .choices .theme-button {
      min-height: 72px;
      border-radius: 16px;
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.1);
    }
  `,
];
