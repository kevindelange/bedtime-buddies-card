import type { SVGTemplateResult } from "lit";

import type { Point } from "./layout";

/** Before its tap, after it, and once the scene has settled at the end. */
export type FigureLook = "waiting" | "done" | "settled";

/** One of the three figures of a theme: where it stands, and how it is drawn. */
export interface Figure {
  /** In viewBox units; a touch within HIT_RADIUS of it counts. */
  at: Point;
  /** `order`: 1-based, when this figure was tapped. */
  render: (look: FigureLook, order: number | undefined) => SVGTemplateResult;
}
