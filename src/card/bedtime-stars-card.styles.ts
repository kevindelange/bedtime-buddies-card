import { css } from "lit";

import { roundedFont } from "../styles/fonts";

export const cardStyles = css`
  :host {
    display: block;
    height: 100%;
  }
  ha-card {
    height: 100%;
    overflow: hidden;
    border-radius: var(--ha-card-border-radius, 12px);
  }
  button {
    position: relative;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    height: 100%;
    min-height: 56px;
    margin: 0;
    padding: 13px 14px;
    border: none;
    border-radius: var(--ha-card-border-radius, 12px);
    background: radial-gradient(120% 140% at 0% 0%, #3b3290 0%, #1a1d58 55%, #0d1036 100%);
    color: #fff;
    font-family: var(--ha-font-family-body, ${roundedFont});
    text-align: left;
    cursor: pointer;
    overflow: hidden;
    -webkit-tap-highlight-color: transparent;
  }
  button:focus-visible {
    outline: 2px solid var(--primary-color, #fff);
    outline-offset: -4px;
  }
  .mini {
    flex: none;
    width: 52px;
    height: 24px;
  }
  .text {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .title,
  .subtitle {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .title {
    font-size: 14px;
    font-weight: 600;
    line-height: 20px;
  }
  .subtitle {
    font-size: 12px;
    line-height: 16px;
    color: rgba(255, 255, 255, 0.72);
  }
  .chevron {
    flex: none;
    width: 18px;
    height: 18px;
    color: rgba(255, 255, 255, 0.7);
  }
  .dot {
    position: absolute;
    width: 2px;
    height: 2px;
    border-radius: 50%;
    background: #fff;
    opacity: 0.3;
    animation: twinkle 3.6s ease-in-out infinite alternate;
    pointer-events: none;
  }
  @keyframes twinkle {
    to {
      opacity: 0.9;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .dot {
      animation-duration: 9s;
    }
  }
`;
