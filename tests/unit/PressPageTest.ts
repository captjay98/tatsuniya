// MKT 6.7 (MKT-R9.1, MKT-R9.4, MKT-R9.5, MKT-R10.1; MKT-P20, MKT-P21). /press: description, fact sheet, labels, credits, the
// logo and lamp mark as SVG, screenshots, trailer and OG image each with its size and licence line, the Kiro counts from
// judge-facts.json ("not run" where missing), and a contact line only when config/marketing.json sets one.
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import fs from "node:fs";
import path from "node:path";
import { PressPage, pressModel, type PressAssets } from "../../src/lib/marketing/PressPage";
import ASSETS from "../../src/lib/marketing/press-assets.json";
import FACTS from "../../src/lib/judges/judge-facts.json";
import { SHELF_ENTRIES } from "../../src/lib/shelf-data";
import { CREDIT_LINES } from "../../src/lib/sources/sources-data";
import { checkHtml } from "../../src/content/marketing/lib/label-guard";
import config from "../../config/marketing.json";

const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
const html = renderToStaticMarkup(createElement(PressPage));
const text = html.replace(/<[^>]+>/g, " ").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ");
const assets = ASSETS as PressAssets;

describe("/press content", () => {
  it("has one h1 and a one-paragraph description in the shared shell", () => {
    expect((html.match(/<h1/g) ?? []).length).toBe(1);
    expect(html).toMatch(/<p class="mkt-lede" data-press-description(="[^"]*")?>/);
    expect(html).toMatch(/class="mkt-skip" href="#main"/);
    expect(text).toMatch(/seven tales, with more to come/i);
    expect(text).not.toMatch(/\bten tales\b|exotic|primitive|ancient African/i);
  });

  it("the fact sheet's tale count is the catalogue's launch count, and changes when the catalogue does", () => {
    const launch = SHELF_ENTRIES.filter((e) => e.launch === "locked").length;
    const m = pressModel(SHELF_ENTRIES, FACTS, assets, config);
    expect(m.launchCount).toBe(launch);
    expect(pressModel(SHELF_ENTRIES.slice(1), FACTS, assets, config).launchCount).toBe(launch - 1);
    expect(html).toContain(`data-fact="tales"`);
    expect(text).toContain(`${launch} launch tales`);
  });

  it("names the licence, the sources, the stack pins from package.json and the host", () => {
    expect(text).toMatch(/MIT licence/);
    expect(text).toMatch(/public domain/);
    expect(text).toContain(CREDIT_LINES.rattray);
    expect(text).toContain(CREDIT_LINES.tremearne);
    expect(text).toMatch(/Malam Shaihu/);
    for (const s of assets.stack) {
      const want = pkg.dependencies[s.package] ?? pkg.devDependencies[s.package];
      expect(s.version, s.package).toBe(want);
      expect(text).toContain(`${s.name} ${s.version}`);
    }
    expect(text).toMatch(/Cloudflare Workers/);
  });

  it("lists the honest labels and passes the label guard", () => {
    for (const l of ["AI-assisted art", "Modern Boko draft", "Agent-checked"]) expect(text).toContain(l);
    expect(text).toContain("synthetic voice (AI)"); // owner ruling 26 Nov 2026: the label every tale carries (visual review r1 B-1)
    expect(text).not.toMatch(/synthetic voice \(Spitch\)|named by its provider/);
    expect(checkHtml(html)).toEqual([]);
  });

  it("every listed file exists, is the size it says and carries a licence line; logo and lamp mark are SVG", () => {
    for (const f of assets.files) {
      const p = path.join("public", f.href);
      expect(fs.existsSync(p), p).toBe(true);
      expect(fs.statSync(p).size, f.href).toBe(f.bytes);
      expect(f.licence.length, f.href).toBeGreaterThan(10);
      expect(html).toContain(`href="${f.href}"`);
      expect(html, f.href).toContain(f.licence.replace(/'/g, "&#x27;"));
    }
    const ids = assets.files.map((f) => f.id);
    expect(ids).toEqual(expect.arrayContaining(["logo", "lamp-mark", "og"]));
    for (const id of ["logo", "lamp-mark"]) {
      const f = assets.files.find((x) => x.id === id)!;
      expect(f.href).toMatch(/\.svg$/);
      const svg = fs.readFileSync(path.join("public", f.href), "utf8");
      expect(svg).toMatch(/^<svg[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
      expect(svg).not.toMatch(/href="http|url\(http|<image/);
    }
    const og = assets.files.find((x) => x.id === "og")!;
    expect([og.width, og.height]).toEqual([1200, 630]);
  });
});

describe("screenshots and trailer: shown only when they exist", () => {
  it("with no screenshot captured, the page says so; with 3 wide and 2 phone, it lists each with its size", () => {
    const none = renderToStaticMarkup(createElement(PressPage, { assets: { ...assets, screenshots: [] } }));
    expect(none).toMatch(/data-screenshots="none"/);
    expect(none).toMatch(/not captured yet/);
    const shots = [
      ...[1, 2, 3].map((i) => ({ href: `/press/screens/s${i}-1440x900.png`, width: 1440, height: 900, bytes: 1000 + i })),
      ...[1, 2].map((i) => ({ href: `/press/screens/p${i}-390x844.png`, width: 390, height: 844, bytes: 2000 + i })),
    ];
    const some = renderToStaticMarkup(createElement(PressPage, { assets: { ...assets, screenshots: shots } }));
    for (const s of shots) expect(some).toContain(`href="${s.href}"`);
    expect(some).toMatch(/1440 x 900/);
    expect(some).toMatch(/390 x 844/);
  });

  it("the trailer is listed only when the file exists, otherwise 'not rendered'", () => {
    expect(assets.trailer === null || fs.existsSync(path.join("public", assets.trailer.href))).toBe(true);
    const none = renderToStaticMarkup(createElement(PressPage, { assets: { ...assets, trailer: null } }));
    expect(none).toMatch(/data-trailer="none"/);
    expect(none).toMatch(/not rendered/);
    const one = renderToStaticMarkup(createElement(PressPage, { assets: { ...assets, trailer: { href: "/press/trailer.webm", bytes: 4096 } } }));
    expect(one).toContain('href="/press/trailer.webm"');
  });
});

describe("Kiro counts and the contact line", () => {
  it("the counts equal judge-facts.json", () => {
    for (const [k, v] of Object.entries(FACTS.counts)) expect(html, k).toContain(`data-kiro="${k}">${v}<`);
  });

  it("a missing count prints 'not run', and the gate record says 'not run' when it has not run", () => {
    const facts = { ...FACTS, counts: { ...FACTS.counts, hooks: undefined } } as unknown as typeof FACTS;
    const out = renderToStaticMarkup(createElement(PressPage, { facts }));
    expect(out).toContain('data-kiro="hooks">not run<');
    if (FACTS.gate.ranAt === null) expect(html).toMatch(/data-gate[^>]*>[^<]*not run/);
  });

  it("no contact line unless config sets one", () => {
    expect(config.contact).toBeNull();
    expect(html).not.toMatch(/data-contact/);
    const out = renderToStaticMarkup(createElement(PressPage, { config: { ...config, contact: "press@example.org" } }));
    expect(out).toMatch(/data-contact[^>]*>[\s\S]*press@example\.org/);
  });
});

describe("the build ships each press file byte for byte (the prerender crawler must not rewrite a linked file as text)", () => {
  it("dist/client holds the same bytes as public/ for every listed file", () => {
    const dist = process.env.TATSU_DIST_SNAPSHOT ?? "dist/client";
    expect(fs.existsSync(path.join(dist, "index.html")), "run `npm run build` first (TE-5: never skipped silently)").toBe(true);
    for (const f of [...assets.files, ...assets.bonus]) {
      const a = fs.readFileSync(path.join("public", f.href));
      const b = fs.readFileSync(path.join(dist, f.href));
      expect(b.equals(a), f.href).toBe(true);
    }
  });
});
