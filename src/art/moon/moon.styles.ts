import { css } from "lit";

import { TIMELINE } from "../../ritual/timeline";

export const moonStyles = css`
  .moon-rock {
    transform-box: fill-box;
    transform-origin: center;
  }

  /* A layer of its own from the start, so it does not blink on Android; see star.styles.ts. */
  .moon {
    will-change: transform, opacity;
    opacity: 0;
    transform: translateY(46px);
    transition:
      opacity ${TIMELINE.moonRiseDuration}ms ease-out,
      transform ${TIMELINE.moonRiseDuration}ms ease-out;
  }
  .ending .moon {
    opacity: 1;
    transform: none;
  }
  .moon-rock {
    animation: rock 6s ease-in-out infinite;
  }
  @keyframes rock {
    0%,
    100% {
      transform: rotate(-5deg);
    }
    50% {
      transform: rotate(5deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .moon-rock {
      animation: none;
    }
    .moon {
      transform: none;
    }
  }
`;
