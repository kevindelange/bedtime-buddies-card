import { css } from "lit";

import { roundedFont } from "../styles/fonts";

export const sceneStyles = css`
  :host {
    position: fixed;
    inset: 0;
    z-index: 10000;
    display: block;
    color: #fff;
    font-family: ${roundedFont};
    touch-action: none;
    overscroll-behavior: none;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
    -webkit-tap-highlight-color: transparent;
  }

  .dialog {
    position: fixed;
    inset: 0;
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    max-width: none;
    max-height: none;
    margin: 0;
    padding: 0;
    border: 0;
    color: inherit;
    overflow: hidden;
    outline: none;
    background: #070b2a;
  }

  .dialog::backdrop {
    background: transparent;
  }

  /* A container, so themes size and place things by the stage, also in a small preview. */
  .stage {
    position: absolute;
    inset: 0;
    touch-action: none;
    container-type: size;
  }

  svg {
    display: block;
  }

  .foreground {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  /*
   * Layers of their own: the moon and the end text move while the figures are on screen, and on
   * Android parts of a drawing that is redrawn with every frame flashed black.
   */
  .scenery-layer,
  .extra-layer {
    will-change: transform;
  }
`;
