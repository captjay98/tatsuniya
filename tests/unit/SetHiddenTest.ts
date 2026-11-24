// @vitest-environment jsdom
// Round-2 review R-2: the spider SVG stayed visible because `svg.hidden = true` is not an attribute.
import { describe, expect, it } from "vitest";
import { setHidden } from "../../src/stage/set-hidden.js";

describe("setHidden", () => {
  it("sets and clears the hidden attribute on an SVG element", () => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    setHidden(svg, true);
    expect(svg.hasAttribute("hidden")).toBe(true);
    setHidden(svg, false);
    expect(svg.hasAttribute("hidden")).toBe(false);
  });
  it("ignores a missing element", () => {
    expect(() => setHidden(null, true)).not.toThrow();
  });
});
