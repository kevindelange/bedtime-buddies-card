import { css } from "lit";
import { roundedFont } from "../styles/fonts";

export const gameScreenStyles = css`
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
    background:
      radial-gradient(70% 45% at 50% 42%, rgba(107, 91, 214, 0.28), transparent),
      linear-gradient(#070b2a 0%, #151a52 45%, #2f2766 80%, #45306f 100%);
  }

  .dialog::backdrop {
    background: transparent;
  }

  .stage {
    position: absolute;
    inset: 0;
    touch-action: none;
  }

  svg {
    display: block;
  }

  .sky,
  .fg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
`;
