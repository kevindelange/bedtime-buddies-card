import { css } from "lit";

export const sparkleStyles = css`
  .miss {
    transform-box: fill-box;
    transform-origin: center;
  }

  .miss {
    opacity: 0;
    animation: miss 0.6s ease-out forwards;
  }
  @keyframes miss {
    0% {
      opacity: 0.9;
      transform: scale(0.3);
    }
    100% {
      opacity: 0;
      transform: scale(1.2) rotate(45deg);
    }
  }
`;
