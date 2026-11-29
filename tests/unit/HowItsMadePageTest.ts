// MKT 6.4 (MKT-R6.1 to R6.7; MKT-P17). /how-its-made is built from the catalogue and the review fields, prints the required statements,
// and says "not recorded" for anything with no source. It links /sources (MKT-R10.1) and claims no review that is not on file.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { HowItsMadePage, howItsMadeModel, JOURNEYS } from "../../src/lib/marketing/HowItsMadePage";
import { SHELF_ENTRIES } from "../../src/lib/shelf-data";
import { PREVIEWS } from "../../src/lib/marketing/TalePreview";
import { SOURCE_ROWS } from "../../src/lib/sources/sources-data";
import { checkHtml } from "../../src/content/marketing/lib/label-guard";
import FACTS from "../../src/lib/judges/judge-facts.json";

const html = renderToStaticMarkup(createElement(HowItsMadePage));
const text = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/\s+/g, " ");
const t = text(html);

describe("MKT-R6.1: the plain steps", () => {
  it("names the sources, the transcript, the Modern Boko respelling, the plates, the narration and the sound, in that order", () => {
    const order = ["The sources", "The transcript", "The Modern Boko respelling", "The plates", "The narration", "The sound"].map((h) => t.indexOf(h));
    expect(order.every((i) => i >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });
  it("links the scans of Rattray 1913 and Tremearne 1913 and 1914 on the Internet Archive", () => {
    expect(t).toContain("Rattray");
    expect(t).toContain("Tremearne");
    for (const id of ["cu31924026472278", "hausafolklorecus01rattuoft", "hausafolklorecus02rattuoft"]) expect(html).toContain(`archive.org/details/${id}`);
  });
  it("links /sources for the per-tale line (MKT-R6.3, R10.1)", () => {
    expect(html).toMatch(/href="\/sources"/);
  });
});

describe("MKT-R6.2 to R6.6: the required statements", () => {
  it("plates are AI-assisted with the brief path named, and no plate review is claimed", () => {
    expect(t).toContain("Plates are AI-assisted");
    expect(t).toContain("art/briefs/<tale-id>.md");
    expect(t).toMatch(/No plate review is recorded yet/);
  });
  it("narration is synthetic unless a tale has a human narrator with a written agreement, and the sound bed is synthesised in the browser", () => {
    expect(t).toMatch(/synthetic unless a tale has a human narrator with a written agreement/);
    expect(t).toMatch(/synthesised in the browser/);
    expect(t).not.toMatch(/\b(natural|native) (voice|speaker|narrat)/i);
  });
  it("no AI writes, improves or extends a tale; the text is the printed telling; notes and glosses are ours", () => {
    expect(t).toMatch(/No AI writes, improves or extends a tale/);
    expect(t).toMatch(/printed telling/);
    expect(t).toMatch(/notes and glosses are labelled as ours/i);
  });
  it("a person decides disputes and reviews the Hausa", () => {
    expect(t).toMatch(/A person decides disputes and reviews the Hausa/);
  });
  it("states the licences", () => {
    expect(t).toMatch(/repository is under the MIT licence/);
    expect(t).toMatch(/1913 and 1914 texts and scans are in the public domain/);
    expect(t).toMatch(/Plates and audio carry the terms recorded in their briefs/);
  });
});

describe("MKT-R6.7 and MKT-P17: derived from the catalogue and the review fields", () => {
  const m = howItsMadeModel(SHELF_ENTRIES, PREVIEWS, SOURCE_ROWS);

  it("the counts come from the catalogue", () => {
    expect(m.launchCount).toBe(SHELF_ENTRIES.filter((e) => e.launch === "locked").length);
    expect(m.withTextCount).toBe(Object.keys(PREVIEWS).length);
    expect(t).toContain(`${m.withTextCount} of ${m.launchCount}`);
  });
  it("has one row per catalogue tale in catalogue order, launch first", () => {
    expect(m.rows.map((r) => r.slug)).toEqual(SHELF_ENTRIES.map((e) => e.slug));
  });
  it("a tale with no compiled text says 'not recorded' for pages, reviewer and brief", () => {
    // The set is derived from the compiled files: every catalogue tale with no file in public/data/tales is Coming; every compiled one is not.
    const compiled = fs.readdirSync("public/data/tales").filter((f) => f.endsWith(".json") && f !== "index.json").map((f) => f.replace(/\.json$/, ""));
    const without = m.rows.filter((x) => !compiled.includes(x.slug));
    expect(without.length).toBeGreaterThan(0);
    for (const x of m.rows.filter((x) => compiled.includes(x.slug))) expect(x.text).not.toBe("Coming");
    for (const x of without) expect(x.text).toBe("Coming");
    const r = without[0]!;
    expect(r.pages).toBe("not recorded");
    expect(r.reviewer).toBe("not recorded");
    expect(r.brief).toBe("not recorded");
    expect(r.text).toBe("Coming");
  });
  it("auta-dodo is a Modern Boko draft with no reviewer on file, pages agent-checked, and its brief path", () => {
    const r = m.rows.find((x) => x.slug === "auta-dodo")!;
    expect(r.text).toBe("Modern Boko draft");
    expect(r.reviewer).toBe("not recorded");
    expect(r.pages).toMatch(/EN pp\. 408-410/);
    expect(r.brief).toBe("art/briefs/auta-dodo.md");
  });
  it("a reviewer is named only where review.by names one, and then the draft label goes", () => {
    const signed = { ...PREVIEWS, "auta-dodo": { ...PREVIEWS["auta-dodo"]!, review: { status: "reviewed", by: "A. Reviewer" } } };
    const r = howItsMadeModel(SHELF_ENTRIES, signed, SOURCE_ROWS).rows.find((x) => x.slug === "auta-dodo")!;
    expect(r.reviewer).toBe("A. Reviewer");
    // PR-9: no hard-coded slug. Every row except the one signed above must still say "not recorded".
    const others = howItsMadeModel(SHELF_ENTRIES, signed, SOURCE_ROWS).rows.filter((x) => x.slug !== "auta-dodo");
    expect(others.length).toBeGreaterThan(0);
    for (const other of others) expect(other.reviewer).toBe("not recorded");
    expect(m.namedReviewers).toBe(0);
    expect(t).toMatch(/0 of \d+ .* named Hausa reviewer/);
  });
  it("the table is printed with one row per tale and the narration line from the source rows", () => {
    for (const r of SOURCE_ROWS) {
      expect(html).toContain(`data-hm-row="${r.slug}"`);
      expect(t).toContain(r.audio);
    }
  });
});

describe("Built with Kiro visibility", () => {
  it("prints the live .kiro/ counts from judge-facts.json and names specs, steering and hooks", () => {
    expect(html).toContain("data-kiro-section");
    for (const [k, v] of Object.entries(FACTS.counts)) {
      expect(html, k).toContain(`data-hm-kiro="${k}">${v}<`);
    }
    expect(t).toContain(".kiro/specs/");
    expect(t).toContain(".kiro/steering/");
    expect(t).toContain(".kiro/hooks/");
  });
});

describe("the page is honest and labelled", () => {
  it("visual review r1 B-1, B-2 (28 Nov 2026): says the voice label the tales carry, and claims nothing for the hooks that is not on file", () => {
    expect(t).not.toMatch(/(labelled|named) (with|by) its provider/);
    expect(t).toContain("synthetic voice (AI)");
    expect(t).not.toMatch(/WCAG AA contrast/);
    expect(t).not.toMatch(/verified 1913/);
  });
  it("passes the label guard and has one h1 and no price or hype", () => {
    const fb = [...Object.values(PREVIEWS).map((p) => p.firstBeat.ha), ...Object.values(JOURNEYS).map((j) => j.print ?? "")].filter(Boolean);
    expect(checkHtml(html, { catalogueHausa: fb })).toEqual([]);
    expect((html.match(/<h1[ >]/g) ?? []).length).toBe(1);
    expect(t).not.toMatch(/\bten tales\b/i);
    expect(t).not.toMatch(/proofread by (an? )?(agent|AI)\b/i);
  });
});

// Owner, 28 Nov 2026: the page opens on the journey of one real beat, from the printed page to the lamp. Beat 1 of the first launch tale
// in build order (PR-9: derived, not hard-coded). Every step shows the thing itself and the record on file for it.
describe("one beat's journey", () => {
  const lead = SHELF_ENTRIES.find((e) => e.launch === "locked")!;
  const p = PREVIEWS[lead.slug]!;
  const j = JOURNEYS[lead.slug]!;
  const journey = html.split("data-journey=")[1]?.split("</section>")[0] ?? "";
  const jt = text(journey);
  it("comes first, before the required steps, for the lead tale", () => {
    expect(html.indexOf("data-journey")).toBeGreaterThan(-1);
    expect(html.indexOf("data-journey")).toBeLessThan(html.indexOf('id="hm-sources"'));
    expect(html).toContain(`data-journey-tale="${lead.slug}"`);
  });
  it("walks page, print, modern spelling, English, plate and lamp, in that order", () => {
    const steps = [...html.matchAll(/data-step="([a-z]+)"/g)].map((m) => m[1]);
    expect(steps).toEqual(["page", "print", "modern", "english", "plate", "lamp"]);
  });
  it("shows the first beat's own page scans, labelled as public domain scans", () => {
    const step = journey.split('data-step="page"')[1]!.split('data-step="print"')[0]!;
    const srcs = [...step.matchAll(/src="\/(scans\/[^"]+)"/g)].map((m) => m[1]);
    expect(srcs).toEqual(j.scans.map((s) => s.img));
    for (const s of srcs) expect(fs.existsSync(`public/${s}`), s).toBe(true);
    expect(step).toContain('data-mkt-label="Public domain scan"');
  });
  it("prints the 1913 line, the modern line and the English exactly as on file, with the page", () => {
    expect(jt).toContain(text(j.print!));
    expect(jt).toContain(text(p.firstBeat.ha));
    expect(jt).toContain(text(p.firstBeat.en));
    expect(jt).toContain(p.firstBeat.page);
  });
  it("marks every print-to-modern change in both lines, and names the proofread record with its date", () => {
    const marks = (step: string) => [...(journey.split(`data-step="${step}"`)[1] ?? "").split("</li>")[0]!.matchAll(/<mark[^>]*>([^<]+)<\/mark>/g)].map((m) => m[1]!);
    const from = marks("print"), to = marks("modern");
    const letters = (s: string) => s.toLowerCase().replace(/[^\p{L}]/gu, "");
    // Every occurrence of a changed word is marked (review S-7), so there can be more marks than changes, never fewer.
    expect(from.length).toBeGreaterThanOrEqual(j.changes.length);
    expect(to.length).toBeGreaterThanOrEqual(j.changes.length);
    j.changes.forEach((c) => { expect(from.map(letters).join("")).toContain(letters(c.from)); expect(to.map(letters).join("")).toContain(letters(c.to)); });
    expect(jt).toContain(`${j.changes.length} spellings changed`);
    expect(jt).toContain(j.proofread!.by);
    expect(jt).toContain(j.proofread!.date);
    expect(jt).toMatch(/Modern Boko draft/);
    expect(jt).toMatch(/0 of|not signed|no named Hausa reviewer/i);
  });
  it("labels the plate as AI-assisted art", () => {
    expect(journey).toContain('data-mkt-label="AI-assisted art"');
  });
});
