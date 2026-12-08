import { css } from "lit";

export const skyStyles = css`
  .dialog {
    background:
      radial-gradient(70% 45% at 50% 42%, rgba(107, 91, 214, 0.28), transparent),
      linear-gradient(#070b2a 0%, #151a52 45%, #2f2766 80%, #45306f 100%);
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
