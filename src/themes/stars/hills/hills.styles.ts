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
  .hills .trees {
    position: absolute;
    left: 3%;
    bottom: 40%;
    height: 44%;
  }
  .hills .house {
    position: absolute;
    right: 7%;
    bottom: 50%;
    height: 38%;
  }
  .afterglow {
    position: absolute;
    left: -10%;
    right: -10%;
    bottom: 55%;
    height: 90%;
    background: radial-gradient(50% 50% at 50% 70%, rgba(255, 159, 168, 0.42),
      rgba(215, 127, 176, 0.16) 50%, transparent);
    transition: opacity 1.6s ease;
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
