import { css } from "lit";

export const backdropStyles = css`
  .dialog {
    background:
      radial-gradient(80% 40% at 50% 72%, rgba(255, 154, 90, 0.18), transparent),
      linear-gradient(#061624 0%, #0a2534 38%, #123b40 66%, #1b4644 100%);
  }

  /* Lined up with the foreground; the landscape reaches past the viewBox to fill the screen. */
  .jungle {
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

  .sunset,
  .dusk {
    transition: opacity 1.6s ease;
  }

  .reflection {
    opacity: 0;
    transition: opacity 3s ease 1s;
  }
  .ending .reflection {
    opacity: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    .glimmer {
      animation-duration: calc(var(--d) * 2.5);
    }
  }
`;
