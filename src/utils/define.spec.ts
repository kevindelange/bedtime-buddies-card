import { describe, expect, it } from "vitest";

import { defineOnce } from "./define";

describe("defineOnce", () => {
  it("defines a tag once and ignores later attempts", () => {
    class First extends HTMLElement {}
    class Second extends HTMLElement {}
    defineOnce("define-once-test", First);
    expect(() => {
      defineOnce("define-once-test", Second);
    }).not.toThrow();
    expect(customElements.get("define-once-test")).toBe(First);
  });
});
