/** The foreground drawing's coordinate system; the hit test uses the same units. */

export interface Point {
  x: number;
  y: number;
}

export const VIEWBOX = { width: 400, height: 760 } as const;

export const VIEWBOX_ATTRIBUTE = `0 0 ${VIEWBOX.width} ${VIEWBOX.height}`;
