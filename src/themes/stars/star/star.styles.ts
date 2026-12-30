import { css } from "lit";

export const starStyles = css`
  .star,
  .pop,
  .ring,
  .spark {
    transform-box: fill-box;
    transform-origin: center;
  }

  .is-off {
    animation: wiggle 3.2s ease-in-out infinite;
  }
  .star-1 {
    animation-delay: -1.07s;
  }
  .star-2 {
    animation-delay: -2.13s;
  }
  @keyframes wiggle {
    0%,
    100% {
      transform: translateY(-5px) rotate(-3deg);
    }
    50% {
      transform: translateY(5px) rotate(3deg);
    }
  }
  .is-on .pop {
    animation: pop 0.7s ease-out;
  }
  @keyframes pop {
    0% {
      transform: scale(1);
    }
    35% {
      transform: scale(var(--pop, 1.32));
    }
    65% {
      transform: scale(calc(1 - (var(--pop, 1.32) - 1) / 4));
    }
    100% {
      transform: scale(1);
    }
  }
  /*
   * Layers of their own from the start: Chrome gives what starts or stops moving a layer, and on
   * Android a new layer is missing from its first frame, so it blinked.
   */
  .halo,
  .body-on,
  .body-off {
    transition: opacity 0.35s ease;
    will-change: opacity;
  }
  .halo,
  .body-on {
    opacity: 0;
  }
  .is-on .halo {
    opacity: 0.55;
  }
  .is-on .body-on {
    opacity: 1;
  }
  .is-on .body-off {
    opacity: 0;
  }
  /* Slow, so the eyes never jump. */
  .eyes,
  .glints {
    transition: transform 4s ease-in-out;
    will-change: transform;
  }
  .is-watch .eyes {
    transform: translateY(1.6px);
  }
  .is-watch .glints {
    transform: translate(-0.7px, 2.8px);
  }

  .spark {
    opacity: 0;
    animation: spark 0.9s ease-out forwards;
  }
  @keyframes spark {
    0% {
      opacity: 1;
      transform: translate(0, 0) scale(0.4);
    }
    70% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      transform: translate(var(--dx), var(--dy)) scale(1);
    }
  }
  .ring {
    opacity: 0;
    animation: ring 0.8s ease-out forwards;
  }
  @keyframes ring {
    0% {
      opacity: 0.9;
      transform: scale(0.6);
    }
    100% {
      opacity: 0;
      transform: scale(2.3);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .is-off,
    .is-on .pop {
      animation: none;
    }
    .spark,
    .ring {
      display: none;
    }
  }
`;
