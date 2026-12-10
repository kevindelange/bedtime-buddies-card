import { css } from "lit";

export const skyStyles = css`
  .twinkle {
    animation: twinkle var(--d) ease-in-out var(--delay) infinite alternate;
  }
  @keyframes twinkle {
    from {
      opacity: 0.25;
    }
    to {
      opacity: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .twinkle {
      animation-duration: calc(var(--d) * 2.5);
    }
  }
`;
