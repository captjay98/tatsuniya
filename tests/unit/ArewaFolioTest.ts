// D41 A and B (docs/decisions.md): the Dagin Arewa knot sigil, eroded relief borders, and rotated crimson 1914 folio stamps on
// quotes and sources. A stamp prints only facts the catalogue and the compiled tale hold: the story number, the beat's own
// page (SP-5) and the book's year. Nothing on a stamp is invented.
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import fs from "node:fs";
import { folioStampText, toRoman, FolioStamp } from "../../src/lib/marketing/FolioStamp";
import { ArewaSigil } from "../../src/lib/marketing/ArewaSigil";
import { MarketingLayout } from "../../src/lib/marketing/MarketingLayout";
import { TalePreview, PREVIEWS } from "../../src/lib/marketing/TalePreview";
import { SourcesPage } from "../../src/lib/sources/SourcesPage";
import { SOURCE_ROWS } from "../../src/lib/sources/sources-data";
import { SHELF_ENTRIES } from "../../src/lib/shelf-data";

describe("folio stamp text", () => {
  it("roman story numbers", () => {
    expect(toRoman(86)).toBe("LXXXVI");
    expect(toRoman(4)).toBe("IV");
    expect(toRoman(1)).toBe("I");
    expect(toRoman(49)).toBe("XLIX");
  });

  it("story, the beat's own page and the book's year; nothing else", () => {
    expect(folioStampText({ story: 86, page: "HA p. 151 · EN p. 408", collection: "tremearne-1913-1914" })).toBe("STORY LXXXVI · HA P. 151 · EN P. 408 · 1913-1914");
    expect(folioStampText({ story: 22, page: null, collection: "rattray-1913" })).toBe("STORY XXII · 1913");
  });

  it("is plain text a screen reader reads, and is not a heading", () => {
    const html = renderToStaticMarkup(createElement(FolioStamp, { story: 86, page: "HA p. 151", collection: "tremearne-1913-1914" }));
    expect(html).toMatch(/^<p class="folio-stamp"[^>]*>STORY LXXXVI · HA P\. 151 · 1913-1914<\/p>$/);
  });
});

describe("stamps on quotes and sources", () => {
  it("each tale preview's first-line quote carries a stamp with that beat's own page", () => {
    for (const [slug, p] of Object.entries(PREVIEWS)) {
      const e = SHELF_ENTRIES.find((x) => x.slug === slug)!;
      const html = renderToStaticMarkup(createElement(TalePreview, { slug }));
      const want = folioStampText({ story: e.source.story, page: p.firstBeat.page, collection: e.source.collection });
      expect(html, slug).toContain(`>${want}</p>`);
    }
  });

  it("each /sources row carries a stamp from its own book, story and pages", () => {
    const html = renderToStaticMarkup(createElement(SourcesPage));
    for (const r of SOURCE_ROWS) expect(html, r.slug).toContain(`>${folioStampText({ story: r.story, page: r.pages, collection: r.collection })}</p>`);
  });
});

describe("the Dagin Arewa sigil and relief borders", () => {
  it("the sigil is decorative and drawn by CSS from an inline SVG mask (no request, hidden from assistive tech)", () => {
    const html = renderToStaticMarkup(createElement(ArewaSigil));
    expect(html).toBe('<span class="arewa-sigil" aria-hidden="true"></span>');
    const css = fs.readFileSync("src/styles/marketing.css", "utf8");
    const rule = css.match(/\.mkt-brand \.arewa-sigil\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(rule).toMatch(/mask(-image)?:\s*url\("data:image\/svg\+xml,/);
    expect(rule).toMatch(/background-color:\s*var\(--blood-text\)/);
    expect(rule).not.toMatch(/url\("?(https?:|\/)/);
  });

  it("the marketing header carries it beside the brand, and header and footer have the relief border", () => {
    const html = renderToStaticMarkup(createElement(MarketingLayout, { children: "x" }));
    expect(html).toMatch(/<a class="mkt-brand" href="\/"><span class="arewa-sigil" aria-hidden="true"><\/span>Tatsuniya<\/a>/);
    expect(html).toMatch(/<header class="mkt-head">/);
    expect(html).toMatch(/<footer class="mkt-foot">/);
    const css = fs.readFileSync("src/styles/marketing.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(css).toMatch(/\.mkt-head::after,\s*\.mkt-foot::before\s*\{[^}]*content:\s*""/);
  });

  it("the CSS rotates the stamp in blood ink at 12 px or more, and draws the relief from tokens only", () => {
    const css = fs.readFileSync("src/styles/marketing.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const stamp = css.match(/\.folio-stamp\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(stamp).toMatch(/transform:\s*rotate\(-?[1-9]/);
    expect(stamp).toMatch(/color:\s*var\(--blood-text\)/);
    expect(stamp).toMatch(/border:[^;]*var\(--blood\)/);
    const size = css.match(/--mkt-stamp:\s*([\d.]+)rem/)?.[1];
    expect(Number(size) * 16).toBeGreaterThanOrEqual(12);
    const relief = css.match(/\.mkt-head::after,\s*\.mkt-foot::before\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(relief).toMatch(/repeating-linear-gradient/);
    expect(relief).toMatch(/var\(--blood\)|var\(--ink-line\)/);
  });
});
