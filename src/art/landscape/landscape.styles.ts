import { css } from "lit";

export const landscapeStyles = css`
  .landscape {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .landscape > svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
  }

  .twinkle {
    animation: twinkle var(--d) ease-in-out var(--delay, 0s) infinite alternate;
  }
  @keyframes twinkle {
    from {
      opacity: 0.25;
    }
    to {
      opacity: 1;
    }
  }

  /*
   * Eases to a new level with every figure done; see renderLandscape. A layer of its own from the
   * start: one made at the tap has not been drawn yet in its first frame.
   */
  .fades {
    transition: opacity 1.6s ease;
    will-change: opacity;
  }

  @media (prefers-reduced-motion: reduce) {
    .twinkle {
      animation-duration: calc(var(--d) * 2.5);
    }
  }
`;
