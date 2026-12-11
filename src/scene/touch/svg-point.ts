import type { Point } from "../../art/layout";

/** Screen pixels → the SVG's viewBox units. Null while the SVG is not on screen. */
export const svgPoint = (svg: SVGSVGElement, clientX: number, clientY: number): Point | null => {
  const matrix = svg.getScreenCTM();
  if (!matrix) return null;
  const { x, y } = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
  return { x, y };
};
