import { css } from "lit";

export const hillStyles = css`
  .hills {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: max(180px, min(29vh, 56vw));
    pointer-events: none;
  }
  .hills .hill {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .hills .tree {
    position: absolute;
    left: 7%;
    bottom: 34%;
    height: 44%;
  }
  .hills .house {
    position: absolute;
    right: 7%;
    bottom: 42%;
    height: 38%;
  }
  .window {
    transition: opacity 1.2s ease;
  }

  .zzz text {
    opacity: 0;
  }
  .settled .zzz text {
    animation: zzz 4.5s ease-in-out infinite;
  }
  .settled .zzz text:nth-child(2) {
    animation-delay: 1.5s;
  }
  .settled .zzz text:nth-child(3) {
    animation-delay: 3s;
  }
  @keyframes zzz {
    0% {
      opacity: 0;
      transform: translate(0, 0);
    }
    20% {
      opacity: 0.9;
    }
    100% {
      opacity: 0;
      transform: translate(18px, -34px);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .settled .zzz text {
      animation: none;
    }
  }
`;
