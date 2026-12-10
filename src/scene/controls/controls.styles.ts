import { css } from "lit";

export const controlsStyles = css`
  .controls {
    position: absolute;
    top: calc(env(safe-area-inset-top, 0px) + 8px);
    display: flex;
    gap: 8px;
    align-items: flex-start;
  }
  .controls.start {
    left: calc(env(safe-area-inset-left, 0px) + 8px);
  }
  .controls.end {
    right: calc(env(safe-area-inset-right, 0px) + 8px);
  }
  .controls button {
    width: 44px;
    height: 44px;
    padding: 0;
    border: none;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.08);
    color: rgba(255, 255, 255, 0.55);
    display: grid;
    place-items: center;
    cursor: pointer;
    touch-action: manipulation;
  }
  .controls button:focus-visible {
    outline: 2px solid rgba(255, 255, 255, 0.8);
    outline-offset: 2px;
  }
  .controls .warning {
    color: rgba(255, 207, 92, 0.8);
  }
  .controls svg {
    width: 22px;
    height: 22px;
  }
  .panel {
    position: absolute;
    top: calc(env(safe-area-inset-top, 0px) + 60px);
    right: calc(env(safe-area-inset-right, 0px) + 8px);
    max-width: min(300px, calc(100vw - 32px));
    padding: 12px 14px;
    border-radius: 12px;
    background: rgba(16, 14, 48, 0.96);
    color: rgba(255, 255, 255, 0.85);
    font-size: 13px;
    line-height: 1.4;
    user-select: text;
    -webkit-user-select: text;
  }
  .panel strong {
    display: block;
    margin-bottom: 4px;
    font-size: 14px;
  }
  .panel ul {
    margin: 8px 0 0;
    padding-left: 18px;
  }
  .panel li {
    word-break: break-word;
  }
`;
