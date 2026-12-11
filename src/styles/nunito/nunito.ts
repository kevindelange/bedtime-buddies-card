// Nunito, Copyright 2014 The Nunito Project Authors, SIL Open Font License 1.1 (OFL.txt here).
// The bundle carries the notice too (postBanner in vite.config.ts).
import latin from "./latin.woff2?inline";
import latinExt from "./latin-ext.woff2?inline";

/** Our own family name, so a Nunito of the dashboard's theme is left alone. */
export const NUNITO = "bedtime-buddies-nunito";

/** Google Fonts' subsets: every European letter a name or a line of text may have. */
const FACES = [
  {
    source: latin,
    unicodeRange: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, "
      + "U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, "
      + "U+FEFF, U+FFFD",
  },
  {
    source: latinExt,
    unicodeRange: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, "
      + "U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, "
      + "U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
  },
];

/**
 * Bundled, so the scene works offline and never contacts Google. On the document, not in a
 * shadow root: browsers only use font faces registered there. Once, also when the card's
 * resource is loaded twice.
 */
export const addNunito = (): void => {
  if (typeof FontFace === "undefined") return;
  if ([...document.fonts].some((face) => face.family === NUNITO)) return;
  FACES.forEach(({ source, unicodeRange }) => {
    const face = new FontFace(NUNITO, `url(${source})`, { weight: "200 1000", unicodeRange });
    document.fonts.add(face);
    // When it does not load, the scene uses the next font of the list.
    face.load().catch(() => undefined);
  });
};
