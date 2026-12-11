import { svg, type SVGTemplateResult } from "lit";
import { classMap } from "lit/directives/class-map.js";

import type { Figure, FigureLook } from "../figure";
import type { Point } from "../layout";
import { sparklePath } from "../sparkle/sparkle";
import { zzz } from "./parts";

/** Drawn around 0,0; both poses stand on the same spot. */
export interface Animal {
  at: Point;
  /** 1 by default; the "z"s grow with it. */
  scale?: number;
  /** Where the "z"s start, relative to `at`. */
  z: Point;
  awake: SVGTemplateResult;
  asleep: SVGTemplateResult;
}

/** Where the little stars of the tuck-in float to, from above the head. */
const PUFF = [
  { dx: -40, dy: -44, size: 7 },
  { dx: -14, dy: -66, size: 5.5 },
  { dx: 14, dy: -60, size: 8 },
  { dx: 38, dy: -40, size: 5.5 },
  { dx: -52, dy: -14, size: 5 },
  { dx: 50, dy: -12, size: 5 },
] as const;

/** A soft light behind every animal asleep, so it shows which ones are tucked in. */
export const animalDefs = svg`
  <radialGradient id="animal-nightlight">
    <stop offset="0" stop-color="#ffd98a" stop-opacity=".34"></stop>
    <stop offset=".55" stop-color="#ffc56b" stop-opacity=".12"></stop>
    <stop offset="1" stop-color="#ffc56b" stop-opacity="0"></stop>
  </radialGradient>
`;

/** The moment an animal is tucked in: little stars and one big "Z" float up, once. */
const tuckIn = ({ x, y }: Point): SVGTemplateResult => svg`
  <g class="tuck-in" transform="translate(${x} ${y})">
    ${PUFF.map(({ dx, dy, size }) => svg`<path class="puff" d=${sparklePath(size)}
      style="--dx:${dx}px;--dy:${dy}px"></path>`)}
    <text class="big-z" font-size="30">Z</text>
  </g>
`;

/**
 * Both poses are always there, so nothing jumps: when tucked in, the awake one ducks down at
 * once, the poses swap while both are squashed, and the asleep one bounces back into shape.
 */
const renderAnimal = (animal: Animal, index: number, look: FigureLook): SVGTemplateResult => {
  const classes = { "animal": true, [`animal-${index}`]: true, "is-asleep": look !== "waiting" };
  return svg`
    <g transform="translate(${animal.at.x} ${animal.at.y}) scale(${animal.scale ?? 1})">
      <g class=${classMap(classes)}>
        <circle class="nightlight" r="66" fill="url(#animal-nightlight)"></circle>
        <g class="pose awake">
          <g class="dip"><g class="fidget">${animal.awake}</g></g>
        </g>
        <g class="pose asleep">
          <g class="settle"><g class="breathe">${animal.asleep}</g></g>
          ${zzz(animal.z)}
        </g>
        ${tuckIn(animal.z)}
      </g>
    </g>
  `;
};

/** `index`: its place in the theme, for styles per animal (`.animal-0`). */
export const animalFigure = (animal: Animal, index: number): Figure => ({
  at: animal.at,
  render: (look) => renderAnimal(animal, index, look),
});
