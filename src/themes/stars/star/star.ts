import { svg, type SVGTemplateResult } from "lit";
import { classMap } from "lit/directives/class-map.js";
import { when } from "lit/directives/when.js";

import type { Figure, FigureLook } from "../../../art/figure";
import type { Point } from "../../../art/layout";
import { sparklePath } from "../../../art/sparkle/sparkle";
import { awakeFace, sleepingFace } from "./faces";

/** In the window, under the moon and clear of the frame. */
export const STAR_POSITIONS: readonly Point[] = [
  { x: 128, y: 372 },
  { x: 200, y: 264 },
  { x: 272, y: 372 },
];

/** Smaller than the moon; the star is drawn at full size, so every part scales with it. */
const STAR_SCALE = 0.74;

export const starPoints = (outer = 46, inner = 23): string =>
  Array.from({ length: 10 }, (_, corner) => {
    const radius = corner % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + (corner * Math.PI) / 5;
    return `${(Math.cos(angle) * radius).toFixed(2)},${(Math.sin(angle) * radius).toFixed(2)}`;
  }).join(" ");

const STAR = starPoints();

export const starDefs = svg`
  <linearGradient id="star-off" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#9aa3d8"></stop>
    <stop offset="1" stop-color="#6670ad"></stop>
  </linearGradient>
  <radialGradient id="star-on" cx=".42" cy=".38" r=".7">
    <stop offset="0" stop-color="#fffbe2"></stop>
    <stop offset=".45" stop-color="#ffe066"></stop>
    <stop offset="1" stop-color="#f7a823"></stop>
  </radialGradient>
  <filter id="halo-blur" x="-1" y="-1" width="3" height="3">
    <feGaussianBlur stdDeviation="14"></feGaussianBlur>
  </filter>
`;

const POP_SCALES = [1.32, 1.2, 1.1] as const;

const SPARKS = Array.from({ length: 12 }, (_, index) => {
  const angle = (index * Math.PI) / 6;
  const far = index % 2 === 0;
  return {
    dx: Math.round(Math.cos(angle) * (far ? 88 : 70)),
    dy: Math.round(Math.sin(angle) * (far ? 88 : 70)),
    size: far ? 6 : 4,
  };
});

const burst = svg`
  <g class="burst">
    <circle class="ring" r="34" fill="none" stroke="#ffe58a" stroke-width="3"></circle>
    ${SPARKS.map(
      (spark) => svg`<path class="spark" d=${sparklePath(spark.size)} fill="#fff3b0"
        style="--dx:${spark.dx}px;--dy:${spark.dy}px"></path>`,
    )}
  </g>
`;

/** `order`: 1, 2 or 3, when this star was switched on. */
const renderStar = (
  { x, y }: Point,
  index: number,
  look: FigureLook,
  order: number | undefined,
): SVGTemplateResult => {
  const pop = POP_SCALES[(order ?? 1) - 1] ?? POP_SCALES[0];
  const on = look !== "waiting";
  const classes = {
    "star": true,
    [`star-${index}`]: true,
    "is-on": on,
    "is-off": !on,
    "is-watch": look === "settled",
  };
  return svg`
    <g transform="translate(${x} ${y}) scale(${STAR_SCALE})">
      <g class=${classMap(classes)} style="--pop:${pop}">
        <g class="pop">
          <circle class="halo" r="60" fill="#ffd54a" filter="url(#halo-blur)"></circle>
          <g class="body-off">
            <polygon points=${STAR} fill="url(#star-off)" stroke="url(#star-off)" stroke-width="16"
              stroke-linejoin="round" opacity=".8"></polygon>
            ${sleepingFace}
          </g>
          <g class="body-on">
            <polygon points=${STAR} fill="url(#star-on)" stroke="url(#star-on)" stroke-width="16"
              stroke-linejoin="round"></polygon>
            ${awakeFace}
          </g>
        </g>
        ${when(on, () => burst)}
      </g>
    </g>
  `;
};

/** `index`: its place in the window, for styles per star (`.star-0`). */
export const starFigure = (at: Point, index: number): Figure => ({
  at,
  render: (look, order) => renderStar(at, index, look, order),
});
