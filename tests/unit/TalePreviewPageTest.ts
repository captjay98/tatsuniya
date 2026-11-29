// MKT 6.3 (MKT-R5.1 to R5.5, R17.3, R17.4; MKT-P16, MKT-P14, MKT-P38). The tale preview: a spoiler-free plate and first beat, the content
// notes before the plate, the dark-tale sentence, and "Coming" with a waitlist link for a tale with no text.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { TalePreview, PREVIEWS, darkSentence, TalesList } from "../../src/lib/marketing/TalePreview";
import { buildJourneys, buildPreviews } from "../../scripts/lib/tale-previews.mjs";
import { JOURNEYS } from "../../src/lib/marketing/HowItsMadePage";
import { SHELF_ENTRIES, landingFor } from "../../src/lib/shelf-data";
import { checkHtml } from "../../src/content/marketing/lib/label-guard";

const tale = JSON.parse(fs.readFileSync("public/data/tales/auta-dodo.json", "utf8"));
const render = (slug: string) => renderToStaticMarkup(createElement(TalePreview, { slug }));
const text = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
// The catalogue's own Hausa: the compiled tale's beat lines (what the guard calls catalogueHausa).
const opts = { catalogueHausa: tale.beats.map((b: { ha: string }) => b.ha) };

describe("the preview data is the compiled tale (drift check)", () => {
  it("tale-previews.json equals what scripts/lib/tale-previews.mjs builds from public/data/tales", () => {
    expect(PREVIEWS).toEqual(buildPreviews("."));
  });
  it("its first beat and plate are the tale's beat 1 and that beat's own scene", () => {
    const p = PREVIEWS["auta-dodo"]!;
    expect(p.firstBeat.ha).toBe(tale.beats[0].ha);
    expect(p.firstBeat.en).toBe(tale.beats[0].en);
    expect(p.firstBeat.page).toBe(tale.beats[0].sourcePage);
    expect(p.plate!.alt).toBe(tale.scenes[tale.beats[0].sceneId].alt);
    expect(p.plate!.avif).toBe(tale.scenes[tale.beats[0].sceneId].src);
  });
  it("tale-journeys.json equals what buildJourneys writes, and holds the 1913 print line, the change list and the proofread record, as on file", () => {
    expect(JOURNEYS).toEqual(buildJourneys("."));
    const j = JOURNEYS["auta-dodo"]!;
    expect(j.print).toBe(tale.beats[0].colonial1913);
    const clean = JSON.parse(fs.readFileSync("corpus/clean/auta-dodo.json", "utf8"));
    expect(j.proofread).toEqual(clean.paragraphs.find((x: { n: number }) => x.n === 1).proofread);
    const line = fs.readFileSync("corpus/clean/auta-dodo.boko.md", "utf8").split("\n").find((l) => l.startsWith("1:"))!;
    expect(j.changes).toEqual(line.slice(2).split(";").map((s) => s.trim()).filter(Boolean).map((s) => { const [from, to] = s.split("->").map((x) => x.trim()); return { from, to }; }));
    expect(j.changes.length).toBeGreaterThan(0);
  });
  it("every first beat carries its own page scans (the reader's source spread), each file on disk, the same page once; the preview keeps the first", () => {
    for (const slug of Object.keys(PREVIEWS)) {
      const t = JSON.parse(fs.readFileSync(`public/data/tales/${slug}.json`, "utf8"));
      const sp = t.beats.find((b: { n: number }) => b.n === 1).sourceSpread;
      const want = [{ img: sp.ajamiImg, caption: sp.leftCaption }, { img: sp.textImg, caption: sp.rightCaption }].filter((s, i, a) => s.img && a.findIndex((x) => x.img === s.img) === i);
      expect(JOURNEYS[slug]!.scans, slug).toEqual(want);
      for (const s of want) expect(fs.existsSync(`public/${s.img}`), s.img).toBe(true);
    }
  });
  it("only compiled tales have a preview (the set is the files in public/data/tales)", () => {
    const compiled = fs.readdirSync("public/data/tales").filter((f) => f.endsWith(".json") && f !== "index.json").map((f) => f.replace(/\.json$/, "")).sort();
    expect(Object.keys(PREVIEWS).sort()).toEqual(compiled);
    expect(compiled).toContain("auta-dodo");
  });
});

// Compiled tales are the files in public/data/tales (not index.json). A plate and the "AI-assisted art" label show ONLY when the
// plate file exists under public/art/<slug>/ (PL-9, UI-3, honesty): a pending plate is never drawn as a real one.
const COMPILED: string[] = fs.readdirSync("public/data/tales").filter((f) => f.endsWith(".json") && f !== "index.json").map((f) => f.replace(/\.json$/, ""));
const plateExists = (slug: string): boolean => fs.existsSync(`public/art/${slug}`) && fs.readdirSync(`public/art/${slug}`).some((f) => /\.(avif|webp)$/.test(f));

describe("a plate and its AI-assisted label only when the plate file exists", () => {
  for (const slug of COMPILED) {
    it(`${slug}: plate block and art label are present iff public/art/${slug}/ holds a plate file`, () => {
      const html = render(slug);
      const has = plateExists(slug);
      expect(html.includes('data-mkt-media="plate"')).toBe(has);
      expect(html.includes('data-mkt-label="AI-assisted art"')).toBe(has);
      if (!has) expect(html).not.toMatch(/Plate not yet made/i);
      expect(PREVIEWS[slug]?.plate != null).toBe(has);
    });
  }
});

describe("MKT-R5.1, R5.2: a tale with text", () => {
  const html = render("auta-dodo");
  it("shows the preview plate with provenance attribute and the first beat in Hausa and English, with the draft label", () => {
    expect(html).toContain('data-mkt-media="plate"');
    expect(html).toContain('data-mkt-label="AI-assisted art"');
    expect(html).toContain('lang="ha"');
    expect(text(html)).toContain(tale.beats[0].en.replace(/\s+/g, " "));
    expect(text(html)).toContain("Modern Boko draft");
    expect(checkHtml(html, opts)).toEqual([]);
  });
  it("is spoiler-free: no other beat's English line appears, and the plate has no creature layer", () => {
    for (const b of tale.beats.slice(1)) expect(text(html)).not.toContain(b.en.replace(/\s+/g, " ").slice(0, 60));
    expect(html).not.toMatch(/creature/i);
  });
  it("prints the content notes before the plate (MKT-R17.3)", () => {
    expect(html.indexOf("data-content-notes")).toBeGreaterThan(-1);
    expect(html.indexOf("data-content-notes")).toBeLessThan(html.indexOf('data-mkt-media="plate"'));
    for (const n of tale.contentNotes) expect(text(html)).toContain(n);
  });
  it("gives a summary line that is honest: 'not recorded' while the source has none, and the source pages", () => {
    expect(text(html)).toMatch(/Summary: not recorded/);
    expect(text(html)).toContain("EN pp. 408-410");
  });
  it("loads no sound and no script of its own (MKT-P38)", () => {
    expect(html).not.toMatch(/<audio|<video|<script/);
  });
});

describe("MKT-R5.3: the dark-tale sentence", () => {
  it("the landing page (withNotes false) shows no 'Summary: not recorded' placeholder (review gizo-r1)", () => {
    const h = renderToStaticMarkup(createElement(TalePreview, { slug: "gizo-greedy-birds", withNotes: false }));
    expect(text(h)).not.toMatch(/Summary: not recorded/);
  });
  it("baby-witch-town says the worst is told through darkness and sound and is never drawn, and names Gentle", () => {
    const s = darkSentence("baby-witch-town")!;
    expect(s).toMatch(/told through darkness and sound/);
    expect(s).toMatch(/never drawn/);
    expect(s).toMatch(/Gentle/);
  });
  it("another full-dark tale gets an honest sentence that does not claim 'never drawn'", () => {
    const s = darkSentence("auta-dodo")!;
    expect(s).toMatch(/Gentle/);
    expect(s).not.toMatch(/never drawn/);
  });
  it("a gentle tale has none", () => {
    expect(darkSentence("gizo-greedy-birds")).toBeNull();
  });
  it("the sentence is on the page of a full-dark tale", () => {
    expect(text(render("auta-dodo"))).toContain(darkSentence("auta-dodo")!);
    expect(text(render("baby-witch-town"))).toContain(darkSentence("baby-witch-town")!);
  });
});

describe("MKT-R5.4: a tale with no text is Coming", () => {
  const uncompiled = SHELF_ENTRIES.map((e) => e.slug).filter((s) => !COMPILED.includes(s));
  it("the Coming set is derived (catalogue tales with no compiled file): non-empty, and no compiled tale is in it", () => {
    expect(uncompiled.length).toBeGreaterThan(0);
    for (const s of COMPILED) expect(uncompiled).not.toContain(s);
    for (const s of uncompiled) expect(COMPILED).not.toContain(s);
  });
  for (const slug of uncompiled) {
    it(`${slug}: Coming, a waitlist link, no Read, no plate, no Hausa`, () => {
      const html = render(slug);
      expect(text(html)).toContain("Coming");
      expect(html).toContain('href="/pricing#night"');
      expect(html).not.toMatch(/>Read</);
      expect(html).not.toContain('data-mkt-media="plate"');
      expect(html).not.toContain('lang="ha"');
      expect(checkHtml(html)).toEqual([]);
    });
  }
  it("every catalogue tale renders and an unknown slug renders nothing for the route to turn into a 404", () => {
    for (const e of SHELF_ENTRIES) expect(render(e.slug).length).toBeGreaterThan(0);
    expect(landingFor("no-such-tale")).toBeNull();
    expect(render("no-such-tale")).toBe("");
  });
});

describe("MKT-R5.1: /tales is a plain list", () => {
  it("lists all ten tales as links, the launch tales first, with Coming marked, and says seven tales, with more to come", () => {
    const html = renderToStaticMarkup(createElement(TalesList));
    expect((html.match(/<a [^>]*href="\/tales\/[a-z-]+"/g) ?? []).length).toBe(10);
    expect(text(html)).toMatch(/Seven tales, with more to come/);
    expect(text(html)).not.toMatch(/\bten tales\b/i);
    expect(html.indexOf("auta-dodo")).toBeLessThan(html.indexOf("goat-hyena"));
  });
});
