import { svg, type SVGTemplateResult } from "lit";
import { STAR_POSITIONS } from "../game/hit-test";
import { awakeFace, sleepingFace } from "./faces";
import { sparklePath } from "./sky";

export const starPoints = (outer = 46, inner = 23): string =>
  Array.from({ length: 10 }, (_, i) => {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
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

export type StarLook = "off" | "on" | "watch";

export const POP_SCALES = [1.32, 1.2, 1.1] as const;

const SPARKS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i * Math.PI) / 6;
  const distance = i % 2 === 0 ? 88 : 70;
  return {
    dx: Math.round(Math.cos(angle) * distance),
    dy: Math.round(Math.sin(angle) * distance),
    size: i % 2 === 0 ? 6 : 4,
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
export const renderStar = (index: number, look: StarLook, order?: number): SVGTemplateResult => {
  const pop = order === undefined ? POP_SCALES[0] : (POP_SCALES[order - 1] ?? POP_SCALES[0]);
  const position = STAR_POSITIONS[index] ?? { x: 0, y: 0 };
  const on = look !== "off";
  // One binding: the template minifier drops repeated bindings inside a class attribute.
  const classes = ["star", `star-${index}`, on ? "is-on" : "is-off", look === "watch" ? "is-watch" : ""];
  return svg`
    <g transform="translate(${position.x} ${position.y})">
      <g class=${classes.join(" ").trim()} style="--pop:${pop}">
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
        ${on ? burst : null}
      </g>
    </g>
  `;
};
