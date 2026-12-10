import { css } from "lit";

export const pickerStyles = css`
  .choosing {
    background:
      radial-gradient(70% 45% at 50% 42%, rgba(107, 91, 214, 0.2), transparent),
      linear-gradient(#070b2a 0%, #151a52 60%, #2f2766 100%);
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
   * One row: side by side in the middle when they fit, otherwise swiped through, each snapping
   * into place, with the next one peeking in. Never taller than the screen allows.
   */
  .choices {
    --edge: 20px;
    --tile: min(220px, calc((100vw - 2 * var(--edge)) * 0.62), calc((100dvh - 230px) * 0.53));
    display: flex;
    gap: 16px;
    padding: 8px calc(env(safe-area-inset-right, 0px) + var(--edge)) 8px
      calc(env(safe-area-inset-left, 0px) + var(--edge));
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scroll-padding-inline: var(--edge);
    scrollbar-width: none;
    touch-action: pan-x;
  }
  .choices::-webkit-scrollbar {
    display: none;
  }
  .choice:first-child {
    margin-left: auto;
  }
  .choice:last-child {
    margin-right: auto;
  }
  .choice {
    flex: none;
    scroll-snap-align: start;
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
