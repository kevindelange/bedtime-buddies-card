import { css } from "lit";

export const cornerStyles = css`
  /*
   * 200 viewBox units at the scene's scale: min(width / 400, height / 760) per unit. Container
   * units, so a small preview of the theme has small leaves too.
   */
  .corner {
    position: absolute;
    width: min(50cqw, 26.3cqh);
    height: min(50cqw, 26.3cqh);
    overflow: visible;
    pointer-events: none;
  }
  .corner.top {
    top: 0;
  }
  .corner.bottom {
    bottom: 0;
  }
  .corner.left {
    left: 0;
  }
  .corner.right {
    right: 0;
  }
  .corner.top.left {
    transform: scaleY(-1);
  }
  .corner.top.right {
    transform: scale(-1, -1);
  }
  .corner.bottom.right {
    transform: scaleX(-1);
  }

  .leaf-shadow {
    fill: #020b0b;
    opacity: 0.18;
  }

  /* Around the base of the leaf, in the corner. */
  .sway {
    transform-box: fill-box;
    transform-origin: 0% 100%;
    animation: sway 7s ease-in-out infinite alternate;
  }
  .sway.late {
    animation-delay: -3.5s;
  }
  .right .sway {
    animation-duration: 8s;
  }
  @keyframes sway {
    from {
      transform: rotate(-2deg);
    }
    to {
      transform: rotate(2deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .sway {
      animation: none;
    }
  }
`;
