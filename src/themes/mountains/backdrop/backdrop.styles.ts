import { css } from "lit";

export const backdropStyles = css`
  .dialog {
    background: linear-gradient(#060a24 0%, #121a4c 40%, #1a2052 60%, #11163e 100%);
  }

  .alpenglow {
    opacity: var(--glow);
    transition: opacity 1.6s ease;
  }
`;
