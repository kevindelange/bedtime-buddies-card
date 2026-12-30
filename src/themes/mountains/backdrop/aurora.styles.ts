import { css } from "lit";

export const auroraStyles = css`
  /* A layer of its own from the start, so it does not blink on Android; see animal.styles.ts. */
  .aurora {
    will-change: opacity;
    opacity: 0;
    transition: opacity 5s ease;
  }
  .settled .aurora {
    opacity: 1;
  }
  .ribbon {
    transform-box: fill-box;
    transform-origin: 50% 100%;
    animation: ripple 11s ease-in-out infinite alternate;
  }
  .ribbon.late {
    animation-delay: -5s;
    animation-duration: 13s;
  }
  .ribbon.slow {
    animation-duration: 17s;
  }
  @keyframes ripple {
    from {
      transform: translateX(-24px) skewX(-4deg) scaleY(0.94);
    }
    to {
      transform: translateX(24px) skewX(4deg) scaleY(1.06);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ribbon {
      animation: none;
    }
  }
`;
