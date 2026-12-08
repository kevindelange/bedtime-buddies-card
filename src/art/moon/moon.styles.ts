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
  .moon-up .moon {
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

  .shooting-star {
    opacity: 0;
  }
  .shooting .shooting-star {
    animation: shoot ${TIMELINE.shootingStarLoop}ms linear infinite;
  }
  @keyframes shoot {
    0% {
      opacity: 0;
      transform: translateX(0);
    }
    2% {
      opacity: 1;
    }
    11% {
      opacity: 0;
      transform: translateX(330px);
    }
    100% {
      opacity: 0;
      transform: translateX(330px);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .moon-rock {
      animation: none;
    }
    .shooting-star {
      display: none;
    }
    .moon {
      transform: none;
    }
  }
`;
