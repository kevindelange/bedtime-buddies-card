import "./editor/bedtime-buddies-card-editor";

import { CARD_TAG } from "./card/bedtime-buddies-card";
import { createLocalize } from "./localize/localize";

declare const __CARD_VERSION__: string;

/** Twice when the resource is loaded twice (e.g. with another `?v=`). */
const registered = window.customCards?.some((card) => card.type === CARD_TAG) ?? false;

if (!registered) {
  const localize = createLocalize(navigator.language);
  window.customCards ??= [];
  window.customCards.push({
    type: CARD_TAG,
    name: localize("card.name"),
    description: localize("card.description"),
    preview: true,
    documentationURL: "https://github.com/kevindelange/bedtime-buddies-card",
  });
  console.info(
    `%c BEDTIME-BUDDIES-CARD %c v${__CARD_VERSION__} `,
    "color:#1a1d58;background:#ffe066;font-weight:700;border-radius:4px 0 0 4px",
    "color:#fff;background:#3b3290;border-radius:0 4px 4px 0",
  );
}
