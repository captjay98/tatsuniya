// Review round 2 of marketing-site 3.3 and 6.1 to 6.6 (F-5, F-6, F-8, F-9, N-c, N-d, N-e; TE-1, TE-6). Written before the fixes.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { narrationLine } from "../../src/lib/sources/tale-sources.js";
import { BADGE_SYNTHETIC } from "../../src/lib/tale-status.js";
import { PRIVACY } from "../../src/lib/sources/sources-data";
import { waitlistSchema, mistakeReportSchema } from "../../src/server/schemas";
import { TIERS } from "../../src/content/marketing/tiers";
import { SHELF_ENTRIES } from "../../src/lib/shelf-data";
import { TalePreview } from "../../src/lib/marketing/TalePreview";
import PREVIEWS from "../../src/lib/marketing/tale-previews.json";


describe("F-5: content pages do not pull the schema library", () => {
  it("sources-data.ts imports nothing from the server schemas (zod stays out of /faq, /how-its-made and /sources)", () => {
    const src = fs.readFileSync("src/lib/sources/sources-data.ts", "utf8");
    expect(src).not.toMatch(/from\s+["'][^"']*server\/schemas["']/);
    expect(src).not.toMatch(/from\s+["']zod["']/);
  });
  it("the plain field lists are pinned to the schemas", () => {
    expect([...PRIVACY.waitlistFields]).toEqual(Object.keys(waitlistSchema.shape));
    expect([...PRIVACY.reportFields]).toEqual(Object.keys(mistakeReportSchema.shape));
  });
});

describe("F-6: the Free tier names the tales", () => {
  const free = SHELF_ENTRIES.filter((e) => e.launch === "locked" && e.free);
  const includes = TIERS.find((t) => t.id === "free")!.includes;
  it("names every readable free tale and says which free tales are Coming", () => {
    const has = (s: string) => Boolean((PREVIEWS as Record<string, unknown>)[s]);
    const ready = free.filter((e) => has(e.slug));
    const coming = free.filter((e) => !has(e.slug));
    expect(ready.length).toBeGreaterThan(0);
    for (const e of ready) expect(includes).toContain(e.title.en);
    for (const e of coming) expect(includes).toContain(e.title.en);
    if (coming.length > 0) expect(includes).toMatch(/Coming/);
  });
});

describe("F-8: the tale page prints its source pages once, with one label", () => {
  it("the preview on the tale page (withNotes=false) does not repeat the pages line", () => {
    const html = renderToStaticMarkup(createElement(TalePreview, { slug: "auta-dodo", withNotes: false }));
    expect(html).not.toContain("data-pages");
  });
  it("the landing route prints the pages without adding a second 'agent-checked' label", () => {
    const src = fs.readFileSync("src/routes/tales/$slug/index.tsx", "utf8");
    expect(src).not.toMatch(/Source pages \(agent-checked\)/);
  });
});

describe("F-9: the synthetic-voice line follows the configured default provider", () => {
  it("names Gemini (config/voices.json lists it first), not Spitch", () => {
    const cfg = JSON.parse(fs.readFileSync("config/voices.json", "utf8"));
    expect(cfg.providers[0]).toBe("gemini");
    expect(narrationLine(BADGE_SYNTHETIC)).toBe("Synthetic voice (Gemini)");
  });
});

describe("N-e: the home page's first page is beat 1's own page, not a free-standing number", () => {
  it("FIRST_PAGE equals the first English page in beat 1's sourcePage of the compiled tale", async () => {
    const { FIRST_PAGE } = await import("../../src/content/marketing/home");
    const tale = JSON.parse(fs.readFileSync("public/data/tales/auta-dodo.json", "utf8"));
    const b1 = tale.beats.find((b: { n: number }) => b.n === 1);
    expect(FIRST_PAGE).toBe(Number(/EN pp?\. (\d+)/.exec(b1.sourcePage)?.[1]));
  });
});

describe("N-d: the preview takes beat n = 1, not whatever beat is first in the array", () => {
  it("picks beat 1 when the array is out of order", async () => {
    const os = await import("node:os");
    const path = await import("node:path");
    const { buildPreviews } = await import("../../scripts/lib/tale-previews.mjs");
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "previews-"));
    fs.mkdirSync(path.join(root, "public/data/tales"), { recursive: true });
    const tale = {
      slug: "fixture-tale",
      scenes: { a: { src: "art/fixture-tale/a.avif", alt: "A" }, b: { src: "art/fixture-tale/b.avif", alt: "B" } },
      beats: [
        { n: 2, sceneId: "b", ha: "two", en: "two", sourcePage: "EN p. 2" },
        { n: 1, sceneId: "a", ha: "one", en: "one", sourcePage: "EN p. 1" },
      ],
    };
    fs.writeFileSync(path.join(root, "public/data/tales/fixture-tale.json"), JSON.stringify(tale));
    // Both plates ship, so the preview's plate (shown only when its file exists) must be beat 1's own scene.
    fs.mkdirSync(path.join(root, "public/art/fixture-tale"), { recursive: true });
    for (const f of ["a.avif", "b.avif"]) fs.writeFileSync(path.join(root, "public/art/fixture-tale", f), "");
    try {
      const p = buildPreviews(root)["fixture-tale"]!;
      expect(p.firstBeat.en).toBe("one");
      expect(p.plate!.scene).toBe("a");
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});
