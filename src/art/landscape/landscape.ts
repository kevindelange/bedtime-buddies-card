import { html, svg, type SVGTemplateResult, type TemplateResult } from "lit";

import { FIGURE_COUNT } from "../../config/defaults";
import { mulberry32 } from "../../utils/random";
import { VIEWBOX, VIEWBOX_ATTRIBUTE } from "../layout";

/**
 * How far a landscape reaches past each side of the viewBox, for wide screens. On a phone none
 * of it shows; a 21:9 screen needs about 700.
 */
export const REACH = 720;

/** Where a landscape's sky and dusk start and how wide they are, with room to spare. */
export const LEFT = -REACH - 400;
export const WIDTH = VIEWBOX.width + 2 * REACH + 800;

/** One value per number of figures done, from none to all; out of range keeps to the ends. */
export const byFiguresDone = (values: readonly number[]) => (done: number): number =>
  values[Math.max(0, Math.min(FIGURE_COUNT, done))] ?? 0;

/** x, y, radius and twinkle duration in seconds. */
export type SkyStar = readonly [number, number, number, number];

/** Stars beside the viewBox, seeded, for wide screens: `margin` clear of it, `height` deep. */
export const wideSkyStars = (seed: number, margin: number, height: number): SkyStar[] => {
  const random = mulberry32(seed);
  return Array.from({ length: 16 }, (_, i) => {
    const left = i % 2 === 0;
    const x = (left ? -REACH : VIEWBOX.width + margin) + random() * (REACH - margin);
    return [x, 10 + random() * height, 0.8 + random(), 2.6 + random() * 2.6] as const;
  });
};

export const skyStars = (stars: readonly SkyStar[]): SVGTemplateResult => svg`
  <g fill="#fff">
    ${stars.map(([x, y, r, d]) => svg`<circle class="glimmer" cx=${x} cy=${y} r=${r}
      style="--d:${d}s"></circle>`)}
  </g>
`;

/** Darkens the whole landscape a little more with every figure done. */
export const dusk = (color: string, opacity: number): SVGTemplateResult => svg`
  <rect class="dusk" x=${LEFT} y="-400" width=${WIDTH} height="1700" fill=${color}
    style="opacity:${opacity}"></rect>
`;

/**
 * Behind the foreground and drawn like it (`meet`), so the two line up; the drawing reaches past
 * the viewBox to fill the screen. `style` sets custom properties for the theme's styles.
 */
export const renderLandscape = (drawing: SVGTemplateResult, style = ""): TemplateResult => html`
  <svg class="landscape" viewBox=${VIEWBOX_ATTRIBUTE} preserveAspectRatio="xMidYMid meet"
    aria-hidden="true" style=${style}>
    ${drawing}
  </svg>
`;
