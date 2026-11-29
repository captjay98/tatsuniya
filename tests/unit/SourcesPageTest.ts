// JUDGE 2.2. Requirements JUDGE-R2.1 to R2.5. Properties JUDGE-P5, JUDGE-P6.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { SourcesPage } from "../../src/lib/sources/SourcesPage";
import { SOURCE_ROWS, PRIVACY, CREDIT_LINES } from "../../src/lib/sources/sources-data";
import { SHELF_ENTRIES } from "../../src/lib/shelf-data";
import { audioBadge } from "../../src/lib/tale-status.js";
import { waitlistSchema, mistakeReportSchema } from "../../src/server/schemas";
import { NARRATION_NONE } from "../../src/lib/sources/tale-sources.js";
import TALE_SOURCES from "../../src/lib/sources/tale-sources.json";

const ROOT = path.resolve(__dirname, "../..");
const html = renderToStaticMarkup(createElement(SourcesPage));
const text = html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
const candidates = JSON.parse(fs.readFileSync(path.join(ROOT, "corpus/candidates.json"), "utf8")) as { id: string; archive: string; launch: string | null }[];

describe("credits and licence (JUDGE-P5)", () => {
  it("prints the two credit lines exactly as the orthography-and-provenance steering gives them, and names the three people", () => {
    expect(CREDIT_LINES.rattray).toBe("Malam Shaihu (author), R. S. Rattray (translator), 1913");
    expect(CREDIT_LINES.tremearne).toBe("Hausa oral tradition · A. J. N. Tremearne (collector & translator), 1913–1914");
    expect(text).toContain(CREDIT_LINES.rattray);
    expect(text).toContain(CREDIT_LINES.tremearne);
    for (const n of ["Malam Shaihu", "R. S. Rattray", "A. J. N. Tremearne"]) expect(text).toContain(n);
  });

  it("names Malam Shaihu as the teller and the two as collectors", () => {
    expect(text).toMatch(/Malam Shaihu told/);
    expect(text).toMatch(/Rattray and Tremearne collected/);
  });

  it("states MIT, public domain and the draft orthography", () => {
    expect(text).toMatch(/MIT licen[cs]e/);
    expect(text).toMatch(/public domain/i);
    expect(text).toMatch(/Modern Boko draft/);
    expect(text).toMatch(/until a named native Hausa reviewer signs/);
  });

  it("never calls an agent check a review", () => {
    expect(text).not.toMatch(/\breviewed by\b/i);
  });
});

describe("per-tale rows and scan links (JUDGE-P5)", () => {
  it("has one row per catalogue tale, launch tales first in build order, stretch tales marked Coming", () => {
    expect(SOURCE_ROWS.map((r) => r.slug)).toEqual(SHELF_ENTRIES.map((e) => e.slug));
    for (const r of SOURCE_ROWS.filter((r) => r.launch === "stretch")) expect(r.coming).toBe(true);
    expect(text.match(/Coming/g)!.length).toBeGreaterThanOrEqual(3);
  });

  it("gives archive.org scan links only: a compiled tale's own two, else one per Tremearne tale and two per Rattray tale", () => {
    for (const r of SOURCE_ROWS) {
      const f = (TALE_SOURCES as Record<string, { scans: unknown[] }>)[r.slug];
      expect(r.scans.length).toBe(f ? f.scans.length : r.collection === "rattray-1913" ? 2 : 1);
      for (const s of r.scans) {
        expect(new URL(s.href).hostname).toBe("archive.org");
        expect(html).toContain(`href="${s.href}"`);
      }
    }
  });

  it("each tale's archive item equals the one in corpus/candidates.json", () => {
    for (const r of SOURCE_ROWS) {
      const c = candidates.find((x) => x.id === r.slug)!;
      expect(r.scans[0]!.href).toBe(c.archive);
    }
  });

  it("does not invent page numbers: pages only from a compiled tale", () => {
    for (const r of SOURCE_ROWS) {
      const f = (TALE_SOURCES as Record<string, { pages: string | null }>)[r.slug];
      expect(r.pages).toBe(f ? f.pages : null);
    }
    expect(text).toMatch(/Pages are recorded when the tale is compiled/);
  });
});

describe("audio and privacy are derived (JUDGE-P6)", () => {
  it("each tale's audio line comes from its compiled data, or none", () => {
    for (const r of SOURCE_ROWS) {
      const f = (TALE_SOURCES as Record<string, { audio: string }>)[r.slug];
      expect(r.audio).toBe(f ? f.audio : NARRATION_NONE);
    }
    expect(audioBadge(null)).toBe("Text preview");
  });

  it("the privacy text lists exactly the fields the two forms send", () => {
    expect(PRIVACY.waitlistFields).toEqual(Object.keys(waitlistSchema.shape));
    expect(PRIVACY.reportFields).toEqual(Object.keys(mistakeReportSchema.shape));
    expect(text).toContain(PRIVACY.waitlistFields.join(", "));
    expect(text).toContain(PRIVACY.reportFields.join(", "));
  });

  it("says no account, no payment, no analytics and no third-party request", () => {
    expect(text).toMatch(/No account/);
    expect(text).toMatch(/no payment/i);
    expect(text).toMatch(/no analytics/i);
    expect(text).toMatch(/no third-party/i);
  });
});

describe("honest counts", () => {
  it("never says ten tales", () => {
    expect(text).not.toMatch(/named by its provider/); // visual review r1 B-1: the tales carry "synthetic voice (AI)"
    expect(text).not.toMatch(/\b(?:ten|10)\s+(?:launch\s+)?(?:hausa\s+)?(?:folk[-\s])?(?:tales|stories)\b/i);
  });
  it("is a prerendered page with a main landmark and no script tag", () => {
    expect(html).toContain("<main");
    expect(html).not.toContain("<script");
  });
});

// Owner, 28 Nov 2026: each launch tale's card shows its own first page scan beside the credit, so the proof is in view without a click;
// the Coming tales sit on one compact line.
describe("the proof in view", async () => {
  const { JOURNEYS } = await import("../../src/lib/marketing/journeys");
  it("each compiled launch tale's card shows its first beat's first scan, labelled as a public domain scan, and the file exists", () => {
    for (const r of SOURCE_ROWS.filter((x) => x.launch === "locked")) {
      const card = html.split(`data-tale="${r.slug}"`)[1]!.split("</li>")[0]!;
      const s = JOURNEYS[r.slug]?.scans[0];
      if (!s) { expect(card, r.slug).not.toContain("<img"); continue; }
      expect(card, r.slug).toContain(`src="/${s.img}"`);
      expect(card, r.slug).toContain('data-mkt-label="Public domain scan"');
      expect(fs.existsSync(path.join(ROOT, "public", s.img)), s.img).toBe(true);
    }
  });
  it("the Coming tales are one compact line, not cards, and still name each tale, its book and its scan link", () => {
    const line = html.split("data-coming-line")[1]!.split("</ul>")[0]!;
    for (const r of SOURCE_ROWS.filter((x) => x.launch !== "locked")) {
      expect(html).not.toContain(`<li class="pub-card" data-tale="${r.slug}"`);
      expect(line.replace(/&#x27;/g, "'").replace(/&amp;/g, "&"), r.slug).toContain(r.title);
      for (const s of r.scans) expect(line, r.slug).toContain(`href="${s.href}"`);
    }
  });
});
