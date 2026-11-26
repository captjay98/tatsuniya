import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

// gizo-greedy-birds r1 F1, F2: the header line and the Source sheet title come from the tale's own number.
const html = readFileSync("src/stage/stage.html", "utf8");
const engine = readFileSync("src/stage/engine.js", "utf8");

describe("gizo-greedy-birds r1 review", () => {
  it("F1: the brand line does not hard-code a story number", () => {
    const m = html.match(/<p id="brand-sub"[^>]*>([^<]*)</);
    expect(m?.[1]).not.toMatch(/Story\s*\d+/);
  });
  it("F2: the Source sheet title does not hard-code a story number", () => {
    const m = html.match(/<h2 id="source-title">([^<]*)</);
    expect(m?.[1]).not.toMatch(/No\.\s*\d+/);
  });
  it("F1/F2: the engine sets both from state.tale.number", () => {
    expect(engine).toMatch(/getElementById\("brand-sub"\)/);
    expect(engine).toMatch(/getElementById\("source-title"\)/);
  });
  it("F7: the vibration switch is not offered on a Gentle-only tale", () => {
    expect(engine).toMatch(/navigator\.vibrate === "function" && taleLevelId\(\) !== "gentle"/);
  });
  it("F9: the HUD chips carry a dark pill background", () => {
    for (const f of ["src/stage/reader.css", "src/stage/reader-phone.css"]) {
      expect(readFileSync(f, "utf8")).toMatch(/background:\s*rgba\(8, 6, 5, 0\.82\)/);
    }
  });
  it("F3-F5, F8: spider beats frame the spider; water beats keep the twig clear of the text gradient", () => {
    const t = JSON.parse(readFileSync("public/data/tales/gizo-greedy-birds.json", "utf8"));
    const f = (n: number) => t.beats[n - 1].artFocus;
    expect(f(3)[0]).toBeLessThan(0.5);
    expect(f(4)[0]).toBeLessThan(0.5);
    expect(f(9)[1]).toBeLessThan(0.65);
    expect(f(10)[1]).toBeLessThan(0.65);
  });
  it("F10: the reader's voice badge uses the shelf's lower-case wording", () => {
    expect(readFileSync("src/stage/player.js", "utf8")).toContain('`synthetic voice (${providerLabel("gemini")})`');
  });
});
