import { css } from "lit";
import { TIMELINE } from "../game/timeline";
import { roundedFont } from "./fonts";

export const gameStyles = css`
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

  .hills {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: max(180px, min(29vh, 56vw));
    pointer-events: none;
  }
  .hills .hill {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .hills .tree {
    position: absolute;
    left: 7%;
    bottom: 34%;
    height: 44%;
  }
  .hills .house {
    position: absolute;
    right: 7%;
    bottom: 42%;
    height: 38%;
  }
  .window {
    transition: opacity 1.2s ease;
  }

  .twinkle {
    animation: twinkle var(--d) ease-in-out var(--delay) infinite alternate;
  }
  @keyframes twinkle {
    from {
      opacity: 0.25;
    }
    to {
      opacity: 1;
    }
  }

  .star,
  .pop,
  .ring,
  .spark,
  .miss,
  .moon-rock {
    transform-box: fill-box;
    transform-origin: center;
  }
  .is-off {
    animation: wiggle 3.2s ease-in-out infinite;
  }
  .star-1 {
    animation-delay: -1.07s;
  }
  .star-2 {
    animation-delay: -2.13s;
  }
  @keyframes wiggle {
    0%,
    100% {
      transform: translateY(-5px) rotate(-3deg);
    }
    50% {
      transform: translateY(5px) rotate(3deg);
    }
  }
  .is-on .pop {
    animation: pop 0.7s ease-out;
  }
  @keyframes pop {
    0% {
      transform: scale(1);
    }
    35% {
      transform: scale(var(--pop, 1.32));
    }
    65% {
      transform: scale(calc(1 - (var(--pop, 1.32) - 1) / 4));
    }
    100% {
      transform: scale(1);
    }
  }
  .halo,
  .body-on,
  .body-off {
    transition: opacity 0.35s ease;
  }
  .halo,
  .body-on {
    opacity: 0;
  }
  .is-on .halo {
    opacity: 0.55;
  }
  .is-on .body-on {
    opacity: 1;
  }
  .is-on .body-off {
    opacity: 0;
  }
  /* Slow, so the eyes never jump. */
  .eyes,
  .glints {
    transition: transform 4s ease-in-out;
  }
  .is-watch .eyes {
    transform: translateY(1.6px);
  }
  .is-watch .glints {
    transform: translate(-0.7px, 2.8px);
  }

  .spark {
    opacity: 0;
    animation: spark 0.9s ease-out forwards;
  }
  @keyframes spark {
    0% {
      opacity: 1;
      transform: translate(0, 0) scale(0.4);
    }
    70% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      transform: translate(var(--dx), var(--dy)) scale(1);
    }
  }
  .ring {
    opacity: 0;
    animation: ring 0.8s ease-out forwards;
  }
  @keyframes ring {
    0% {
      opacity: 0.9;
      transform: scale(0.6);
    }
    100% {
      opacity: 0;
      transform: scale(2.3);
    }
  }
  .miss {
    opacity: 0;
    animation: miss 0.6s ease-out forwards;
  }
  @keyframes miss {
    0% {
      opacity: 0.9;
      transform: scale(0.3);
    }
    100% {
      opacity: 0;
      transform: scale(1.2) rotate(45deg);
    }
  }

  .moon {
    opacity: 0;
    transform: translateY(46px);
    transition:
      opacity ${TIMELINE.moonRiseDuration}ms ease-out,
      transform ${TIMELINE.moonRiseDuration}ms ease-out;
  }
  .moon-up .moon {
    opacity: 1;
    transform: none;
  }
  .moon-rock {
    animation: rock 6s ease-in-out infinite;
  }
  @keyframes rock {
    0%,
    100% {
      transform: rotate(-5deg);
    }
    50% {
      transform: rotate(5deg);
    }
  }
  .zzz text {
    opacity: 0;
  }
  .settled .zzz text {
    animation: zzz 4.5s ease-in-out infinite;
  }
  .settled .zzz text:nth-child(2) {
    animation-delay: 1.5s;
  }
  .settled .zzz text:nth-child(3) {
    animation-delay: 3s;
  }
  @keyframes zzz {
    0% {
      opacity: 0;
      transform: translate(0, 0);
    }
    20% {
      opacity: 0.9;
    }
    100% {
      opacity: 0;
      transform: translate(18px, -34px);
    }
  }
  .goodnight {
    opacity: 0;
    transition: opacity 1.6s ease;
  }
  .moon-up .goodnight {
    opacity: 1;
  }
  .moon-up .goodnight-sub {
    opacity: 0.8;
    transition-delay: 1.2s;
  }
  .shooting-star {
    opacity: 0;
  }
  .shooting .shooting-star {
    animation: shoot ${TIMELINE.shootingStarLoop}ms linear infinite;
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

  .controls {
    position: absolute;
    top: calc(env(safe-area-inset-top, 0px) + 8px);
    right: calc(env(safe-area-inset-right, 0px) + 8px);
    display: flex;
    gap: 8px;
    align-items: flex-start;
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

  @media (prefers-reduced-motion: reduce) {
    .is-off,
    .is-on .pop,
    .moon-rock,
    .settled .zzz text {
      animation: none;
    }
    .spark,
    .ring,
    .shooting-star {
      display: none;
    }
    .twinkle {
      animation-duration: calc(var(--d) * 2.5);
    }
    .moon {
      transform: none;
    }
  }
`;
