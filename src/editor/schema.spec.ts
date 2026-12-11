import { describe, expect, it } from "vitest";

import type { BedtimeBuddiesCardConfig } from "../config/types";
import { createLocalize } from "../localize/localize";
import { buildSchema, fieldHelper, fieldLabel } from "./schema";

const localize = createLocalize("nl");

describe("editor schema", () => {
  it("puts every action in its own collapsible panel, showing what is set", () => {
    const schema = buildSchema(localize, {
      type: "custom:bedtime-buddies-card",
      actions: [{ action: "perform-action", perform_action: "light.turn_on" }],
    });
    const panels = schema.filter((item) =>
      item.schema?.some(({ selector }) => "ui_action" in (selector ?? {})));
    expect(panels.map(({ title }) => title)).toEqual([
      "Actie bij de 1e tik · light.turn_on",
      "Actie bij de 2e tik",
      "Actie bij de 3e tik",
      "Als alle drie klaar zijn",
    ]);
    expect(panels.every(({ type, schema: fields }) => type === "expandable" && fields?.length === 1)).toBe(true);
  });

  it("shows the end texts under their own title only when you change them", () => {
    const fields = (config: BedtimeBuddiesCardConfig) => buildSchema(localize, config)
      .find((item) => item.title === "Welterusten-tekst")?.schema?.map(({ name }) => name);
    expect(fields({ type: "custom:bedtime-buddies-card" })).toEqual([
      "child_name",
      "custom_goodnight",
    ]);
    expect(fields({ type: "custom:bedtime-buddies-card", goodnight_subtext: "Dream" })).toEqual([
      "child_name",
      "custom_goodnight",
      "goodnight_text",
      "goodnight_subtext",
    ]);
    expect(buildSchema(localize, { type: "custom:bedtime-buddies-card" })[1]?.title)
      .toBe("Dashboardkaart");
  });

  it("offers the themes first, as checkboxes", () => {
    const [themes] = buildSchema(localize, { type: "custom:bedtime-buddies-card" });
    expect(themes?.name).toBe("themes");
    expect(themes?.selector).toEqual({
      select: {
        multiple: true,
        mode: "list",
        options: [
          { value: "stars", label: "Sterren" },
          { value: "jungle", label: "Jungle" },
          { value: "mountains", label: "Bergen" },
        ],
      },
    });
  });

  it("names the actions after the taps, whatever the theme", () => {
    const jungle = createLocalize("nl", "jungle");
    const schema = buildSchema(jungle, { type: "custom:bedtime-buddies-card", themes: ["jungle"] });
    const first = schema.find((item) => item.schema?.[0]?.name === "action_1");
    expect(first?.title).toBe("Actie bij de 1e tik");
  });

  it("starts with every panel collapsed, so the editor fits in Home Assistant's dialog", () => {
    const schema = buildSchema(localize, { type: "custom:bedtime-buddies-card" });
    const panels = schema.filter((item) => item.type === "expandable");
    expect(panels.length).toBe(schema.length - 1);
    expect(panels.every((item) => !item.expanded)).toBe(true);
  });

  it("labels fields in the card's own language, and explains the actions once", () => {
    expect(fieldLabel(localize, { name: "goodnight_text" })).toBe("Regel 1");
    expect(fieldLabel(localize, { name: "unknown" })).toBe("unknown");
    expect(fieldHelper(localize, { name: "action_1" })).toBeDefined();
    expect(fieldHelper(localize, { name: "action_2" })).toBeUndefined();
  });
});
