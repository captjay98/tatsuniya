// MKT 6.6 (MKT-R8.1 to R8.4; MKT-P19). /faq: the ten questions, each answered in at most 60 words from a recorded fact; the review-state answer
// comes from the catalogue; the FAQPage data is built from the same entries as the visible text.
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { FaqPage, faqEntries, faqJsonLd } from "../../src/lib/marketing/FaqPage";
import { SHELF_ENTRIES } from "../../src/lib/shelf-data";
import { PREVIEWS } from "../../src/lib/marketing/TalePreview";
import { SOURCE_ROWS, PRIVACY } from "../../src/lib/sources/sources-data";
import { NARRATION_NONE } from "../../src/lib/sources/tale-sources.js";
import { FREE_TIER } from "../../scripts/lib/catalogue.mjs";
import { checkHtml } from "../../src/content/marketing/lib/label-guard";

const QUESTIONS = [
  "Is it free?",
  "Is the Hausa correct?",
  "Who reads the tales aloud?",
  "Is the art made by AI?",
  "Does AI change the stories?",
  "How scary is it, and can I turn it down?",
  "Does it work offline?",
  "What do you collect?",
  "Why the 1913 spelling and the new spelling?",
  "Can a class use it?",
];
const words = (s: string) => s.trim().split(/\s+/).length;
const entries = faqEntries(SHELF_ENTRIES, PREVIEWS, SOURCE_ROWS);
const byQ = (q: string) => entries.find((e) => e.q === q)!;
const html = renderToStaticMarkup(createElement(FaqPage));
const text = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/\s+/g, " ");

describe("MKT-R8.1: the questions", () => {
  it("has the ten questions, in order", () => { expect(entries.map((e) => e.q)).toEqual(QUESTIONS); });
  it("answers each in at most 60 words, and none is empty", () => {
    for (const e of entries) {
      expect(words(e.a), e.q).toBeLessThanOrEqual(60);
      expect(words(e.a), e.q).toBeGreaterThan(3);
    }
  });
  it("the visible page prints every question and answer", () => {
    for (const e of entries) { expect(text(html)).toContain(e.q); expect(text(html)).toContain(e.a); }
  });
});

describe("MKT-R8.2: review state and voice come from the catalogue", () => {
  it("'Is the Hausa correct?' says Modern Boko draft and counts named reviewers from the review fields", () => {
    const a = byQ("Is the Hausa correct?").a;
    expect(a).toContain("Modern Boko draft");
    expect(a).toMatch(/0 of 7/);
  });
  it("when a reviewer is on file the answer changes with the data", () => {
    const signed = { ...PREVIEWS, "auta-dodo": { ...PREVIEWS["auta-dodo"]!, review: { status: "reviewed", by: "A. Reviewer" } } };
    const a = faqEntries(SHELF_ENTRIES, signed, SOURCE_ROWS).find((e) => e.q === "Is the Hausa correct?")!.a;
    expect(a).toMatch(/1 of 7/);
  });
  it("'Who reads the tales aloud?' uses the badge text and never says natural or native", () => {
    expect(entries.map((e) => e.a).join(" ")).not.toMatch(/with its provider/); // visual review r1 B-1
    const a = byQ("Who reads the tales aloud?").a;
    expect(a).toMatch(/text only/i);
    for (const e of entries) expect(e.a, e.q).not.toMatch(/\b(natural|native)\b/i);
  });
  it("'Is it free?' names the free tales from the catalogue", () => {
    const a = byQ("Is it free?").a;
    for (const slug of FREE_TIER) expect(a).toContain(SHELF_ENTRIES.find((e) => e.slug === slug)!.title.en);
    expect(a).toContain("Nothing is charged.");
  });
});

describe("MKT-R8.3: the two answers with required content", () => {
  it("'Does AI change the stories?' starts with No and gives one reason", () => {
    const a = byQ("Does AI change the stories?").a;
    expect(a.startsWith("No.")).toBe(true);
    expect(a.split(/(?<=\.)\s/).length).toBeLessThanOrEqual(3);
  });
  it("'How scary is it' names the four levels, Gentle, Reduced Motion, the flash limit and that sound never starts by itself", () => {
    const a = byQ("How scary is it, and can I turn it down?").a;
    for (const w of ["Gentle", "Night", "Full Dark", "Nightmare", "Reduced Motion", "three times a second", "never starts by itself"]) expect(a).toContain(w);
  });
  it("'What do you collect?' lists the fields the server schemas keep", () => {
    const a = byQ("What do you collect?").a;
    for (const f of [...PRIVACY.waitlistFields, ...PRIVACY.reportFields]) expect(a, f).toContain(f);
  });
});

describe("MKT-R8.4 and MKT-P19: FAQPage structured data from the same source", () => {
  const ld = faqJsonLd(entries);
  it("is a FAQPage whose questions and answers equal the visible entries", () => {
    expect(ld["@type"]).toBe("FAQPage");
    expect(ld.mainEntity.map((m) => [m.name, m.acceptedAnswer.text])).toEqual(entries.map((e) => [e.q, e.a]));
    for (const m of ld.mainEntity) expect(m["@type"]).toBe("Question");
  });
  it("the page embeds it as JSON-LD and it parses back to the same object", () => {
    const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    expect(m).not.toBeNull();
    expect(JSON.parse(m![1]!.replace(/\\u003c/g, "<"))).toEqual(JSON.parse(JSON.stringify(ld)));
  });
});

describe("the page", () => {
  it("links /sources (MKT-R10.1), has one h1, passes the label guard and uses no hype or 'ten tales'", () => {
    expect(html).toMatch(/href="\/sources"/);
    expect((html.match(/<h1[ >]/g) ?? []).length).toBe(1);
    expect(checkHtml(html)).toEqual([]);
    expect(text(html)).not.toMatch(/\bten tales\b/i);
  });
});

describe("review S-5, S-6, S-9 of marketing-site 6.x: the answers count what exists", () => {
  const launch = SHELF_ENTRIES.filter((e) => e.launch === "locked");
  const readable = launch.filter((e) => PREVIEWS[e.slug]);
  it("'Is it free?' names only free tales that can be read as free to read, and the others as Coming", () => {
    const a = byQ("Is it free?").a;
    for (const e of launch.filter((x) => x.free)) {
      if (PREVIEWS[e.slug]) expect(a, e.title.en).toMatch(new RegExp(`${e.title.en}[^.]*free to read`));
      else expect(a, e.title.en).not.toMatch(new RegExp(`${e.title.en}[^.]*free to read`));
    }
    // PR-9: "Coming" appears if and only if a free-tier tale has no preview (the same PREVIEWS gate FaqPage reads).
    const unbuiltFree = (FREE_TIER as string[]).filter((s) => !PREVIEWS[s]);
    if (unbuiltFree.length > 0) expect(a).toContain("Coming");
    else expect(a).not.toContain("Coming");
  });
  it("'Can a class use it?' counts the tales that have text, not 'each tale'", () => {
    const a = byQ("Can a class use it?").a;
    expect(a).not.toMatch(/Each tale has a printed class packet/);
    expect(a).toContain(`${readable.length} of ${launch.length}`);
  });
  it("'Who reads the tales aloud?' counts launch tales only, and counts a voice on a launch tale", () => {
    const stretch = SHELF_ENTRIES.find((e) => e.launch !== "locked")!;
    const launchSlug = launch[0]!.slug;
    const withVoice = (slug: string) => SOURCE_ROWS.map((r) => ({ ...r, audio: r.slug === slug ? "Synthetic voice (test)" : NARRATION_NONE }));
    expect(faqEntries(SHELF_ENTRIES, PREVIEWS, withVoice(stretch.slug)).find((e) => e.q === "Who reads the tales aloud?")!.a).toMatch(/^No tale has a voice yet/);
    const a = faqEntries(SHELF_ENTRIES, PREVIEWS, withVoice(launchSlug)).find((e) => e.q === "Who reads the tales aloud?")!.a;
    expect(a).toContain(`1 of ${launch.length} launch tales have a voice`);
  });
});

// Owner, 28 Nov 2026: the questions are grouped under three headings and open in place. The entries (and so the JSON-LD) keep their order.
describe("grouped, and opening in place", () => {
  const groups = [...html.matchAll(/<section[^>]*data-faq-group="([^"]+)"[\s\S]*?<\/section>/g)];
  it("has three groups, in order, and every question sits in exactly one", () => {
    expect(groups.map((g) => g[1])).toEqual(["real", "dark", "using"]);
    for (const e of entries) {
      const n = groups.filter((g) => text(g[0]).includes(e.q)).length;
      expect(n, e.q).toBe(1);
    }
  });
  it("each question is a details whose summary is the question, with the answer inside it", () => {
    const details = [...html.matchAll(/<details class="mkt-faq-item"[^>]*>([\s\S]*?)<\/details>/g)].map((d) => text(d[1]!).trim());
    expect(details.length).toBe(entries.length);
    for (const e of entries) expect(details.some((d) => d.startsWith(e.q) && d.includes(e.a)), e.q).toBe(true);
  });
  it("the scary question, alone, carries a pair of ember eyes, hidden from assistive tech", () => {
    expect((html.match(/class="mkt-faq-eyes"/g) ?? []).length).toBe(1);
    expect(html).toMatch(/<summary[^>]*>(?:(?!<\/summary>)[\s\S])*How scary is it(?:(?!<\/summary>)[\s\S])*class="mkt-faq-eyes" aria-hidden="true"/);
  });
});
