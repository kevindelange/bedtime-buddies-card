import { css } from "lit";

export const shootingStarStyles = css`
  .shooting-star {
    opacity: 0;
  }
  .night .shooting-star {
    animation: shoot 9s linear infinite;
  }
  @keyframes shoot {
    0% {
      opacity: 0;
      transform: translateX(0);
    }
    2% {
      opacity: 1;
    }
    11% {
      opacity: 0;
      transform: translateX(330px);
    }
    100% {
      opacity: 0;
      transform: translateX(330px);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .shooting-star {
      display: none;
    }
  }
`;
