import { html, svg, type SVGTemplateResult, type TemplateResult } from "lit";

import { LEAF } from "../leaves";

/** Leaves further back are darker; the half facing the light is lighter. */
const TONES = {
  back: { base: "#0b2521", lit: "#0f2e28", vein: "#071b18" },
  front: { base: "#10302a", lit: "#163c33", vein: "#0a231f" },
} as const;

interface Leaf {
  /** Its base, just past the corner (0, 200). */
  x: number;
  y: number;
  /** 0 points up. */
  angle: number;
  scale: number;
  depth: keyof typeof TONES;
  late: boolean;
}

/** The bottom-left corner; the other three mirror it. Lit halves face the middle of the screen. */
const LEAVES: readonly Leaf[] = [
  { x: 24, y: 216, angle: 26, scale: 1, depth: "back", late: true },
  { x: -10, y: 206, angle: 52, scale: 1.1, depth: "front", late: false },
];

/**
 * A short stalk into the ground, and a soft shadow from two faint copies, away from the middle:
 * no blur filter, as older phones struggle.
 */
const leaf = ({ x, y, angle, scale, depth, late }: Leaf): SVGTemplateResult => {
  const tone = TONES[depth];
  const place = (dx: number, dy: number): string =>
    `translate(${x + dx} ${y + dy}) rotate(${angle}) scale(${scale})`;
  return svg`
    <g class=${late ? "sway late" : "sway"}>
      <path class="leaf-shadow" transform=${place(-3, 7)} d=${LEAF.outline}></path>
      <path class="leaf-shadow" transform=${place(-1.5, 3.5)} d=${LEAF.outline}></path>
      <g transform=${place(0, 0)}>
        <path d="M0 0V28" stroke=${tone.base} stroke-width="5" stroke-linecap="round"></path>
        <path d=${LEAF.outline} fill=${tone.base}></path>
        <path d=${LEAF.lit} fill=${tone.lit}></path>
        <path d=${LEAF.veins} fill="none" stroke=${tone.vein} stroke-width="2.4"
          stroke-linecap="round"></path>
      </g>
    </g>
  `;
};

const corner = svg`${LEAVES.map(leaf)}`;

/** Each corner of the screen, whatever its shape; the leaves grow with the scene. */
export const corners: TemplateResult = html`${["top left", "top right", "bottom left", "bottom right"]
  .map((place) => html`<svg class="corner ${place}" viewBox="0 0 200 200" aria-hidden="true">
    ${corner}
  </svg>`)}`;
