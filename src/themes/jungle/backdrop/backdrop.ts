import { html, svg, type SVGTemplateResult, type TemplateResult } from "lit";

import { VIEWBOX_ATTRIBUTE } from "../../../art/layout";
import { FIGURE_COUNT } from "../../../config/defaults";
import { mulberry32 } from "../../../utils/random";
import { LEAF } from "../leaves";

/** Indexed by the number of animals asleep. */
const SUNSET_OPACITY = [1, 0.65, 0.38, 0.16] as const;
const DUSK_OPACITY = [0, 0.12, 0.22, 0.3] as const;

const step = (values: readonly number[], asleep: number): number =>
  values[Math.max(0, Math.min(FIGURE_COUNT, asleep))] ?? 0;

export const sunsetOpacity = (asleep: number): number => step(SUNSET_OPACITY, asleep);
export const duskOpacity = (asleep: number): number => step(DUSK_OPACITY, asleep);

const BRANCH = "#0f2b27";
const TRUNK = "#0c2422";
const BRANCH_LEAF = "#173f36";

const SKY_STARS = [
  [40, 60, 1.4, 3.1],
  [96, 128, 1, 4.2],
  [132, 40, 1.7, 2.7],
  [270, 70, 1.2, 3.8],
  [318, 30, 1.8, 5.1],
  [300, 150, 1, 3.3],
  [60, 196, 1.1, 4.6],
  [226, 190, 0.9, 2.9],
  [170, 96, 0.8, 4.9],
  [350, 110, 1.3, 3.6],
] as const;

/**
 * How far the jungle reaches past each side of the viewBox, for wide screens. On a phone none of
 * it shows; a 21:9 screen needs about 700.
 */
const REACH = 720;

const range = (from: number, step: number, count: number): number[] =>
  Array.from({ length: count }, (_, i) => from + i * step);

/** Beside the trees, where only a wide screen looks. */
const wideSkyStars = (() => {
  const random = mulberry32(17);
  return range(0, 1, 16).map((i) => {
    const side = i % 2 === 0 ? -1 : 1;
    const x = side < 0 ? -REACH + random() * (REACH - 60) : 460 + random() * (REACH - 60);
    return [x, 10 + random() * 320, 0.8 + random(), 2.6 + random() * 2.6] as const;
  });
})();

const smallLeaf = (x: number, y: number, angle: number, scale: number): SVGTemplateResult =>
  svg`<path transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})"
    d="M0 0C-12-8-14-26 0-36C14-26 12-8 0 0Z"></path>`;

const branch = (d: string, width: number): SVGTemplateResult =>
  svg`<path d=${d} fill="none" stroke=${BRANCH} stroke-width=${width} stroke-linecap="round"></path>`;

interface Layer {
  /** Where the plants stand, in viewBox units; the ground is solid below it. */
  base: number;
  fill: string;
  /** Height of a plant's middle leaf, as a leaf scale. */
  size: number;
  seed: number;
}

/** The further back, the lighter against the last sunlight. */
const FAR: Layer = { base: 616, fill: "#10302f", size: 0.5, seed: 3 };
const NEAR: Layer = { base: 770, fill: "#0a201f", size: 0.72, seed: 5 };

/** A plant: a fan of leaves, the middle one the tallest, leaning a little and its own height. */
const plant = (
  x: number,
  base: number,
  size: number,
  random: () => number,
): SVGTemplateResult[] => {
  const lean = (random() - 0.5) * 24;
  const height = size * (0.7 + random() * 0.55);
  return [-36, 0, 36].map((spread) => {
    const angle = lean + spread + (random() - 0.5) * 18;
    const scale = height * (1 - Math.abs(spread) / 110) * (0.85 + random() * 0.3);
    return svg`<path transform="translate(${x} ${base}) rotate(${angle}) scale(${scale})"
      d=${LEAF.outline}></path>`;
  });
};

/** Where the plants beside the viewBox stand, for wide screens. */
const WIDE_PLANTS = [...range(-96, -66, 10), ...range(496, 66, 10)];

/**
 * A row of plants on gently rolling ground, seeded so it looks the same every time. The plants
 * beside the viewBox have their own seed, so the ones a phone shows stay as they are.
 */
const undergrowth = ({ base, fill, size, seed }: Layer): SVGTemplateResult => {
  const random = mulberry32(seed);
  const wide = mulberry32(seed + 100);
  const plants = [
    ...range(-30, 66, 8).map((x) => plant(x + random() * 30, base + 8, size, random)),
    ...WIDE_PLANTS.map((x) => plant(x + wide() * 30, base + 8, size, wide)),
  ];
  // Starts a whole number of bumps before -160, so the ground a phone shows stays as it is.
  return svg`<g fill=${fill}>
    <path d=${`M-754 ${base}${"q27-16 54 0".repeat(36)}V1300H-754Z`}></path>${plants}
  </g>`;
};

/** A tree further away, only beside the viewBox. */
const distantTree = (x: number, width: number): SVGTemplateResult => svg`<path d=${
  `M${x} 1300C${x + 4} 700 ${x - 6} 300 ${x + 2}-400H${x + 2 + width}`
  + `C${x + width - 6} 300 ${x + width + 4} 700 ${x + width} 1300Z`}></path>`;

/** Drawn like the foreground (`meet`) and beyond its edges, so it lines up and fills the screen. */
const landscape = svg`
  <g fill="#0d2a2c">
    ${distantTree(-210, 34)}${distantTree(-480, 46)}${distantTree(574, 36)}${distantTree(850, 44)}
  </g>
  ${undergrowth(FAR)}
  <path fill=${TRUNK} d="M352 1300C356 600 344 400 360-400H440C430 400 442 600 436 1300Z"></path>
  <path fill=${TRUNK} d="M48 1300C44 600 56 400 40-400H-40C-30 400-42 600-36 1300Z"></path>
  ${branch("M356 324C300 314 230 316 140 330", 15)}
  ${branch("M356 438C330 434 300 434 266 442", 12)}
  ${branch("M44 452C80 446 118 446 170 458", 13)}
  <g fill=${BRANCH_LEAF}>
    ${smallLeaf(146, 328, -110, 0.8)}${smallLeaf(150, 334, -150, 0.7)}
    ${smallLeaf(270, 441, -120, 0.7)}
    ${smallLeaf(168, 457, -105, 0.7)}${smallLeaf(172, 461, -150, 0.6)}
  </g>
  ${undergrowth(NEAR)}
`;

/** The last sunset light fades and the jungle darkens with every animal that falls asleep. */
export const renderBackdrop = (asleep: number): TemplateResult => html`
  <svg class="jungle" viewBox=${VIEWBOX_ATTRIBUTE} preserveAspectRatio="xMidYMid meet"
    aria-hidden="true">
    <defs>
      <radialGradient id="jungle-sunset">
        <stop offset="0" stop-color="#ffa25e" stop-opacity=".75"></stop>
        <stop offset=".5" stop-color="#ff8a5a" stop-opacity=".28"></stop>
        <stop offset="1" stop-color="#ff8a5a" stop-opacity="0"></stop>
      </radialGradient>
    </defs>
    <g fill="#fff">
      ${[...SKY_STARS, ...wideSkyStars].map(([x, y, r, d]) => svg`<circle class="glimmer"
        cx=${x} cy=${y} r=${r}
        style="--d:${d}s"></circle>`)}
    </g>
    <ellipse class="sunset" cx="200" cy="520" rx="300" ry="150" fill="url(#jungle-sunset)"
      style="opacity:${sunsetOpacity(asleep)}"></ellipse>
    ${landscape}
    <rect class="dusk" x=${-REACH - 400} y="-400" width=${400 + 2 * REACH + 800} height="1700"
      fill="#020a12"
      style="opacity:${duskOpacity(asleep)}"></rect>
  </svg>
`;
