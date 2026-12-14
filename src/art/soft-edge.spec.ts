import { render } from "lit";
import { describe, expect, it } from "vitest";

import { softEdge } from "./soft-edge";

describe("softEdge", () => {
  it("fades from solid in the middle to nothing at the edge", () => {
    const gradient = document.createElementNS("http://www.w3.org/2000/svg", "radialGradient");
    render(softEdge("#ffd54a"), gradient);
    const stops = [...gradient.querySelectorAll("stop")];
    const opacities = stops.map((stop) => Number(stop.getAttribute("stop-opacity")));
    expect(opacities.at(0)).toBe(1);
    expect(opacities.at(-1)).toBe(0);
    expect(opacities).toEqual([...opacities].sort((first, second) => second - first));
    expect(stops.every((stop) => stop.getAttribute("stop-color") === "#ffd54a")).toBe(true);
  });
});
