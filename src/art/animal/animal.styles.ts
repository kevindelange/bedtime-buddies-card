import { css } from "lit";

export const animalStyles = css`
  .fidget,
  .breathe,
  .settle,
  .dip,
  .tail,
  .wave,
  .puff,
  .big-z {
    transform-box: fill-box;
  }

  /*
   * Layers of their own from the start: Chrome gives what starts or stops moving a layer, and on
   * Android a new layer is missing from its first frame, so it blinked.
   */
  .pose,
  .nightlight {
    will-change: opacity;
  }
  .settle,
  .dip {
    will-change: transform;
  }
  .puff,
  .big-z,
  .z {
    will-change: transform, opacity;
  }

  /*
   * Tucked in, as one movement: the awake pose ducks down at once, the poses swap at the lowest
   * point, where both are squashed and no ghost of the other shows, and the asleep one bounces
   * back. The swap (0.17–0.22 s) falls where dip has bottomed out and settle still holds the
   * same squash.
   */
  .pose {
    transition: opacity 0.05s linear 0.17s;
  }
  .asleep,
  .is-asleep .awake {
    opacity: 0;
  }
  .is-asleep .asleep {
    opacity: 1;
  }

  .is-asleep .dip {
    transform-origin: 50% 100%;
    animation: dip 0.2s ease-out forwards;
  }
  @keyframes dip {
    to {
      transform: scale(1.12, 0.8);
    }
  }

  .nightlight {
    opacity: 0;
    transition: opacity 1.6s ease 0.2s;
  }
  .is-asleep .nightlight {
    opacity: 1;
  }

  .puff {
    opacity: 0;
    fill: #fff3c4;
    transform-origin: center;
  }
  .is-asleep .puff {
    animation: puff 1.6s ease-out 0.1s both;
  }
  @keyframes puff {
    0% {
      opacity: 0;
      transform: translate(0, 0) scale(0.4);
    }
    25% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      transform: translate(var(--dx), var(--dy)) scale(1);
    }
  }

  .big-z {
    opacity: 0;
    fill: #fff6d5;
    font-weight: 700;
    transform-origin: center;
  }
  .is-asleep .big-z {
    animation: big-z 2.4s ease-out 0.25s both;
  }
  @keyframes big-z {
    0% {
      opacity: 0;
      transform: translate(0, 0) scale(0.5);
    }
    25% {
      opacity: 1;
      transform: translate(4px, -10px) scale(1.1);
    }
    100% {
      opacity: 0;
      transform: translate(20px, -64px) scale(1);
    }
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

  /* Picks up the squash of dip, holds it through the swap, then bounces back into shape. */
  .is-asleep .settle {
    transform-origin: 50% 100%;
    animation: settle 0.85s both;
  }
  @keyframes settle {
    0%,
    28% {
      transform: scale(1.12, 0.8);
      animation-timing-function: ease-out;
    }
    55% {
      transform: scale(0.95, 1.07);
      animation-timing-function: ease-in-out;
    }
    78% {
      transform: scale(1.02, 0.98);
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
    .is-asleep .dip,
    .is-asleep .z,
    .is-asleep .puff,
    .is-asleep .big-z {
      animation: none;
    }
    .pose {
      transition-duration: 1.2s;
      transition-delay: 0s;
    }
  }
`;
