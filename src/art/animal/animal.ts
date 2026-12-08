import { svg, type SVGTemplateResult } from "lit";
import { classMap } from "lit/directives/class-map.js";

import type { FigureLook } from "../figure";
import type { Point } from "../layout";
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

/** Both poses are always there; the asleep one fades in, so nothing jumps. */
export const animalRenderer = (animals: readonly Animal[]) =>
  (index: number, look: FigureLook): SVGTemplateResult => {
    const animal = animals[index];
    if (!animal) return svg``;
    const classes = { "animal": true, [`animal-${index}`]: true, "is-asleep": look !== "waiting" };
    return svg`
      <g transform="translate(${animal.at.x} ${animal.at.y}) scale(${animal.scale ?? 1})">
        <g class=${classMap(classes)}>
          <g class="pose awake"><g class="fidget">${animal.awake}</g></g>
          <g class="pose asleep">
            <g class="settle"><g class="breathe">${animal.asleep}</g></g>
            ${zzz(animal.z)}
          </g>
        </g>
      </g>
    `;
  };
