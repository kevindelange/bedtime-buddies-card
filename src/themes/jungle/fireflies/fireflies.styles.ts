import { css } from "lit";

export const fireflyStyles = css`
  /* A layer of its own from the start, so it does not blink on Android; see animal.styles.ts. */
  .firefly {
    will-change: opacity;
    opacity: 0;
    transition: opacity 1.4s ease var(--delay);
  }
  .settled .firefly {
    opacity: 1;
  }
  .drift {
    animation: drift var(--d) ease-in-out infinite alternate;
  }
  @keyframes drift {
    from {
      transform: translate(0, 0);
    }
    50% {
      transform: translate(var(--dx), calc(var(--dy) * -1));
    }
    to {
      transform: translate(calc(var(--dx) * -0.6), var(--dy));
    }
  }
  .pulse {
    animation: pulse 2.6s ease-in-out var(--delay) infinite alternate;
  }
  @keyframes pulse {
    from {
      opacity: 0.45;
    }
    to {
      opacity: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .drift {
      animation: none;
    }
    .pulse {
      animation-duration: 6s;
    }
  }
`;
