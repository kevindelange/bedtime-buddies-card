import { css } from "lit";

/** The lines rise a little as they fade in; transform units are viewBox units here. */
export const goodnightStyles = css`
  /* A layer of its own from the start, so it does not blink on Android; see star.styles.ts. */
  .goodnight {
    will-change: transform, opacity;
    opacity: 0;
    transform: translateY(14px);
    transition:
      opacity 1.6s ease,
      transform 2.2s ease-out;
  }
  .ending .goodnight {
    opacity: 1;
    transform: none;
  }
  .ending .goodnight-sub {
    opacity: 0.8;
    transition-delay: 1.2s;
  }
  @media (prefers-reduced-motion: reduce) {
    .goodnight {
      transform: none;
    }
  }
`;
