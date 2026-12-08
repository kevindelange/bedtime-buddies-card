import { css } from "lit";

export const frontStyles = css`
  /* The leaves reach past the viewBox, to the edges of the screen. */
  .fg {
    overflow: visible;
  }

  .sway {
    transform-box: fill-box;
    transform-origin: 50% 100%;
    animation: sway 7s ease-in-out infinite alternate;
  }
  .sway.top {
    transform-origin: 50% 0%;
  }
  .sway.late {
    animation-delay: -3.5s;
  }
  @keyframes sway {
    from {
      transform: rotate(-2deg);
    }
    to {
      transform: rotate(2deg);
    }
  }

  .firefly {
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
    .sway,
    .drift {
      animation: none;
    }
    .pulse {
      animation-duration: 6s;
    }
  }
`;
