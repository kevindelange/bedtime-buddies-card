import { css } from "lit";

export const animalStyles = css`
  .fidget,
  .breathe,
  .settle,
  .tail,
  .wave {
    transform-box: fill-box;
  }

  .pose {
    transition: opacity 0.7s ease;
  }
  .asleep,
  .is-asleep .awake {
    opacity: 0;
  }
  .is-asleep .asleep {
    opacity: 1;
  }

  .fidget {
    transform-origin: 50% 100%;
    animation: fidget 3.2s ease-in-out infinite;
  }
  .animal-1 .fidget {
    animation-delay: -1.1s;
  }
  .animal-2 .fidget {
    animation-delay: -2.2s;
  }
  @keyframes fidget {
    0%,
    100% {
      transform: translateY(0) rotate(0);
    }
    25% {
      transform: translateY(-4px) rotate(-2.5deg);
    }
    75% {
      transform: translateY(-2px) rotate(2.5deg);
    }
  }

  .tail {
    transform-origin: 0% 0%;
    animation: swing 2.8s ease-in-out infinite alternate;
  }
  @keyframes swing {
    from {
      transform: rotate(-8deg);
    }
    to {
      transform: rotate(8deg);
    }
  }

  .wave {
    transform-origin: 0% 100%;
    animation: wave 1.6s ease-in-out infinite alternate;
  }
  @keyframes wave {
    from {
      transform: rotate(-12deg);
    }
    to {
      transform: rotate(14deg);
    }
  }

  .breathe {
    transform-origin: 50% 100%;
    animation: breathe 4.2s ease-in-out infinite;
  }
  @keyframes breathe {
    0%,
    100% {
      transform: scale(1, 1);
    }
    50% {
      transform: scale(1.025, 1.04);
    }
  }

  /* Sinking into the sleeping pose. */
  .is-asleep .settle {
    transform-origin: 50% 100%;
    animation: settle 0.9s ease-out;
  }
  @keyframes settle {
    0% {
      transform: scale(1.08, 0.9);
    }
    45% {
      transform: scale(0.96, 1.05);
    }
    100% {
      transform: scale(1, 1);
    }
  }

  .z {
    opacity: 0;
    transform-box: fill-box;
    transform-origin: center;
  }
  .is-asleep .z {
    animation: float-z 4.5s ease-out infinite;
  }
  .is-asleep .z + .z {
    animation-delay: 1.5s;
  }
  @keyframes float-z {
    0% {
      opacity: 0;
      transform: translate(0, 0) scale(0.7);
    }
    20% {
      opacity: 0.9;
    }
    100% {
      opacity: 0;
      transform: translate(14px, -38px) scale(1.15);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .fidget,
    .tail,
    .wave,
    .breathe,
    .is-asleep .settle,
    .is-asleep .z {
      animation: none;
    }
    .pose {
      transition-duration: 1.2s;
    }
  }
`;
