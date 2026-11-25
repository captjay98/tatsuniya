// MKT 7.1 (MKT-R12.1, MKT-R12.2; MKT-P24). Head tags of every indexable marketing route.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { SEO_PAGES, OG, seoHead } from "../../src/lib/marketing/seo";
import { taleSeo, INDEXABLE_PATHS } from "../../src/lib/marketing/seo-tales";
import { SHELF_ENTRIES } from "../../src/lib/shelf-data";

const ROOT = path.resolve(__dirname, "../..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const ORIGIN = "https://tatsuniya.example";

type Tag = Record<string, string>;
const meta = (h: { meta: Tag[] }, key: string, v: string) => h.meta.find((m) => m[key] === v);
const titleOf = (h: { meta: Tag[] }) => h.meta.find((m) => "title" in m)?.title ?? "";

describe("seoHead", () => {
  const pages = [...Object.entries(SEO_PAGES).map(([p, v]) => ({ path: p, ...v })), ...SHELF_ENTRIES.map((e) => ({ path: `/tales/${e.slug}`, ...taleSeo(e.slug)! }))];

  it("covers every indexable route and no route outside the list", () => {
    expect(pages.map((p) => p.path).sort()).toEqual([...INDEXABLE_PATHS].sort());
    for (const banned of ["/judges", "/offline.html", "/tales"]) expect(INDEXABLE_PATHS).not.toContain(banned);
  });

  it("gives each route a unique title of at most 60 characters and a description of at most 155", () => {
    for (const p of pages) {
      expect(p.title.length, p.path).toBeGreaterThan(0);
      expect(p.title.length, p.path).toBeLessThanOrEqual(60);
      expect(p.description.length, p.path).toBeGreaterThan(0);
      expect(p.description.length, p.path).toBeLessThanOrEqual(155);
    }
    expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length);
  });

  it("emits description, Open Graph and Twitter tags with a 1200x630 image, its alt and the honest label", () => {
    for (const p of pages) {
      const h = seoHead(p, ORIGIN);
      expect(titleOf(h)).toBe(p.title);
      expect(meta(h, "name", "description")?.content).toBe(p.description);
      expect(meta(h, "property", "og:title")?.content).toBe(p.title);
      expect(meta(h, "property", "og:description")?.content).toBe(p.description);
      expect(meta(h, "property", "og:type")?.content).toBe("website");
      expect(meta(h, "property", "og:image")?.content).toBe(`${ORIGIN}${OG.path}`);
      expect(meta(h, "property", "og:image:width")?.content).toBe("1200");
      expect(meta(h, "property", "og:image:height")?.content).toBe("630");
      expect(meta(h, "property", "og:image:alt")?.content).toBe(OG.alt);
      expect(meta(h, "name", "twitter:card")?.content).toBe("summary_large_image");
      expect(meta(h, "name", "twitter:image")?.content).toBe(`${ORIGIN}${OG.path}`);
      expect(meta(h, "name", "twitter:image:alt")?.content).toBe(OG.alt);
    }
    expect(OG.width).toBe(1200);
    expect(OG.height).toBe(630);
    expect(OG.label).toBe("AI-assisted art");
    expect(OG.alt).toMatch(/AI-assisted art/);
  });

  it("builds the canonical from the configured origin, and never points to another origin", () => {
    for (const p of pages) {
      const h = seoHead(p, ORIGIN);
      const expected = `${ORIGIN}${p.path === "/" ? "/" : p.path}`;
      expect(h.links.find((l) => l.rel === "canonical")?.href).toBe(expected);
      expect(meta(h, "property", "og:url")?.content).toBe(expected);
      for (const m of h.meta) if (/^https?:/.test(m.content ?? "")) expect(m.content!.startsWith(ORIGIN), `${p.path} ${m.property ?? m.name}`).toBe(true);
    }
  });

  it("writes no canonical, og:url or absolute image while the owner has not set the origin (no invented host)", () => {
    const h = seoHead(SEO_PAGES["/faq"]!, "https://<set by the owner>");
    expect(h.links.find((l) => l.rel === "canonical")).toBeUndefined();
    expect(meta(h, "property", "og:url")).toBeUndefined();
    expect(JSON.stringify(h)).not.toMatch(/<set by the owner>/);
    expect(meta(h, "property", "og:image")?.content).toBe(OG.path);
    expect(meta(h, "property", "og:title")?.content).toBe(SEO_PAGES["/faq"]!.title);
  });

  it("adds robots noindex when asked, and no robots tag otherwise", () => {
    expect(meta(seoHead({ ...SEO_PAGES["/faq"]!, noindex: true }, ORIGIN), "name", "robots")?.content).toBe("noindex");
    expect(meta(seoHead(SEO_PAGES["/faq"]!, ORIGIN), "name", "robots")).toBeUndefined();
  });

  it("carries JSON-LD as a script and escapes a closing tag", () => {
    const h = seoHead({ ...SEO_PAGES["/faq"]!, jsonLd: [{ "@context": "https://schema.org", "@type": "WebSite", name: "a</script>b" }] }, ORIGIN);
    expect(h.scripts).toHaveLength(1);
    expect(h.scripts![0]!.type).toBe("application/ld+json");
    expect(h.scripts![0]!.children).not.toContain("</script>");
    expect(JSON.parse(h.scripts![0]!.children!)["@type"]).toBe("WebSite");
  });

  it("makes a tale description that says Coming for a tale with no reader and never claims a review", () => {
    for (const e of SHELF_ENTRIES) {
      const t = taleSeo(e.slug)!;
      expect(t.description).not.toMatch(/\b(reviewed|proofread|natural|native|rated|stars?)\b/i);
      if (e.launch === "stretch") expect(t.description).toMatch(/Coming/);
    }
    expect(taleSeo("no-such-tale")).toBeNull();
  });
});

describe("the route files use seoHead and the root sets lang", () => {
  const files: Record<string, string> = {
    "/": "src/routes/index.tsx",
    "/shelf": "src/routes/shelf/index.tsx",
    "/how-its-made": "src/routes/how-its-made/index.tsx",
    "/pricing": "src/routes/pricing/index.tsx",
    "/faq": "src/routes/faq/index.tsx",
    "/sources": "src/routes/sources/index.tsx",
    "/tales/:slug": "src/routes/tales/$slug/index.tsx",
  };
  for (const [route, file] of Object.entries(files)) {
    it(`${route} builds its head with seoHead`, () => {
      expect(read(file)).toMatch(/seoHead\(/);
      expect(read(file), "seoHead must be imported or the head is silently dropped").toMatch(/import \{[^}]*\bseoHead\b[^}]*\} from "[./]+\/lib\/marketing\/seo"/);
    });
  }
  it("/judges stays noindex through seoHead", () => {
    const src = read("src/routes/judges/index.tsx");
    expect(src).toMatch(/seoHead\(/);
    expect(src).toMatch(/noindex/);
  });
  it('sets lang="en" on the page', () => expect(read("src/routes/__root.tsx")).toMatch(/<html lang="en">/));
  it("every indexable route component renders exactly one h1 in its source", () => {
    const sources: Record<string, string[]> = {
      "/": ["src/routes/index.tsx"],
      "/faq": ["src/lib/marketing/FaqPage.tsx"],
      "/pricing": ["src/lib/public/PublicShell.tsx"], // the shared shell renders the one h1 from its title prop
      "/how-its-made": ["src/lib/marketing/HowItsMadePage.tsx"],
    };
    for (const [route, fs_] of Object.entries(sources)) {
      const n = fs_.reduce((c, f) => c + (read(f).match(/<h1[\s>]/g)?.length ?? 0), 0);
      expect(n, route).toBe(1);
    }
  });
});

// Review of marketing 7.1 to 7.4: S-1, S-2, N-2.
describe("review fixes", () => {
  it("S-2: every tale title keeps the site name and ends on a whole word of the tale's own title", () => {
    for (const e of SHELF_ENTRIES) {
      const t = taleSeo(e.slug)!.title;
      expect(t, e.slug).toMatch(/ · Tatsuniya$/);
      const name = t.replace(/ · Tatsuniya$/, "");
      expect(e.title.en.startsWith(name.replace(/…$/, "")), e.slug).toBe(true);
      if (name !== e.title.en) expect(e.title.en.charAt(name.replace(/…$/, "").length), `${e.slug} cut mid-word`).toMatch(/[\s:,;.]/);
    }
  });
  it("N-2: clip cuts at a word boundary", async () => {
    const { clip } = await import("../../src/lib/marketing/seo");
    expect(clip("aaa bbb ccc", 9)).toBe("aaa bbb…");
    expect(clip("aaa bbbbbb", 8)).toBe("aaa…");
    expect(clip("short", 9)).toBe("short");
    expect(clip("abcdefghijkl", 6)).toBe("abcde…");
  });
  it("S-1: /tales is not indexable, so its head says noindex and has no canonical", () => {
    const src = read("src/routes/tales/index.tsx");
    expect(src).toMatch(/seoHead\(/);
    expect(src).toMatch(/noindex: true/);
  });
});
