import { css } from "lit";

export const slothStyles = css`
  /* Layers of their own from the start, so they do not blink on Android; see star.styles.ts. */
  .sloth,
  .sloth-head {
    will-change: transform;
  }
  .sloth-head {
    transition: transform 2.4s ease-in-out;
  }
  .is-asleep .sloth-head {
    transform: translateY(5px);
  }
  .sloth.is-asleep {
    transform-box: fill-box;
    transform-origin: 50% 100%;
    animation: breathe 4.5s ease-in-out 2.4s infinite;
  }
  @keyframes breathe {
    50% {
      transform: scale(1.012, 1.03);
    }
  }

  .zzz text {
    opacity: 0;
    will-change: transform, opacity;
  }
  .settled .zzz text {
    animation: zzz 4.5s ease-in-out infinite;
  }
  .settled .zzz text:nth-child(2) {
    animation-delay: 1.5s;
  }
  .settled .zzz text:nth-child(3) {
    animation-delay: 3s;
  }
  @keyframes zzz {
    0% {
      opacity: 0;
      transform: translate(0, 0);
    }
    20% {
      opacity: 0.9;
    }
    100% {
      opacity: 0;
      transform: translate(18px, -34px);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .sloth-head {
      transition: none;
    }
    .sloth.is-asleep,
    .settled .zzz text {
      animation: none;
    }
  }
`;
