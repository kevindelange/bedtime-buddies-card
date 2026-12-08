import { html, type SVGTemplateResult, type TemplateResult } from "lit";

import { chevronIcon } from "../icons";

const DOTS = [
  { left: "38%", top: "22%", delay: "0s" },
  { left: "58%", top: "70%", delay: "-1.2s" },
  { left: "74%", top: "28%", delay: "-2.4s" },
  { left: "86%", top: "66%", delay: "-0.6s" },
];

const dots: TemplateResult = html`${DOTS.map(
  (dot) => html`<span
    class="dot"
    style="left:${dot.left};top:${dot.top};animation-delay:${dot.delay}"
  ></span>`,
)}`;

export interface ThemeButtonOptions {
  /** A theme's colors and little figures. */
  theme: { swatch: string; icon: SVGTemplateResult };
  title: string;
  subtitle: string;
  label: string;
  onClick: () => void;
}

/** The dashboard card, and each choice when a parent picks a theme: in the theme's colors. */
export const renderThemeButton = ({
  theme,
  title,
  subtitle,
  label,
  onClick,
}: ThemeButtonOptions): TemplateResult => html`
  <button
    type="button"
    class="theme-button"
    style="background:${theme.swatch}"
    aria-label=${label}
    @click=${onClick}
  >
    ${dots} ${theme.icon}
    <span class="text">
      <span class="title">${title}</span>
      <span class="subtitle">${subtitle}</span>
    </span>
    ${chevronIcon}
  </button>
`;
