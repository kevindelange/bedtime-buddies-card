import { html, svg, type SVGTemplateResult, type TemplateResult } from "lit";

import { FIGURE_COUNT } from "../../config/defaults";
import { range } from "../../utils/numbers";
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

/** From one side of the widest screen to the other, `step` apart, `margin` inside the edges. */
export const across = (step: number, margin = 300): number[] =>
  range(LEFT + margin, step, Math.ceil((WIDTH - 2 * margin) / step) + 1);

/** One value per number of figures done, from none to all; out of range keeps to the ends. */
export const byFiguresDone = (values: readonly number[]) => (done: number): number =>
  values[Math.max(0, Math.min(FIGURE_COUNT, done))] ?? 0;

/** x, y, radius, and how long one twinkle takes in seconds; optionally where it starts in it. */
export type SkyStar = readonly [number, number, number, number, number?];

/** Stars beside the viewBox, seeded, for wide screens: `margin` clear of it, `height` deep. */
export const wideSkyStars = (seed: number, margin: number, height: number): SkyStar[] => {
  const random = mulberry32(seed);
  return Array.from({ length: 16 }, (_, index) => {
    const left = index % 2 === 0;
    const x = (left ? -REACH : VIEWBOX.width + margin) + random() * (REACH - margin);
    return [x, 10 + random() * height, 0.8 + random(), 2.6 + random() * 2.6] as const;
  });
};

export const skyStars = (stars: readonly SkyStar[]): SVGTemplateResult => svg`
  <g fill="#fff">
    ${stars.map(([x, y, radius, duration, delay = 0]) => svg`<circle class="twinkle" cx=${x} cy=${y}
      r=${radius} style="--d:${duration}s;--delay:${delay}s"></circle>`)}
  </g>
`;

/** How far the landscape has darkened, by the number of figures done; see `dusk`. */
export const duskLevel = byFiguresDone([0, 0.12, 0.22, 0.3]);

/**
 * Shows `content` as bright as the level of that name, and eases to every new level; the levels
 * are set by renderLandscape.
 */
export const atLevel = (name: string, content: SVGTemplateResult): SVGTemplateResult =>
  svg`<g class="fades" style="opacity:var(--${name})">${content}</g>`;

/** Darkens the whole landscape a little more with every figure done (level `dusk`). */
export const dusk = (color: string): SVGTemplateResult => atLevel("dusk", svg`
  <rect x=${LEFT} y="-400" width=${WIDTH} height="1700" fill=${color}></rect>
`);

/**
 * Behind the foreground and drawn like it (`meet`), so the two line up; the drawing reaches past
 * the viewBox to fill the screen.
 *
 * What changes with every figure done, such as the last light or the dusk, is a level: set here
 * as a custom property (`{ dusk: 0.12 }` becomes `--dusk`) and shown with `atLevel("dusk", …)`.
 * So the drawing itself never changes.
 */
export const renderLandscape = (
  drawing: SVGTemplateResult,
  levels: Readonly<Record<string, number>> = {},
): TemplateResult => html`
  <svg class="landscape" viewBox=${VIEWBOX_ATTRIBUTE} preserveAspectRatio="xMidYMid meet"
    aria-hidden="true" style=${Object.entries(levels).map(([name, value]) => `--${name}:${value}`)
      .join(";")}>
    ${drawing}
  </svg>
`;
