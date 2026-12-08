/** The foreground drawing's coordinate system; the hit test uses the same units. */

export interface Point {
  x: number;
  y: number;
}

export const VIEWBOX = { width: 400, height: 760 } as const;

export const VIEWBOX_ATTRIBUTE = `0 0 ${VIEWBOX.width} ${VIEWBOX.height}`;

export const STAR_POSITIONS: readonly Point[] = [
  { x: 92, y: 345 },
  { x: 200, y: 262 },
  { x: 308, y: 345 },
];

/** Baselines of the two end lines, centred horizontally. */
export const GOODNIGHT_POSITION = { x: VIEWBOX.width / 2, text: 478, subtext: 512 } as const;
