import { css } from "lit";

import { TIMELINE } from "../../scene/ending/timeline";

export const moonStyles = css`
  .moon-rock {
    transform-box: fill-box;
    transform-origin: center;
  }

  .moon {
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
