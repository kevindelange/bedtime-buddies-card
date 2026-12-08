import { html, type TemplateResult } from "lit";

const DOTS = [
  { left: "38%", top: "22%", delay: "0s" },
  { left: "58%", top: "70%", delay: "-1.2s" },
  { left: "74%", top: "28%", delay: "-2.4s" },
  { left: "86%", top: "66%", delay: "-0.6s" },
];

/** The twinkling dots in the dashboard card's night sky. */
export const cardDots: TemplateResult = html`${DOTS.map(
  (dot) => html`<span
    class="dot"
    style="left:${dot.left};top:${dot.top};animation-delay:${dot.delay}"
  ></span>`,
)}`;
