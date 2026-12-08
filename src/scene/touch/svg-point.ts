import type { Point } from "../../art/layout";
import { clientToViewBox } from "./hit-test";

/** Screen pixels → the SVG's viewBox units. */
export const svgPoint = (svg: SVGSVGElement, clientX: number, clientY: number): Point | null => {
  const matrix = typeof svg.getScreenCTM === "function" ? svg.getScreenCTM() : null;
  if (matrix && typeof DOMPoint === "function") {
    const point = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
    return { x: point.x, y: point.y };
  }
  return clientToViewBox(svg.getBoundingClientRect(), clientX, clientY);
};
