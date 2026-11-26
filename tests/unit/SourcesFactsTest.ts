// JUDGE 2.2 review round 2, SF-3 (JUDGE-R2.3) and SF-4 (honesty): /sources reads each compiled tale's own source block and
// its own audio. A tale with no compiled file falls back to the catalogue and invents nothing.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { NARRATION_NONE, narrationLine, taleSourceFacts } from "../../src/lib/sources/tale-sources.js";
import { collectTaleSources } from "../../scripts/sources-facts.mjs";
import { buildSourceRows } from "../../src/lib/sources/sources-data";
import { SHELF_ENTRIES } from "../../src/lib/shelf-data";
import { BADGE_HUMAN, BADGE_PREVIEW, BADGE_SYNTHETIC } from "../../src/lib/tale-status.js";

const ROOT = path.resolve(__dirname, "../..");
const auta = JSON.parse(fs.readFileSync(path.join(ROOT, "public/data/tales/auta-dodo.json"), "utf8"));

const fixture = (kind: string | null) => ({
  id: "fixture-tale",
  source: { pages: "EN p. 1 · HA p. 2", scans: { primary: "https://archive.org/details/a", hausa: "https://archive.org/details/b" } },
  review: { by: null },
  beats: [{ audio: kind ? { kind, src: "/audio/fixture-tale/b1.opus" } : null }, { audio: kind ? { kind, src: "/audio/fixture-tale/b2.opus" } : null }],
});

describe("narration line from tale data (SF-4)", () => {
  it("is human narration, a synthetic voice, or none, from the beats' own audio", () => {
    expect(taleSourceFacts(fixture("human")).audio).toBe(narrationLine(BADGE_HUMAN));
    expect(taleSourceFacts(fixture("synthetic")).audio).toBe(narrationLine(BADGE_SYNTHETIC));
    expect(taleSourceFacts(fixture(null)).audio).toBe(NARRATION_NONE);
    expect(narrationLine(BADGE_HUMAN)).toBe("Human narration");
    expect(narrationLine(BADGE_SYNTHETIC)).toMatch(/synthetic/i);
    expect(narrationLine(BADGE_PREVIEW)).toBe(NARRATION_NONE);
  });
  it("a Gemini-badged tale is a synthetic voice, never none (d41-marketing-r1 B-1)", () => {
    expect(narrationLine("Text + synthetic audio (Gemini)")).toMatch(/synthetic voice/i);
  });

  it("auta-dodo's line follows its own beats' audio (derived from data, PR-9)", () => {
    const kinds = new Set(auta.beats.map((b: { audio: { kind: string } | null }) => (b.audio ? b.audio.kind : null)));
    const expected = kinds.size === 1 && kinds.has("synthetic") ? narrationLine(BADGE_SYNTHETIC)
      : kinds.size === 1 && kinds.has("human") ? narrationLine(BADGE_HUMAN)
      : kinds.size === 1 && kinds.has(null) ? NARRATION_NONE : null;
    if (expected !== null) expect(taleSourceFacts(auta).audio).toBe(expected);
    else expect(taleSourceFacts(auta).audio).not.toBe("");
  });
});

describe("pages and scans from the compiled source block (SF-3)", () => {
  it("copies the tale's pages, labelled agent-checked while no human has signed", () => {
    expect(taleSourceFacts(fixture(null)).pages).toBe("EN p. 1 · HA p. 2 (agent-checked)");
    expect(taleSourceFacts(auta).pages).toBe(`${auta.source.pages} (agent-checked)`);
  });

  it("links both scans the tale names, the English print first", () => {
    const s = taleSourceFacts(auta).scans.map((x: { href: string }) => x.href);
    expect(s).toEqual([auta.source.scans.primary, auta.source.scans.hausa]);
  });

  it("a row with a compiled tale uses it; a row without one keeps the catalogue fallback and no pages", () => {
    const rows = buildSourceRows(SHELF_ENTRIES, { "auta-dodo": taleSourceFacts(auta) });
    const a = rows.find((r) => r.slug === "auta-dodo")!;
    expect(a.pages).toBe(`${auta.source.pages} (agent-checked)`);
    expect(a.scans.map((x) => x.href)).toContain(auta.source.scans.hausa);
    for (const r of rows.filter((r) => r.slug !== "auta-dodo")) {
      expect(r.pages).toBeNull();
      expect(r.audio).toBe(NARRATION_NONE);
    }
    const withVoice = buildSourceRows(SHELF_ENTRIES, { "auta-dodo": taleSourceFacts({ ...fixture("human"), id: "auta-dodo" }) });
    expect(withVoice.find((r) => r.slug === "auta-dodo")!.audio).toBe("Human narration");
  });
});

describe("the committed facts file is current (stale check)", () => {
  it("src/lib/sources/tale-sources.json equals what public/data/tales/*.json gives", () => {
    const onDisk = JSON.parse(fs.readFileSync(path.join(ROOT, "src/lib/sources/tale-sources.json"), "utf8"));
    expect(onDisk).toEqual(collectTaleSources(path.join(ROOT, "public/data/tales")));
  });
});
