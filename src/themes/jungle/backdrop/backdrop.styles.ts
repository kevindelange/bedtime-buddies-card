import { css } from "lit";

export const backdropStyles = css`
  .dialog {
    background:
      radial-gradient(80% 40% at 50% 72%, rgba(255, 154, 90, 0.18), transparent),
      linear-gradient(#061624 0%, #0a2534 38%, #123b40 66%, #1b4644 100%);
  }

  .sunset {
    transition: opacity 1.6s ease;
  }
`;
