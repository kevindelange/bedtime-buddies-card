import { svg, type SVGTemplateResult } from "lit";

import { range, round } from "../../../utils/numbers";

const LEAF = { base: "#0b1d1a", lit: "#123029", vein: "#07140f", tear: "#0a1e1c" };

const toRadians = (deg: number) => (deg * Math.PI) / 180;

/**
 * A monstera leaf, growing up from its stalk at 0,0: heart-shaped, with slits from the edge
 * almost to the midrib. Its outline goes round a centre half-way up; the right half is lit.
 */
const MONSTERA = (() => {
  const radius = (deg: number) =>
    deg <= 160 ? 92 + 8 * Math.sin(toRadians(deg)) : 92 - (deg - 160) * 0.7;
  const edge = (deg: number, side: number) =>
    `${round(side * Math.sin(toRadians(deg)) * radius(deg))}`
    + ` ${round(-100 - Math.cos(toRadians(deg)) * radius(deg))}`;
  const slitEnd = (deg: number, side: number) =>
    `${side * 16} ${round(-100 - Math.cos(toRadians(deg)) * radius(deg) - 16)}`;
  const SLITS = [40, 72, 104, 136];
  const half = (side: number) => range(4, 4, 43).flatMap((deg) =>
    SLITS.includes(deg)
      ? [edge(deg - 3, side), slitEnd(deg, side), edge(deg + 3, side)]
      : [edge(deg, side)]);
  const right = half(1);
  const left = half(-1).reverse();
  return {
    outline: `M0-4L${left.join("L")}L0-196L${right.join("L")}Z`,
    lit: `M0-196L${right.join("L")}L0-4Z`,
  };
})();

const placed = (x: number, y: number, angle: number, scale: number) =>
  `translate(${x} ${y}) rotate(${angle}) scale(${scale})`;

const monstera = (x: number, y: number, angle: number, scale: number): SVGTemplateResult => svg`
  <g transform=${placed(x, y, angle, scale)}>
    <path d="M0 0V90" stroke=${LEAF.base} stroke-width="8" stroke-linecap="round"></path>
    <path d=${MONSTERA.outline} fill=${LEAF.base}></path>
    <path d=${MONSTERA.lit} fill=${LEAF.lit}></path>
    <path d="M0-6V-190" stroke=${LEAF.vein} stroke-width="3"></path>
  </g>
`;

/** A long banana leaf on a curved midrib, torn here and there along its edges. */
const banana = (x: number, y: number, angle: number, scale: number): SVGTemplateResult => svg`
  <g transform=${placed(x, y, angle, scale)}>
    <path d="M0 0C-4-60-2-120 6-180" stroke=${LEAF.base} stroke-width="9" fill="none"></path>
    <path d="M6-120C-50-150-56-290 16-380C74-300 60-160 6-120Z" fill=${LEAF.base}></path>
    <path d="M6-120C60-160 74-300 16-380Z" fill=${LEAF.lit}></path>
    <path d="M6-126C10-200 14-300 16-376" stroke=${LEAF.vein} stroke-width="3" fill="none"></path>
    <path d="M-30-210L4-196M-36-260L8-250M52-230L14-218M46-300L16-290" stroke=${LEAF.tear}
      stroke-width="3.5" stroke-linecap="round"></path>
  </g>
`;

/** A fern frond: a curved midrib with leaflets that get smaller towards the tip. */
const FERN_LEAFLETS = range(0, 1, 12).map((i) => {
  const t = i / 12;
  const x = 70 * t * t + 6 * t;
  const y = -170 * t;
  const length = 30 * (1 - t * 0.75);
  return [round(x), round(y), round(length * 0.6), t] as const;
});

const fern = (x: number, y: number, angle: number, scale: number): SVGTemplateResult => svg`
  <g transform=${placed(x, y, angle, scale)} fill=${LEAF.base}>
    <path d="M0 0C10-60 30-120 70-170" stroke=${LEAF.base} stroke-width="4" fill="none"></path>
    ${FERN_LEAFLETS.map(([px, py, half, t]) => svg`
      <ellipse cx=${round(px - half)} cy=${py} rx=${half} ry="5"
        transform="rotate(${-20 - t * 20} ${px} ${py})"></ellipse>
      <ellipse cx=${round(px + half)} cy=${py} rx=${half} ry="5"
        transform="rotate(${-40 - t * 20} ${px} ${py})"></ellipse>`)}
  </g>
`;

/** Big leaves in front of everything, growing up from below the screen; more for wide screens. */
export const plants: SVGTemplateResult = svg`
  ${fern(-30, 800, -10, 1.3)}
  ${monstera(40, 790, 18, 1.05)}
  ${banana(392, 840, -14, 0.95)}
  ${fern(330, 820, 30, 1.1)}
  ${monstera(-300, 780, -10, 1.2)}${monstera(700, 790, 12, 1.1)}
  ${banana(-520, 830, 10, 1)}${fern(560, 800, 20, 1.3)}${banana(950, 830, -8, 1)}
`;
