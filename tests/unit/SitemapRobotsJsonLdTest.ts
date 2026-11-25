// MKT 7.2 (MKT-R12.3, MKT-R12.4; MKT-P25). Sitemap, robots and structured data are honest.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { indexableRoutes, sitemapXml, robotsTxt, ldBlocks, checkJsonLd, ALLOWED_LD_TYPES, FORBIDDEN_LD_TYPES } from "../../scripts/lib/seo-files.mjs";
import { websiteLd, organizationLd, OWNER_NAME } from "../../src/lib/marketing/seo";
import { creativeWorkLd } from "../../src/lib/marketing/seo-tale-ld";
import { SHELF_ENTRIES } from "../../src/lib/shelf-data";
import { INDEXABLE_PATHS } from "../../src/lib/marketing/seo-tales";
import { faqJsonLd } from "../../src/lib/marketing/FaqPage";

const ORIGIN = "https://tatsuniya.example";
const page = (extra = "") => `<!doctype html><html lang="en"><head><title>x</title>${extra}</head><body><h1>x</h1></body></html>`;

function fixture(routes: Record<string, string>) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "seo-"));
  for (const [r, html] of Object.entries(routes)) {
    const f = path.join(dir, r === "/" ? "" : r, "index.html");
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, html);
  }
  return dir;
}

describe("sitemap and robots", () => {
  const dir = fixture({
    "/": page(),
    "/faq": page(),
    "/shelf": page(),
    "/tales/auta-dodo": page(),
    "/tales/auta-dodo/read": page(),
    "/judges": page('<meta name="robots" content="noindex"/>'),
    "/404": page('<meta name="robots" content="noindex"/>'),
  });
  fs.writeFileSync(path.join(dir, "offline.html"), page());

  it("lists exactly the indexable prerendered routes: no /judges, no 404, no offline, no reader route", () => {
    expect(indexableRoutes(dir)).toEqual(["/", "/faq", "/shelf", "/tales/auta-dodo"]);
  });

  it("writes absolute URLs from the origin, and nothing when the origin is not set", () => {
    const xml = sitemapXml(ORIGIN, indexableRoutes(dir))!;
    expect(xml).toMatch(/^<\?xml version="1.0" encoding="UTF-8"\?>/);
    expect([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])).toEqual([`${ORIGIN}/`, `${ORIGIN}/faq`, `${ORIGIN}/shelf`, `${ORIGIN}/tales/auta-dodo`]);
    expect(xml).not.toMatch(/judges|offline|404|\/read/);
    expect(sitemapXml("https://<set by the owner>", ["/"])).toBeNull();
  });

  it("robots.txt allows crawling, hides the unlinked tour and names the sitemap only when the origin is set", () => {
    const r = robotsTxt(ORIGIN);
    expect(r).toMatch(/^User-agent: \*$/m);
    expect(r).toMatch(/^Disallow: \/judges$/m);
    expect(r).toMatch(new RegExp(`^Sitemap: ${ORIGIN}/sitemap.xml$`, "m"));
    const unset = robotsTxt("https://<set by the owner>");
    expect(unset).not.toMatch(/Sitemap:/);
    expect(unset).not.toMatch(/<set by the owner>/);
  });

  it("ships robots.txt from public/, so any rebuild of dist keeps it, and it equals what the config gives", () => {
    const root = path.resolve(__dirname, "../..");
    const cfg = JSON.parse(fs.readFileSync(path.join(root, "config/marketing.json"), "utf8"));
    const f = path.join(root, "public/robots.txt");
    expect(fs.existsSync(f), "public/robots.txt (node scripts/make-seo.mjs writes it)").toBe(true);
    expect(fs.readFileSync(f, "utf8")).toBe(robotsTxt(cfg.origin));
  });

  it("the real build's indexable routes are exactly the app's own list (a missing build fails, never skips: TE-5)", () => {
    const real = path.resolve(__dirname, "../../dist/client");
    expect(fs.existsSync(path.join(real, "index.html")), "dist/client/index.html is missing: run npm run build first").toBe(true);
    const got = indexableRoutes(real) as string[];
    expect(got).not.toContain("/judges");
    expect([...got].sort()).toEqual([...INDEXABLE_PATHS].sort());
  });
});

describe("JSON-LD", () => {
  it("allows only WebSite, Organization, CreativeWork and FAQPage, and names the forbidden ones", () => {
    expect([...ALLOWED_LD_TYPES].sort()).toEqual(["Answer", "CreativeWork", "FAQPage", "Organization", "Question", "WebSite"]);
    for (const t of ["Review", "AggregateRating", "Offer", "VideoObject", "Rating"]) expect(FORBIDDEN_LD_TYPES).toContain(t);
  });

  it("builds the site, the owner and each tale from facts on file", () => {
    expect(OWNER_NAME).toBe(/^Copyright \(c\) \d{4} (.+)$/m.exec(fs.readFileSync(path.resolve(__dirname, "../../LICENSE"), "utf8"))![1]!.trim()); // LICENSE
    expect(OWNER_NAME).toBe("Jamal Ibrahim Umar");
    expect(websiteLd(ORIGIN)).toMatchObject({ "@type": "WebSite", name: "Tatsuniya", url: `${ORIGIN}/` });
    expect(websiteLd("https://<set by the owner>")).not.toHaveProperty("url");
    expect(organizationLd(ORIGIN)).toMatchObject({ "@type": "Organization", name: OWNER_NAME });
    for (const e of SHELF_ENTRIES) {
      const w = creativeWorkLd(e.slug, ORIGIN)!;
      expect(w["@type"]).toBe("CreativeWork");
      expect(w.name).toBe(e.title.en);
      expect(w.isBasedOn.url).toMatch(/^https:\/\/archive\.org\//);
      expect(JSON.stringify(w)).not.toMatch(/rating|review|price|offers|video/i);
    }
    expect(creativeWorkLd("no-such-tale", ORIGIN)).toBeNull();
  });

  it("passes every block of a page through the check and fails a Review, a rating, a priced offer or a video", () => {
    const ok = [websiteLd(ORIGIN), organizationLd(ORIGIN), faqJsonLd([{ q: "q?", a: "a." }])];
    for (const o of ok) expect(checkJsonLd(page(`<script type="application/ld+json">${JSON.stringify(o)}</script>`))).toEqual([]);
    for (const bad of [
      { "@context": "https://schema.org", "@type": "Review" },
      { "@context": "https://schema.org", "@type": "CreativeWork", aggregateRating: { "@type": "AggregateRating" } },
      { "@context": "https://schema.org", "@type": "CreativeWork", offers: { "@type": "Offer", price: "5" } },
      { "@context": "https://schema.org", "@type": "VideoObject" },
      { "@context": "https://schema.org", "@type": "Product" },
    ]) {
      expect(checkJsonLd(page(`<script type="application/ld+json">${JSON.stringify(bad)}</script>`)).length).toBeGreaterThan(0);
    }
    expect(checkJsonLd(page('<script type="application/ld+json">{not json</script>'))[0]).toMatch(/not valid JSON/);
    expect(ldBlocks(page())).toEqual([]);
  });

  it("the shipped route files wire the builders: home has WebSite and Organization, a tale page has its CreativeWork", () => {
    const read = (p: string) => fs.readFileSync(path.resolve(__dirname, "../..", p), "utf8");
    expect(read("src/routes/index.tsx")).toMatch(/websiteLd\(/);
    expect(read("src/routes/index.tsx")).toMatch(/organizationLd\(/);
    expect(read("src/routes/tales/$slug/index.tsx")).toMatch(/creativeWorkLd\(/);
    // The home route must not pull the tale builders (catalogue, scans) into its tight JS budget (D39).
    expect(read("src/routes/index.tsx")).not.toMatch(/seo-tale/);
    expect(read("src/lib/marketing/seo.ts")).not.toMatch(/^import .*(shelf-data|sources-data|LICENSE)/m);
    // A route head stays in the entry chunk: the tale head module must not import the scan list.
    expect(read("src/lib/marketing/seo-tales.ts")).not.toMatch(/^import .*sources-data/m);
    expect(read("src/routes/tales/$slug/index.tsx")).toMatch(/application\/ld\+json/);
  });
});
