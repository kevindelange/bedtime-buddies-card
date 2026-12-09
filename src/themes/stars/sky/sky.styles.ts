import { css } from "lit";

export const skyStyles = css`
  .dialog {
    background:
      radial-gradient(70% 45% at 50% 42%, rgba(107, 91, 214, 0.2), transparent),
      linear-gradient(#060a24 0%, #121a4c 45%, #2a2c6c 78%, #4a3f80 100%);
  }

  .sky {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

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
