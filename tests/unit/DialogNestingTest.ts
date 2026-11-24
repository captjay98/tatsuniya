// LIB 5.1 review B-1: a <dialog> (SettingsSheet) inside a <p> makes the parser close the <p>, and React throws hydration error #418.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const FILES = ["src/routes/tales/$slug/index.tsx", "src/routes/shelf/index.tsx"];

describe("no <dialog> host sits in a <p> (B-1)", () => {
  for (const f of FILES) {
    it(`${f}: <SettingsSheet> and <PackControls> are not inside a <p>`, () => {
      const src = readFileSync(f, "utf8");
      const bad = [...src.matchAll(/<p(\s[^>]*)?>((?:(?!<\/p>)[\s\S])*)<\/p>/g)].filter((m) => /<(SettingsSheet|PackControls)\b|<dialog\b/.test(m[2] ?? ""));
      expect(bad.map((m) => m[0])).toEqual([]);
    });
  }
});

describe("a failed settings write shows a notice (SF-3)", () => {
  it("SettingsSheet reads the update result and renders a status notice", () => {
    const src = readFileSync("src/lib/ui/SettingsSheet.tsx", "utf8");
    expect(src).toMatch(/role="status"/);
    expect(src).toMatch(/\.ok\b/);
  });
});
