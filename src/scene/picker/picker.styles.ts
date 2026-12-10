import { css } from "lit";

export const pickerStyles = css`
  /* Neutral and dark, so it goes with every theme and lets their own colours speak. */
  .choosing {
    background:
      radial-gradient(80% 50% at 50% 50%, rgba(255, 248, 235, 0.06), transparent),
      linear-gradient(#1b1a1f 0%, #121115 100%);
  }
  .picker {
    position: absolute;
    inset: 0;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 24px;
    padding:
      calc(env(safe-area-inset-top, 0px) + 72px)
      0
      calc(env(safe-area-inset-bottom, 0px) + 32px);
  }
  .picker-heading {
    margin: 0 20px;
    font-size: 18px;
    font-weight: 600;
    text-align: center;
    color: rgba(255, 255, 255, 0.85);
  }
  /*
   * One row to swipe through, the chosen one always snapping into the middle, the others
   * peeking in beside it. Never taller than the screen allows.
   */
  .choices {
    position: relative;
    --tile: min(220px, calc(100vw * 0.58), calc((100dvh - 230px) * 0.53));
    display: flex;
    gap: 16px;
    padding: 8px calc(50% - var(--tile) / 2);
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
    touch-action: pan-x;
  }
  .choices::-webkit-scrollbar {
    display: none;
  }
  .choice {
    flex: none;
    scroll-snap-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    margin: 0;
    padding: 0;
    border: none;
    background: none;
    color: #fff;
    font: inherit;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  /* Off screen, a preview is not drawn and does not animate. */
  .preview {
    content-visibility: auto;
    width: var(--tile);
    aspect-ratio: 400 / 760;
    border-radius: 22px;
    box-shadow:
      0 0 0 1px rgba(255, 255, 255, 0.14),
      0 12px 32px rgba(0, 0, 0, 0.45);
    transition: transform 0.15s ease;
  }
  .choice:active .preview {
    transform: scale(0.97);
  }
  .choice:focus-visible {
    outline: none;
  }
  .choice:focus-visible .preview {
    box-shadow:
      0 0 0 3px #fff,
      0 12px 32px rgba(0, 0, 0, 0.45);
  }
  .name {
    font-size: 17px;
    font-weight: 600;
    letter-spacing: 0.01em;
  }
  @media (prefers-reduced-motion: reduce) {
    .preview {
      transition: none;
    }
  }
`;
