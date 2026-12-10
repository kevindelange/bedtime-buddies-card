import { css } from "lit";

export const roomStyles = css`
  .dialog {
    background: #4f473d;
  }

  .room-lamp,
  .room-night,
  .town-lights {
    transition: opacity 1.6s ease;
  }

  /*
   * On a phone there is room above the drawing; where the drawing reaches the top edge, the top
   * of the window moves down so the frame does not stick to it. Units are viewBox units. The
   * scene's stage is the container, so a small preview of the theme looks like a phone.
   */
  @container (min-aspect-ratio: 1/2) {
    .window-top {
      transform: translateY(20px);
    }
  }
  @container (min-aspect-ratio: 400/760) {
    .window-top {
      transform: translateY(40px);
    }
  }
`;
