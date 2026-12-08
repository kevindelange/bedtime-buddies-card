import { css } from "lit";

export const goodnightStyles = css`
  .goodnight {
    opacity: 0;
    transition: opacity 1.6s ease;
  }
  .ending .goodnight {
    opacity: 1;
  }
  .ending .goodnight-sub {
    opacity: 0.8;
    transition-delay: 1.2s;
  }
`;
