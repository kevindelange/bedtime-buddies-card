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

  .miss {
    transform-box: fill-box;
    transform-origin: center;
  }

  .miss {
    opacity: 0;
    animation: miss 0.6s ease-out forwards;
  }
  @keyframes miss {
    0% {
      opacity: 0.9;
      transform: scale(0.3);
    }
    100% {
      opacity: 0;
      transform: scale(1.2) rotate(45deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .twinkle {
      animation-duration: calc(var(--d) * 2.5);
    }
  }
`;
