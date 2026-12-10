import { css } from "lit";

export const landscapeStyles = css`
  .landscape {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    pointer-events: none;
  }

  .glimmer {
    animation: glimmer var(--d) ease-in-out infinite alternate;
  }
  @keyframes glimmer {
    from {
      opacity: 0.25;
    }
    to {
      opacity: 1;
    }
  }

  /* Eases to a new level with every figure done; see renderLandscape. */
  .fades {
    transition: opacity 1.6s ease;
  }

  @media (prefers-reduced-motion: reduce) {
    .glimmer {
      animation-duration: calc(var(--d) * 2.5);
    }
  }
`;
