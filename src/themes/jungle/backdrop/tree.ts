import { svg, type SVGTemplateResult } from "lit";

const BARK = { base: "#4d3424", lit: "#6e4c33", shade: "#33231a", line: "#3a281d" };
const MOSS = "#4f6b37";
const VINE = "#3a3524";
const VINE_LEAF = "#2c4a2e";

/*
 * The tree stands left of the middle and leans a little into the canopy; the light falls on its
 * left. Two branches reach out to the right: a long low one for the tiger and the toucan, and a
 * higher one for the monkey. Each branch starts inside the trunk with a curve up and down along
 * it, and covers the trunk's shaded edge there, so it grows out of the trunk without a seam.
 */
const TRUNK = "M58 708C78 650 92 560 94 480C96 400 104 330 110 250C116 160 120 60 124-100"
  + "H164C164 40 162 150 160 250C158 330 152 410 150 480C150 570 160 650 180 708Z";
const TRUNK_LIT = "M58 708C78 650 92 560 94 480C96 400 104 330 110 250C116 160 120 60 124-100"
  + "H136C132 60 128 160 122 250C116 330 110 400 110 480C110 560 100 650 86 708Z";
const TRUNK_SHADE = "M180 708C160 650 150 570 150 480C152 410 158 330 160 250C162 150 164 40"
  + " 164-100H154C154 40 152 150 150 250C148 330 140 410 138 480C138 570 146 650 160 708Z";
const ROOTS = "M70 690C50 698 26 704-6 712H44C58 704 72 700 82 696Z"
  + "M166 688C188 696 216 704 250 712H198C184 704 172 700 160 696Z"
  + "M116 698C110 706 100 712 88 716H140C132 710 126 704 124 698Z";
const STUB = "M116 262C96 248 64 236 24 230L-10 228Q-14 232-10 236L24 240C56 246 84 262 112 292Z";
const STUB_LIT = "M116 262C96 248 64 236 24 230L-10 228V232L24 235C58 241 86 254 112 270Z";

const LOW = {
  base: "M139 420C142 440 152 452 176 456C210 454 280 442 322 435C350 430 372 426 392 424"
    + "Q398 427 392 431C372 434 350 439 322 446C282 454 232 464 200 472"
    + "C176 478 156 496 146 530L139 530Z",
  lit: "M160 452C166 455 170 456 176 456C210 454 280 442 322 435C350 430 372 426 392 424"
    + "Q396 425 394 428C372 430 350 434 322 440C280 447 222 458 178 462C170 462 164 460 160 458Z",
  shade: "M147 524C156 498 176 478 200 472C232 464 282 454 322 446C350 439 372 434 392 431"
    + "Q396 430 396 428C372 431 350 436 322 442C282 449 232 458 198 464C174 470 156 488 148 510Z",
};
const HIGH = {
  base: "M147 286C150 302 160 312 180 309C200 304 230 301 262 300C290 299 318 294 344 290"
    + "Q350 293 345 297C318 302 292 308 262 312C230 316 196 328 172 342"
    + "C160 352 152 366 149 390L146 390Z",
  lit: "M168 311C174 310 178 309 180 309C200 304 230 301 262 300C292 298 318 294 344 290"
    + "Q348 291 346 294C318 298 292 302 262 305C228 308 196 314 170 318Z",
  shade: "M149 386C152 366 160 352 172 342C196 328 230 316 262 312C292 308 318 302 345 297"
    + "Q348 296 348 294C318 299 292 304 262 307C228 311 192 322 166 336C156 346 151 358 149 372Z",
};

const GRAIN = [
  "M118 690C120 620 122 560 122 500C122 440 128 380 134 320",
  "M136 680C134 620 134 570 136 530",
  "M104 620C106 590 108 560 108 540",
  "M140 220C142 160 142 100 144 20",
  "M232 459C260 455 290 450 310 446",
];

const MOSS_PATCHES = [
  "M196 455C206 448 218 448 224 452C232 446 246 446 252 451C240 452 208 455 196 455Z",
  "M330 434C336 428 346 428 350 432C356 428 366 427 370 429C360 431 340 434 330 434Z",
  "M200 305C208 298 222 298 228 302C236 297 248 297 254 300C242 301 212 304 200 305Z",
  "M96 470C100 458 106 456 108 466C106 478 98 484 96 470Z",
  "M40 234C46 228 56 228 60 232C52 234 46 235 40 234Z",
];

/** Lianas hang from the branches and the canopy; their ends carry a few small leaves. */
const VINES = [
  "M330 296C326 330 330 360 326 392",
  "M220 306C210 360 160 384 130 340",
  "M30 236C28 300 36 360 30 420",
  "M384 150C380 240 388 330 382 384",
  "M206 120C204 170 210 220 204 262",
];

const VINE_LEAVES = [
  [326, 392, 170],
  [328, 374, -150],
  [30, 420, 160],
  [31, 402, -150],
  [382, 384, -170],
  [384, 366, 150],
  [204, 262, 165],
  [160, 372, -40],
] as const;

const path = (d: string) => svg`<path d=${d}></path>`;

export const tree: SVGTemplateResult = svg`
  <g fill=${BARK.base}>${[TRUNK, ROOTS, STUB].map(path)}</g>
  <g fill=${BARK.lit}>${[STUB_LIT, TRUNK_LIT].map(path)}</g>
  <path fill=${BARK.shade} d=${TRUNK_SHADE}></path>
  <g fill=${BARK.base}>${[LOW.base, HIGH.base].map(path)}</g>
  <g fill=${BARK.lit}>${[LOW.lit, HIGH.lit].map(path)}</g>
  <g fill=${BARK.shade}>${[LOW.shade, HIGH.shade].map(path)}</g>
  <g fill="none" stroke=${BARK.line} stroke-width="2" stroke-linecap="round" opacity=".7">
    ${GRAIN.map(path)}
  </g>
  <g fill=${MOSS}>${MOSS_PATCHES.map(path)}</g>
  <g fill="none" stroke=${VINE} stroke-width="3" stroke-linecap="round">${VINES.map(path)}</g>
  <g fill=${VINE_LEAF}>
    ${VINE_LEAVES.map(([x, y, angle]) => svg`<path transform="translate(${x} ${y}) rotate(${angle})"
      d="M0 0C-6-4-7-13 0-18C7-13 6-4 0 0Z"></path>`)}
  </g>
`;
