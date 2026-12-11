import { css } from "lit";

import { roundedFont } from "../styles/fonts";

/**
 * Like Home Assistant's own tile card, in the colours of the dashboard's theme: a parent taps
 * it, so it fits in with the other cards. Only the icon keeps a little of the night.
 */
export const cardStyles = css`
  :host {
    display: block;
    height: 100%;
    --bedtime-color: 108, 99, 214;
  }
  ha-card {
    height: 100%;
    overflow: hidden;
  }
  .tile {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    height: 100%;
    min-height: 56px;
    margin: 0;
    padding: 10px;
    border: none;
    border-radius: var(--ha-card-border-radius, 12px);
    background: none;
    color: var(--primary-text-color);
    font-family: var(--ha-font-family-body, ${roundedFont});
    text-align: left;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .tile:focus-visible {
    outline: 2px solid var(--primary-color, rgb(var(--bedtime-color)));
    outline-offset: -2px;
  }
  @media (hover: hover) {
    .tile:hover {
      background: rgba(var(--bedtime-color), 0.06);
    }
  }
  .icon {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: rgba(var(--bedtime-color), 0.2);
    color: rgb(var(--bedtime-color));
  }
  .icon svg {
    width: 24px;
    height: 24px;
  }
  .text {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .title,
  .subtitle {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .title {
    font-size: var(--ha-font-size-m, 14px);
    font-weight: var(--ha-font-weight-medium, 500);
    line-height: 20px;
  }
  .subtitle {
    font-size: var(--ha-font-size-s, 12px);
    line-height: 16px;
    color: var(--secondary-text-color);
  }
`;
