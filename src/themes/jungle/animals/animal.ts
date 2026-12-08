import { svg, type SVGTemplateResult } from "lit";
import { classMap } from "lit/directives/class-map.js";

import type { Point } from "../../../art/layout";
import type { FigureLook } from "../../theme";
import { monkey } from "./monkey";
import { zzz } from "./parts";
import { tiger } from "./tiger";
import { toucan } from "./toucan";

/** Drawn around 0,0; both poses sit on the same branch. */
export interface Animal {
  at: Point;
  /** Where the "z"s start, relative to `at`. */
  z: Point;
  awake: SVGTemplateResult;
  asleep: SVGTemplateResult;
}

export const ANIMALS: readonly Animal[] = [tiger, monkey, toucan];

export const ANIMAL_POSITIONS: readonly Point[] = ANIMALS.map(({ at }) => at);

/** Both poses are always there; the asleep one fades in, so nothing jumps. */
export const renderAnimal = (index: number, look: FigureLook): SVGTemplateResult => {
  const animal = ANIMALS[index];
  if (!animal) return svg``;
  const classes = { "animal": true, [`animal-${index}`]: true, "is-asleep": look !== "waiting" };
  return svg`
    <g transform="translate(${animal.at.x} ${animal.at.y})">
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
